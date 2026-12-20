import express, { Router, type Request, type Response, type NextFunction } from "express";
import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";
import { CARDS } from "../cards.js";
import { config } from "../config.js";
import { lookup } from "../geo.js";
import { hmacHex, safeEq } from "../providers/payment.js";
import { contacts, orders, toCsv } from "../people.js";
import { buildStats } from "../stats.js";
import type { EventLog } from "../store/eventLog.js";
import type { JsonStore } from "../store/jsonStore.js";
import type { Favourite, Rating } from "../types.js";

interface Deps {
  events: EventLog;
  ratings: JsonStore<Rating>;
  favourites: JsonStore<Favourite>;
}

const wrap =
  (fn: (req: Request, res: Response) => Promise<unknown>) =>
  (req: Request, res: Response, next: NextFunction) =>
    fn(req, res).catch(next);

function limit(max: number, windowMs: number) {
  const hits = new Map<string, { n: number; t: number }>();
  return (req: Request, res: Response, next: NextFunction) => {
    const k = req.ip ?? "?";
    const now = Date.now();
    const h = hits.get(k);
    if (!h || now - h.t > windowMs) { if (hits.size > 10000) hits.clear(); hits.set(k, { n: 1, t: now }); }
    else if (++h.n > max) return res.status(429).json({ error: "Too many tries. Wait a minute and try again." });
    next();
  };
}

const headerCountry = (req: Request) => req.header("cf-ipcountry") ?? req.header("x-vercel-ip-country") ?? req.header("x-country-code") ?? null;
const BOT = /bot|crawl|spider|slurp|facebookexternalhit|whatsapp|preview|headless|lighthouse/i;
const code = z.string().regex(/^[a-z0-9]{4,16}$/i);
const cardId = z.string().refine((v) => v in CARDS, "Unknown card");

const eventSchema = z.object({
  e: z.string().regex(/^[a-z_]{2,32}$/),
  c: cardId,
  s: code,
  p: z.union([code, z.literal("")]).optional().default(""),
  d: z.coerce.number().int().min(0).max(1000).optional().default(0),
  x: z.enum(["direct", "site", "paid"]).optional().default("direct"),
  m: z.string().max(32).optional(),
});

const ratingSchema = z.object({ cardId, device: code, stars: z.number().int().min(1).max(5) });
const favSchema = z.object({ cardId, device: code });

// ---- admin session: a signed cookie, valid 7 days. Turned off until ADMIN_PASSWORD is set. ----
const COOKIE = "sw_admin";
const WEEK = 7 * 24 * 3600 * 1000;
const adminPassword = () => process.env.ADMIN_PASSWORD ?? "";
const sessionKey = () => process.env.ADMIN_SESSION_SECRET || createHash("sha256").update(`sw-admin:${adminPassword()}`).digest("hex");
const sign = (exp: number) => `${exp}.${hmacHex(sessionKey(), String(exp))}`;

