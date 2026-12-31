import express, { Router, type Request, type Response, type NextFunction } from "express";
import fs from "node:fs";
import { z } from "zod";
import { CARDS } from "../cards.js";
import { PHOTO_OFFER, TIERS, config, freeNames, photoOffer } from "../config.js";
import { newId } from "../ids.js";
import type { EmailProvider } from "../providers/email.js";
import { hmacHex, safeEq, type PaymentProvider } from "../providers/payment.js";
import type { DiskPhotoStorage } from "../providers/photos.js";
import type { EventStore } from "../store/eventLog.js";
import { storageKind, type Store } from "../store/store.js";
import type { Favourite, Order, Rating, Signup } from "../types.js";
import { insights } from "./insights.js";
import type { Catalog } from "../products.js";
import { products } from "./products.js";
import { homepage } from "./homepage.js";
import { orderSchema, signupSchema } from "../validate.js";

interface Deps {
  signups: Store<Signup>;
  orders: Store<Order>;
  email: EmailProvider;
  payments: PaymentProvider;
  photos: DiskPhotoStorage;
  events: EventStore;
  ratings: Store<Rating>;
  favourites: Store<Favourite>;
  catalog: Catalog;
}

const wrap =
  (fn: (req: Request, res: Response) => Promise<unknown>) =>
  (req: Request, res: Response, next: NextFunction) =>
    fn(req, res).catch(next);

const country = (req: Request) => (req.header("cf-ipcountry") ?? null)?.slice(0, 2) ?? null;

/** Public view of an order: never leaks the email. */
const publicOrder = (o: Order) => ({
  id: o.id,
  cardId: o.cardId,
  tier: o.tier,
  status: o.status,
  amount: o.amount,
  personalization: o.personalization,
  hasPhoto: !!o.photo,
  paidAt: o.paidAt,
  emailed: !!o.email,
});

/** Tiny in-memory rate limit per IP, enough to stop someone hammering order creation. */
function limit(max: number, windowMs: number) {
  const hits = new Map<string, { n: number; t: number }>();
  return (req: Request, res: Response, next: NextFunction) => {
    const k = req.ip ?? "?";
    const now = Date.now();
    const h = hits.get(k);
    if (!h || now - h.t > windowMs) hits.set(k, { n: 1, t: now });
    else if (++h.n > max) return res.status(429).json({ error: "Too many tries. Wait a minute and try again." });
    next();
  };
}

/** What a personalised card shows, for a paid order only. Shared by GET /api/p/:id and server-side pages. */
export async function paidCard(orders: Store<Order>, id: string) {
  const o = await orders.get(id);
  if (!o || o.status !== "paid") return null;
  return { cardId: o.cardId, to: o.personalization.to, from: o.personalization.from, msg: o.personalization.message, photo: o.photo ? `/api/p/${o.id}/photo` : "" };
}

