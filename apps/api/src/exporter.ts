import writeXlsxFile from "write-excel-file/node";
import { contacts, orders, type FreeSendRow } from "./people.js";
import { buildStats } from "./stats.js";
import type { EventStore } from "./store/eventLog.js";
import type { Favourite, Order, Rating, Signup } from "./types.js";

/** Everything the admin can download, as plain tables, for a date range (inclusive, by the row's date). */
interface Listable<T> { list(): Promise<T[]> }
export interface ExportDeps {
  orders: Listable<Order>;
  signups: Listable<Signup>;
  sends?: Listable<FreeSendRow>;
  ratings: Listable<Rating>;
  favourites: Listable<Favourite>;
  events: EventStore;
  /** Extra tables (products) added by other modules. */
  extra?: () => Promise<Record<string, Table>>;
}
export interface Table { header: string[]; rows: (string | number | boolean | null | undefined)[][] }

export const SETS = ["summary", "orders", "contacts", "products", "ratings", "events"] as const;
export type SetName = (typeof SETS)[number];

/** from/to as YYYY-MM-DD in India time; to is inclusive. Empty = open-ended. */
export function range(from?: string, to?: string) {
  const ok = (s?: string) => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s);
  const start = ok(from) ? new Date(`${from}T00:00:00+05:30`).toISOString() : "";
  const end = ok(to) ? new Date(new Date(`${to}T00:00:00+05:30`).getTime() + 864e5).toISOString() : "";
  return { start, end, inRange: (iso?: string | null) => !!iso && (!start || iso >= start) && (!end || iso < end) };
}

export async function buildTables(d: ExportDeps, from?: string, to?: string): Promise<Record<string, Table>> {
  const { start, inRange } = range(from, to);
  const [os, cs, rs, fs, evs, extra] = await Promise.all([
    orders(d.orders), contacts(d.signups, d.sends), d.ratings.list(), d.favourites.list(), d.events.all(), d.extra ? d.extra() : Promise.resolve({} as Record<string, Table>),
  ]);
  const ev = evs.filter((e) => inRange(e.t));
  const stats = buildStats(ev, rs.filter((r) => inRange(r.updatedAt)), fs.filter((f) => inRange(f.updatedAt)), start ? Date.parse(start) : 0);
  const out: Record<string, Table> = {
    summary: {
      header: ["card", "views", "unique_devices", "opened_pct", "sharers", "not_shared", "shares", "reached_via_shares", "max_hops", "personalise_clicks", "checkouts", "paid", "avg_rating", "ratings", "favourite_votes"],
      rows: [...stats.cards, stats.total].map((c) => [c.name, c.views, c.viewers, c.openRate, c.sharers, c.notShared, c.shares, c.reached, c.maxHops, c.personalize, c.checkouts, c.purchases, c.rating.avg || "", c.rating.count, c.favourites]),
    },
    orders: {
      header: ["created", "paid_at", "status", "order_id", "card", "tier", "amount_inr", "buyer_email", "from_name", "to_name", "recipient_email_DELIVERY_ONLY", "message", "photo", "payment_id", "fail_reason", "refund_inr", "refund_status", "refund_id", "card_link"],
      rows: os.filter((o) => inRange(o.date)).map((o) => [o.date, o.paidAt, o.status, o.id, o.card, o.tier, o.amountInr, o.buyerEmail, o.fromName, o.toName, o.recipientEmail, o.message, o.photo, o.paymentId, o.failReason, o.refundAmountInr || "", o.refundStatus, o.refundId, o.cardLink]),
    },
    contacts: {
      header: ["date", "source", "name", "email", "phone", "opted_in", "consent_at", "card", "country"],
      rows: cs.filter((c) => inRange(c.date)).map((c) => [c.date, c.source, c.name, c.email, c.phone, c.optedIn ? "yes" : "no", c.consentAt, c.card, c.country]),
    },
    ratings: {
      header: ["updated", "card", "device", "stars", "country"],
      rows: [
        ...rs.filter((r) => inRange(r.updatedAt)).map((r) => [r.updatedAt, r.cardId, r.device, r.stars, r.country]),
        ...fs.filter((f) => inRange(f.updatedAt)).map((f) => [f.updatedAt, f.cardId, f.id, "favourite", f.country]),
      ],
    },
    events: {
      header: ["time", "event", "card", "device", "shared_by", "hops", "where", "detail", "device_type", "country", "region", "city"],
      rows: ev.map((e) => [e.t, e.e, e.c, e.s, e.p, e.d, e.x, e.m, e.dev, e.cc, e.rg, e.ci]),
    },
    ...extra,
  };
  return out;
}

const SHEET_NAMES: Record<string, string> = { summary: "Card summary", orders: "Orders", contacts: "Customers", products: "Products", ratings: "Poll votes", events: "Events" };

export async function toXlsx(tables: Record<string, Table>, sets: string[]) {
  const sheets = sets.filter((s) => tables[s]).map((s) => ({
    sheet: SHEET_NAMES[s] ?? s,
    stickyRowsCount: 1,
    data: [
      tables[s].header.map((h) => ({ value: h, fontWeight: "bold" as const })),
      // Excel caps a sheet at 1,048,576 rows.
      ...tables[s].rows.slice(0, 1_048_000).map((r) => r.map((v) => (v === "" || v == null ? null : v))),
    ],
  }));
  return writeXlsxFile(sheets as never).toBuffer();
}
