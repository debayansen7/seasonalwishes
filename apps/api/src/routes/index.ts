import express, { Router, type Request, type Response, type NextFunction } from "express";
import fs from "node:fs";
import { z } from "zod";
import { CARDS } from "../cards.js";
import { TIERS, config } from "../config.js";
import { newId } from "../ids.js";
import type { EmailProvider } from "../providers/email.js";
import { hmacHex, safeEq, type PaymentProvider } from "../providers/payment.js";
import type { DiskPhotoStorage } from "../providers/photos.js";
import type { JsonStore } from "../store/jsonStore.js";
import type { FreeSend, Order, Signup } from "../types.js";
import { freeSendSchema, orderSchema, signupSchema } from "../validate.js";

interface Deps {
  signups: JsonStore<Signup>;
  orders: JsonStore<Order>;
  sends: JsonStore<FreeSend>;
  email: EmailProvider;
  payments: PaymentProvider;
  photos: DiskPhotoStorage;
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
export async function paidCard(orders: JsonStore<Order>, id: string) {
  const o = await orders.get(id);
  if (!o || o.status !== "paid") return null;
  return { cardId: o.cardId, to: o.personalization.to, from: o.personalization.from, msg: o.personalization.message, photo: o.photo ? `/api/p/${o.id}/photo` : "" };
}

export function routes(d: Deps) {
  const r = Router();
  const now = () => new Date().toISOString();

  const markPaid = async (o: Order, paymentId: string) => {
    if (o.status === "paid") return o;
    const paid: Order = { ...o, status: "paid", paymentId, paidAt: now() };
    await d.orders.put(paid);
    const links = { cardUrl: `${config.siteUrl}/w/${o.id}`, orderUrl: `${config.siteUrl}/order/${o.id}`, cardName: CARDS[o.cardId]?.name ?? "Your card" };
    d.email.sendOrderReceipt(o.email, paid, links).catch((e) => console.error("[email] receipt failed", e));
    if (o.recipientEmail) d.email.sendCardToRecipient(o.recipientEmail, paid, links).catch((e) => console.error("[email] recipient failed", e));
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
      if ((ev.event === "payment.captured" || ev.event === "order.paid") && pay?.order_id) {
        const o = await d.orders.find((x) => x.providerRef === pay.order_id);
        if (o && pay.amount === o.amount) await markPaid(o, pay.id);
      }
      res.json({ ok: true });
    }),
  );

  r.use(express.json({ limit: "2.5mb" }));

  r.get("/health", (_req, res) => {
    res.json({ ok: true, payments: d.payments.name, testMode: d.payments.isTestMode, email: d.email.name });
  });

  r.get("/pricing", (_req, res) => {
    res.json({ tiers: TIERS, testMode: d.payments.isTestMode, provider: d.payments.name });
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
        : { id: newId(), email: body.email, marketingConsent: body.marketingConsent, consentAt: body.marketingConsent ? t : null, firstCardId: body.cardId, country: country(req), createdAt: t, updatedAt: t };
      await d.signups.put(signup);
      Promise.all([
        d.email.upsertContact(signup),
        d.email.sendFreeCard(signup.email, { cardId: body.cardId, cardName: CARDS[body.cardId]?.name ?? "Your card", cardUrl: `${config.siteUrl}/make/${body.cardId}`, shareUrl: `${config.siteUrl}/play/${body.cardId}.html` }),
      ]).catch((e) => console.error("[email] failed", e));
      res.status(existing ? 200 : 201).json({ ok: true });
    }),
  );

  /** Free send: sender's name on the card + their phone (opt-in reminders only if ticked). */
  r.post(
    "/sends",
    limit(20, 60_000),
    wrap(async (req, res) => {
      const b = freeSendSchema.parse(req.body);
      const t = now();
      const send: FreeSend = { id: newId(), cardId: b.cardId, fromName: b.fromName, phone: b.phone, optIn: b.optIn, consentAt: b.optIn ? t : null, country: country(req), createdAt: t };
      await d.sends.put(send);
      res.status(201).json({ id: send.id });
    }),
  );

  /** What a free-sent card shows: only the sender's name, never the phone. */
  r.get(
    "/s/:id",
    wrap(async (req, res) => {
      const s = await d.sends.get(String(req.params.id));
      if (!s) return res.status(404).json({ error: "not_found" });
      res.set("cache-control", "public, max-age=300");
      res.json({ cardId: s.cardId, from: s.fromName });
    }),
  );

  r.post(
    "/orders",
    limit(10, 60_000),
    wrap(async (req, res) => {
      const body = orderSchema.parse(req.body);
      const tier = TIERS[body.tier];
      const id = newId();
      const photo = body.tier === "photo" && body.photo ? await d.photos.save(id, body.photo) : null;
      const order: Order = {
        id, cardId: body.cardId, tier: body.tier, currency: "INR", amount: tier.amount, email: body.email, recipientEmail: body.recipientEmail ?? null,
        personalization: body.personalization, photo, status: "pending", provider: d.payments.name,
        providerRef: null, paymentId: null, createdAt: now(), paidAt: null,
      };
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