export function routes(d: Deps) {
  const r = Router();
  const now = () => new Date().toISOString();

  const markPaid = async (o: Order, paymentId: string) => {
    if (o.status === "paid" || o.status === "refunded") return o;
    const paid: Order = { ...o, status: "paid", paymentId, paidAt: now(), failReason: null };
    await d.orders.put(paid);
    if (o.email) d.email.sendOrderReceipt(o.email, paid, { cardUrl: `${config.siteUrl}/w/${o.id}`, orderUrl: `${config.siteUrl}/order/${o.id}`, cardName: CARDS[o.cardId]?.name ?? "Your card" }).catch((e) => console.error("[email] receipt failed", e));
    return paid;
  };

  // Razorpay webhook needs the raw body for its signature, so it goes before the JSON parser.
  r.post(
    "/payments/webhook",
    express.raw({ type: "*/*", limit: "1mb" }),
    wrap(async (req, res) => {
      const secret = config.razorpay.webhookSecret;
      if (!secret) return res.status(501).json({ error: "webhook_not_configured" });
      const sig = req.header("x-razorpay-signature") ?? "";
      const raw = req.body as Buffer;
      if (!Buffer.isBuffer(raw) || !safeEq(hmacHex(secret, raw), sig)) return res.status(400).json({ error: "bad_signature" });
      const ev = JSON.parse(raw.toString("utf8"));
      const pay = ev?.payload?.payment?.entity;
      const rf = ev?.payload?.refund?.entity;
      if ((ev.event === "payment.captured" || ev.event === "order.paid") && pay?.order_id) {
        const o = await d.orders.find((x) => x.providerRef === pay.order_id);
        if (o && pay.amount === o.amount) await markPaid(o, pay.id);
      } else if (ev.event === "payment.failed" && pay?.order_id) {
        // A failed try: the buyer can try again on the same order, and a later success still marks it paid.
        const o = await d.orders.find((x) => x.providerRef === pay.order_id);
        if (o && (o.status === "pending" || o.status === "failed"))
          await d.orders.put({ ...o, status: "failed", failReason: String(pay.error_description ?? pay.error_reason ?? "Payment failed").slice(0, 200) });
      } else if (ev.event?.startsWith("refund.") && rf?.payment_id) {
        // Refunds made from the admin page or the Razorpay dashboard.
        const o = await d.orders.find((x) => x.paymentId === rf.payment_id);
        const mine = o?.refund && o.refund.id === rf.id ? o.refund : null;
        if (o && rf.status !== "failed")
          await d.orders.put({ ...o, status: "refunded", refund: { id: rf.id, amount: rf.amount, status: rf.status, at: now(), by: mine?.by ?? "razorpay" } });
        else if (o && mine) await d.orders.put({ ...o, status: "paid", refund: { ...mine, status: "failed", at: now() } });
      }
      res.json({ ok: true });
    }),
  );

  r.use(express.json({ limit: "2.5mb" }));

  // Card catalog (public) and admin > Products.
  r.use(products(d.catalog));
  r.use(homepage());

  // Card views/opens/shares, the public card poll and the admin stats.
  r.use(insights({ orders: d.orders, signups: d.signups, payments: d.payments, extraTables: () => productTable(d.catalog), events: d.events, ratings: d.ratings, favourites: d.favourites }));

  r.get("/health", async (_req, res) => {
    let storage = storageKind();
    try { await d.orders.list(); } catch (e) { storage += " (error)"; console.error("[health] storage", e); }
    res.json({ ok: !storage.includes("error"), payments: d.payments.name, testMode: d.payments.isTestMode, email: d.email.name, storage });
  });

  r.get("/pricing", (_req, res) => {
    const free = freeNames();
    const tiers = {
      name: free ? { ...TIERS.name, amount: 0, label: "Free" } : TIERS.name,
      photo: photoOffer() ? { ...TIERS.photo, amount: PHOTO_OFFER.amount, label: `₹${PHOTO_OFFER.amount / 100}` } : TIERS.photo,
    };
    res.set("cache-control", "no-store");
    res.json({ tiers, testMode: d.payments.isTestMode, provider: d.payments.name, freeNames: free });
  });

  /** Free download email step. Idempotent per email. */
  r.post(
    "/signups",
    limit(20, 60_000),
    wrap(async (req, res) => {
      const body = signupSchema.parse(req.body);
      const t = now();
      const existing = await d.signups.find((s) => s.email === body.email);
      const signup: Signup = existing
        ? { ...existing, marketingConsent: existing.marketingConsent || body.marketingConsent, consentAt: existing.consentAt ?? (body.marketingConsent ? t : null), updatedAt: t }
        : { id: newId(), email: body.email, marketingConsent: body.marketingConsent, consentAt: body.marketingConsent ? t : null, firstCardId: body.cardId, source: body.source, country: country(req), createdAt: t, updatedAt: t };
      await d.signups.put(signup);
      // Only the free download emails the card link. The New Year sign-ups get nothing until we send that update.
      Promise.all([
        d.email.upsertContact(signup),
        body.source !== "download" ? Promise.resolve() : d.email.sendFreeCard(signup.email, { cardId: body.cardId, cardName: CARDS[body.cardId]?.name ?? "Your card", cardUrl: `${config.siteUrl}/make/${body.cardId}`, shareUrl: `${config.siteUrl}/play/${body.cardId}.html` }),
      ]).catch((e) => console.error("[email] failed", e));
      res.status(existing ? 200 : 201).json({ ok: true });
    }),
  );

  r.post(
    "/orders",
    limit(10, 60_000),
    wrap(async (req, res) => {
      const body = orderSchema.parse(req.body);
      // Price set for this card in admin > Products, else the site-wide price.
      const amount = await d.catalog.price(body.cardId, body.tier);
      const id = newId();
      const photo = body.tier === "photo" && body.photo ? await d.photos.save(id, body.photo) : null;
      const order: Order = {
        id, cardId: body.cardId, tier: body.tier, currency: "INR", amount, email: body.email,
        personalization: body.personalization, photo, status: "pending", provider: d.payments.name,
        providerRef: null, paymentId: null, createdAt: now(), paidAt: null,
      };
      // New Year offer: a free name card needs no payment. It gets its private link straight away.
      if (amount === 0) {
        const done = await markPaid({ ...order, provider: "free" }, "free");
        return res.status(201).json({ order: publicOrder(done), checkout: null, free: true, testMode: d.payments.isTestMode });
      }
      if (!body.email) return res.status(400).json({ error: "Enter a valid email for your receipt" });
      const checkout = await d.payments.createCheckout(order);
      order.providerRef = checkout.checkoutId;
      await d.orders.put(order);
      res.status(201).json({ order: publicOrder(order), checkout, testMode: d.payments.isTestMode });
    }),
  );

  r.get(
    "/orders/:id",
    wrap(async (req, res) => {
      const o = await d.orders.get(String(req.params.id));
      if (!o) return res.status(404).json({ error: "not_found" });
      res.json(publicOrder(o));
    }),
  );

  /** Browser callback after checkout. The webhook marks the same order paid if the browser never calls back. */
  r.post(
    "/orders/:id/verify",
    limit(20, 60_000),
    wrap(async (req, res) => {
      const o = await d.orders.get(String(req.params.id));
      if (!o) return res.status(404).json({ error: "not_found" });
      if (o.status === "paid") return res.json(publicOrder(o));
      const result = await d.payments.verify(o, req.body);
      if (!result.ok) {
        // Leave it pending: the person can retry, and a late webhook can still mark it paid.
        return res.status(402).json({ error: "payment_failed", reason: result.reason });
      }
      res.json(publicOrder(await markPaid(o, result.ref)));
    }),
  );

  /** What a personalised card shows. Only for paid orders. */
  r.get(
    "/p/:id",
    wrap(async (req, res) => {
      const card = await paidCard(d.orders, String(req.params.id));
      if (!card) return res.status(404).json({ error: "not_found" });
      res.set("cache-control", "public, max-age=300");
      res.json(card);
    }),
  );

  r.get(
    "/p/:id/photo",
    wrap(async (req, res) => {
      const o = await d.orders.get(String(req.params.id));
      if (!o || o.status !== "paid" || !o.photo) return res.status(404).end();
      const file = d.photos.path(o.photo);
      if (!fs.existsSync(file)) return res.status(404).end();
      res.set("cache-control", "public, max-age=86400");
      res.sendFile(file);
    }),
  );

  r.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof z.ZodError) return res.status(400).json({ error: "invalid_input", issues: err.issues.map((i) => i.message) });
    const status = (err as { status?: number })?.status;
    if (status === 503) return res.status(503).json({ error: (err as Error).message });
    if ((err as { type?: string })?.type === "entity.too.large") return res.status(413).json({ error: "That photo is too big. Try a smaller one." });
    console.error(err);
    res.status(500).json({ error: "Something went wrong on our side. Nothing was charged." });
  });

  return r;
}

export { CARDS };

/** Products sheet for the admin export. */
async function productTable(catalog: Catalog) {
  const all = await catalog.all();
  return {
    products: {
      header: ["id", "name", "festival", "status", "photo_slot", "price_name_inr", "price_photo_inr", "reveal", "message", "sort", "created", "updated"],
      rows: all.map((p) => [p.id, p.name, p.occasion, p.status, p.photo ? "yes" : "no", (p.prices.name ?? TIERS.name.amount) / 100, p.photo ? (p.prices.photo ?? TIERS.photo.amount) / 100 : "", p.reveal, p.message, p.sort, p.createdAt, p.updatedAt]),
    },
  };
}
