import { CARDS } from "./cards.js";
import { config } from "./config.js";
import type { Order, Signup } from "./types.js";

/** Anything with list(): the JSON stores today, the MySQL tables later. */
interface Listable<T> { list(): Promise<T[]> }

/** A free send from the "Send" pop-up (sender name + phone), from the new send flow's sends store. */
export interface FreeSendRow { id: string; cardId: string; fromName: string; phone: string; optIn: boolean; consentAt: string | null; country: string | null; createdAt: string }

export interface Contact {
  source: string;
  name: string;
  email: string;
  phone: string;
  /** Agreed to hear from us (email offers or WhatsApp reminders). Only contact people with yes. */
  optedIn: boolean;
  consentAt: string | null;
  card: string;
  country: string;
  date: string;
}

export interface OrderRow {
  id: string;
  date: string;
  paidAt: string;
  status: string;
  card: string;
  tier: string;
  amountInr: number;
  buyerEmail: string;
  fromName: string;
  toName: string;
  /** Delivery only: never use for marketing. */
  recipientEmail: string;
  message: string;
  photo: string;
  paymentId: string;
  provider: string;
  failReason: string;
  refundAmountInr: number;
  refundStatus: string;
  refundId: string;
  refundedAt: string;
  /** The private card link the buyer received. */
  cardLink: string;
}

const cardName = (id: string) => CARDS[id]?.name ?? id;

/** Customer lists for the admin page, read through the same stores the site writes to. */
const SIGNUP_SOURCE: Record<string, string> = { download: "Free download", after_send: "New cards list (Send this card box)", card_end: "New Year list (card they got)", site_button: "New cards list (website button)", order: "Card order (ticked updates box)" };

export async function contacts(signupStore: Listable<Signup>, sendStore?: Listable<FreeSendRow>): Promise<Contact[]> {
  const [signups, sends] = await Promise.all([signupStore.list(), sendStore ? sendStore.list() : Promise.resolve([])]);
  const rows: Contact[] = [
    ...signups.map((s): Contact => ({ source: SIGNUP_SOURCE[s.source ?? "download"] ?? "Free download", name: "", email: s.email, phone: "", optedIn: !!s.marketingConsent, consentAt: s.consentAt, card: cardName(s.firstCardId), country: s.country ?? "", date: s.createdAt })),
    ...sends.map((s): Contact => ({ source: "Free send", name: s.fromName, email: "", phone: s.phone, optedIn: !!s.optIn, consentAt: s.consentAt, card: cardName(s.cardId), country: s.country ?? "", date: s.createdAt })),
  ];
  return rows.sort((a, b) => b.date.localeCompare(a.date));
}

export async function orders(store: Listable<Order>): Promise<OrderRow[]> {
  const rows = (await store.list()) as (Order & { recipientEmail?: string | null })[];
  return rows
    .map((o): OrderRow => ({
      id: o.id, date: o.createdAt, paidAt: o.paidAt ?? "", status: o.status, card: cardName(o.cardId),
      tier: o.tier === "photo" ? "Name + photo" : "Name", amountInr: o.amount / 100, buyerEmail: o.email,
      fromName: o.personalization?.from ?? "", toName: o.personalization?.to ?? "", recipientEmail: o.recipientEmail ?? "",
      message: o.personalization?.message ?? "", photo: o.photo ? "yes" : "no", paymentId: o.paymentId ?? "",
      provider: o.provider, failReason: o.failReason ?? "",
      refundAmountInr: o.refund ? o.refund.amount / 100 : 0, refundStatus: o.refund?.status ?? "", refundId: o.refund?.id ?? "", refundedAt: o.refund?.at ?? "",
      cardLink: o.status === "paid" || o.status === "refunded" ? `${config.siteUrl}/w/${o.id}` : "",
    }))
    .sort((a, b) => b.date.localeCompare(a.date));
}

/** Plain CSV with a header row. Cells starting with = + - @ get a leading ' so a spreadsheet never runs them as formulas. */
export function toCsv(header: string[], rows: unknown[][]) {
  const cell = (v: unknown) => {
    let s = v == null ? "" : typeof v === "boolean" ? (v ? "yes" : "no") : String(v);
    if (/^[=+\-@\t\r]/.test(s) && !/^\+\d+$/.test(s)) s = `'${s}`;
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return "\uFEFF" + [header, ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
}
