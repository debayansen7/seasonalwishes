import { Router, type Request, type Response, type NextFunction } from "express";
import { z } from "zod";
import { PRICES, config, type Currency } from "../config.js";
import { newId } from "../ids.js";
import type { EmailProvider } from "../providers/email.js";
import type { PaymentProvider } from "../providers/payment.js";
import type { PhotoStorage } from "../providers/photos.js";
import type { JsonStore } from "../store/jsonStore.js";
import type { Order, Share, Signup } from "../types.js";
import { orderSchema, shareSchema, signupSchema } from "../validate.js";

interface Deps {
  signups: JsonStore<Signup>;
  orders: JsonStore<Order>;
  shares: JsonStore<Share>;
  email: EmailProvider;
  payments: PaymentProvider;
  photos: PhotoStorage;
}

const wrap =
  (fn: (req: Request, res: Response) => Promise<unknown>) =>
  (req: Request, res: Response, next: NextFunction) =>
    fn(req, res).catch(next);

const country = (req: Request) =>
  (req.header("cf-ipcountry") ?? req.header("x-vercel-ip-country") ?? null)?.slice(0, 2) ?? null;

/** Public view of an order: never leaks contact details. */
const publicOrder = (o: Order) => ({
  id: o.id,
  cardId: o.cardId,
  status: o.status,
  currency: o.currency,
  amount: o.amount,
  personalization: o.personalization,
  shareId: o.shareId,
  paidAt: o.paidAt,
});

export function routes(d: Deps) {
  const r = Router();
  const now = () => new Date().toISOString();

  r.get("/health", (_req, res) => {
    res.json({ ok: true, payments: d.payments.name, email: d.email.name, photoStorage: d.photos.enabled });
  });

  r.get("/pricing", (req, res) => {
    const c = country(req);
    const suggested: Currency = c === "IN" ? "INR" : c ? "USD" : "INR";
    res.json({ prices: PRICES, suggested, testMode: d.payments.isTestMode });
  });

  /** Free-card email step. Idempotent per email. */
  r.post(
    "/signups",
    wrap(async (req, res) => {
      const body = signupSchema.parse(req.body);
      const t = now();
      const existing = await d.signups.find((s) => s.email === body.email);
      const signup: Signup = existing
        ? {
            ...existing,
            marketingConsent: existing.marketingConsent || body.marketingConsent,
            consentAt: existing.consentAt ?? (body.marketingConsent ? t : null),
            updatedAt: t,
          }
        : {
            id: newId(),
            email: body.email,
            marketingConsent: body.marketingConsent,
            consentAt: body.marketingConsent ? t : null,
            firstCardId: body.cardId,
            country: country(req),
            createdAt: t,
            updatedAt: t,
          };
      await d.signups.put(signup);
      const share: Share = { id: newId(), cardId: body.cardId, personalization: null, orderId: null, createdAt: t };
      await d.shares.put(share);
      // Email failures must not block the download.
      Promise.all([
        d.email.upsertContact(signup),
        d.email.sendFreeCard(signup.email, {
          cardId: body.cardId,
          cardUrl: `${config.webOrigin}/cards/${body.cardId}`,
          shareUrl: `${config.webOrigin}/c/${share.id}`,
        }),
      ]).catch((e) => console.error("[email] failed", e));
      res.status(existing ? 200 : 201).json({ ok: true, shareId: share.id });
    }),
  );

  /** Plain (free) share link: no email needed. */
  r.post(
    "/shares",
    wrap(async (req, res) => {
      const { cardId } = shareSchema.parse(req.body);
      const share: Share = { id: newId(), cardId, personalization: null, orderId: null, createdAt: now() };
      await d.shares.put(share);
      res.status(201).json({ id: share.id });
    }),
  );

  r.get(
    "/shares/:id",
    wrap(async (req, res) => {
      const s = await d.shares.get(String(req.params.id));
      if (!s) return res.status(404).json({ error: "not_found" });
      res.json({ id: s.id, cardId: s.cardId, personalization: s.personalization });
    }),
  );

  r.post(
    "/orders",
    wrap(async (req, res) => {
      const body = orderSchema.parse(req.body);
      const price = PRICES[body.currency];
      const order: Order = {
        id: newId(),
        cardId: body.cardId,
        currency: body.currency,
        amount: price.amount,
        contact: body.contact,
        personalization: body.personalization,
        status: "pending",
        provider: d.payments.name,
        providerRef: null,
        shareId: null,
        createdAt: now(),
        paidAt: null,
      };
      await d.orders.put(order);
      const checkout = await d.payments.createCheckout(order);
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

  /** Client callback after the checkout widget closes. Real providers also call /payments/webhook. */
  r.post(
    "/orders/:id/verify",
    wrap(async (req, res) => {
      const o = await d.orders.get(String(req.params.id));
      if (!o) return res.status(404).json({ error: "not_found" });
      if (o.status === "paid") return res.json(publicOrder(o));
      const result = await d.payments.verify(o, req.body);
      if (!result.ok) {
        await d.orders.put({ ...o, status: "failed" });
        return res.status(402).json({ error: "payment_failed", reason: result.reason });
      }
      const share: Share = { id: newId(), cardId: o.cardId, personalization: o.personalization, orderId: o.id, createdAt: now() };
      await d.shares.put(share);
      const paid: Order = { ...o, status: "paid", providerRef: result.ref, paidAt: now(), shareId: share.id };
      await d.orders.put(paid);
      d.email
        .sendOrderReceipt(o.contact, paid, `${config.webOrigin}/order/${o.id}`)
        .catch((e) => console.error("[email] receipt failed", e));
      res.json(publicOrder(paid));
    }),
  );

  /** Placeholder for provider webhooks (Razorpay / Stripe). Verify signatures here. */
  r.post("/payments/webhook", (_req, res) => {
    res.status(501).json({ error: "not_implemented", provider: d.payments.name });
  });

  r.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: "invalid_input", issues: err.issues.map((i) => i.message) });
    }
    console.error(err);
    res.status(500).json({ error: "server_error" });
  });

  return r;
}