function cookie(req: Request, name: string) {
  for (const part of (req.header("cookie") ?? "").split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
  return "";
}

function isAdmin(req: Request) {
  if (!adminPassword()) return false;
  const [exp, sig] = cookie(req, COOKIE).split(".");
  return !!exp && !!sig && Number(exp) > Date.now() && safeEq(hmacHex(sessionKey(), exp), sig);
}

function setSession(res: Response, value: string, maxAgeMs: number) {
  const parts = [`${COOKIE}=${encodeURIComponent(value)}`, "Path=/", "HttpOnly", "SameSite=Strict", `Max-Age=${Math.floor(maxAgeMs / 1000)}`];
  if (config.isProd) parts.push("Secure");
  res.append("set-cookie", parts.join("; "));
}

const RANGES: Record<string, number> = { "24h": 864e5, "7d": 7 * 864e5, "30d": 30 * 864e5, "all": Infinity };

function sendCsv(res: Response, name: string, header: string[], rows: unknown[][]) {
  res.set("content-type", "text/csv; charset=utf-8");
  res.set("cache-control", "no-store");
  res.set("content-disposition", `attachment; filename="seasonalwishes-${name}-${new Date().toISOString().slice(0, 10)}.csv"`);
  res.send(toCsv(header, rows));
}

export function insights(d: Deps) {
  const r = Router();
  const now = () => new Date().toISOString();

  /** Card events, sent by public/play/analytics.js and the site (sendBeacon). Always answers 204 so cards never break. */
  r.post("/events", express.text({ type: "text/plain", limit: "8kb" }), limit(240, 60_000), (req, res) => {
    res.status(204).end();
    record(req).catch((e) => console.error("[events]", e));
  });

  async function record(req: Request) {
    const ua = req.header("user-agent") ?? "";
    if (!ua || BOT.test(ua)) return;
    let body: unknown = req.body;
    if (typeof body === "string") try { body = JSON.parse(body); } catch { return; }
    const parsed = eventSchema.safeParse(body);
    if (!parsed.success) return;
    const b = parsed.data;
    const g = await lookup(req.ip, headerCountry(req));
    await d.events.add({
      t: now(), e: b.e, c: b.c, s: b.s, p: b.p === b.s ? "" : b.p, d: b.d, x: b.x, ...(b.m ? { m: b.m } : {}),
      dev: /mobi|android|iphone|ipad/i.test(ua) ? "mobile" : "desktop",
      cc: g.country, rg: g.region, ci: g.city,
    });
  }

  /** Public poll results: average stars and favourite votes per card. */
  r.get("/ratings", wrap(async (_req, res) => {
    const [ratings, favs] = await Promise.all([d.ratings.list(), d.favourites.list()]);
    const cards = Object.keys(CARDS).map((id) => {
      const rs = ratings.filter((x) => x.cardId === id);
      return { id, count: rs.length, avg: rs.length ? Math.round((rs.reduce((a, x) => a + x.stars, 0) / rs.length) * 10) / 10 : 0, favourites: favs.filter((f) => f.cardId === id).length };
    });
    res.set("cache-control", "no-store");
    res.json({ cards, voters: new Set(ratings.map((x) => x.device)).size, favouriteVotes: favs.length });
  }));

  /** One rating per device per card; voting again changes it. */
  r.post("/ratings", limit(40, 60_000), wrap(async (req, res) => {
    const b = ratingSchema.parse(req.body);
    const id = `${b.device}:${b.cardId}`;
    const old = await d.ratings.get(id);
    const g = old ? null : await lookup(req.ip, headerCountry(req));
    const t = now();
    await d.ratings.put({ id, cardId: b.cardId, device: b.device, stars: b.stars, country: old?.country ?? g?.country ?? null, createdAt: old?.createdAt ?? t, updatedAt: t });
    res.json({ ok: true });
  }));

  /** One favourite per device. */
  r.post("/ratings/favourite", limit(20, 60_000), wrap(async (req, res) => {
    const b = favSchema.parse(req.body);
    const old = await d.favourites.get(b.device);
    const g = old ? null : await lookup(req.ip, headerCountry(req));
    const t = now();
    await d.favourites.put({ id: b.device, cardId: b.cardId, country: old?.country ?? g?.country ?? null, createdAt: old?.createdAt ?? t, updatedAt: t });
    res.json({ ok: true });
  }));

  // ---- admin ----
  r.get("/admin/session", (req, res) => {
    res.set("cache-control", "no-store");
    res.json({ enabled: !!adminPassword(), signedIn: isAdmin(req) });
  });

  r.post("/admin/login", limit(5, 60_000), (req, res) => {
    const pw = adminPassword();
    if (!pw) return res.status(503).json({ error: "Admin is off. Set ADMIN_PASSWORD on the server first." });
    const given = typeof req.body?.password === "string" ? req.body.password : "";
    // Compare hashes so length differences leak nothing.
    const h = (s: string) => createHash("sha256").update(s).digest("hex");
    if (!safeEq(h(given), h(pw))) return res.status(401).json({ error: "Wrong password." });
    setSession(res, sign(Date.now() + WEEK), WEEK);
    res.json({ ok: true });
  });

  r.post("/admin/logout", (_req, res) => {
    setSession(res, randomBytes(4).toString("hex"), 0);
    res.json({ ok: true });
  });

  r.get("/admin/stats", wrap(async (req, res) => {
    if (!isAdmin(req)) return res.status(401).json({ error: "Sign in first." });
    const range = String(req.query.range ?? "30d");
    const span = RANGES[range] ?? RANGES["30d"];
    const since = span === Infinity ? 0 : Date.now() - span;
    const [events, ratings, favs] = await Promise.all([d.events.all(), d.ratings.list(), d.favourites.list()]);
    res.set("cache-control", "no-store");
    res.json({ range, ...buildStats(events, ratings, favs, since) });
  }));

  /** Raw events as CSV, for a spreadsheet. */
  r.get("/admin/events.csv", wrap(async (req, res) => {
    if (!isAdmin(req)) return res.status(401).end();
    const rows = await d.events.all();
    sendCsv(res, "events", ["time", "event", "card", "device", "shared_by", "hops", "where", "detail", "device_type", "country", "region", "city"],
      rows.map((e) => [e.t, e.e, e.c, e.s, e.p, e.d, e.x, e.m, e.dev, e.cc, e.rg, e.ci]));
  }));

  /** People who left details: free-download emails and free-send names + phones. */
  r.get("/admin/contacts", wrap(async (req, res) => {
    if (!isAdmin(req)) return res.status(401).json({ error: "Sign in first." });
    res.set("cache-control", "no-store");
    res.json({ contacts: await contacts() });
  }));

  r.get("/admin/contacts.csv", wrap(async (req, res) => {
    if (!isAdmin(req)) return res.status(401).end();
    let rows = await contacts();
    if (req.query.optin === "1") rows = rows.filter((c) => c.optedIn);
    sendCsv(res, req.query.optin === "1" ? "contacts-opted-in" : "contacts", ["date", "source", "name", "email", "phone", "opted_in", "consent_at", "card", "country"],
      rows.map((c) => [c.date, c.source, c.name, c.email, c.phone, c.optedIn, c.consentAt, c.card, c.country]));
  }));

  /** Paid (and unpaid) orders. Recipient emails are for delivering the card only. */
  r.get("/admin/orders", wrap(async (req, res) => {
    if (!isAdmin(req)) return res.status(401).json({ error: "Sign in first." });
    res.set("cache-control", "no-store");
    res.json({ orders: await orders() });
  }));

  r.get("/admin/orders.csv", wrap(async (req, res) => {
    if (!isAdmin(req)) return res.status(401).end();
    let rows = await orders();
    if (req.query.all !== "1") rows = rows.filter((o) => o.status === "paid");
    sendCsv(res, "orders", ["created", "paid_at", "status", "order_id", "card", "tier", "amount_inr", "buyer_email", "from_name", "to_name", "recipient_email_DELIVERY_ONLY", "message", "photo", "payment_id"],
      rows.map((o) => [o.date, o.paidAt, o.status, o.id, o.card, o.tier, o.amountInr, o.buyerEmail, o.fromName, o.toName, o.recipientEmail, o.message, o.photo, o.paymentId]));
  }));

  return r;
}
