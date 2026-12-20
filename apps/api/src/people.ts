import fs from "node:fs/promises";
import path from "node:path";
import { CARDS } from "./cards.js";
import { config } from "./config.js";
import type { Order, Signup } from "./types.js";

/**
 * Customer lists for the admin page. Read fresh from the data files on every request (the live stores
 * write every change to disk), so this never shows a stale copy and needs no wiring into the other routes.
 */
async function readRows<T>(name: string): Promise<T[]> {
  try { return JSON.parse(await fs.readFile(path.join(config.dataDir, `${name}.json`), "utf8")) as T[]; } catch { return []; }
}

/** A free send from the "Send" pop-up (sender name + phone). Written by the send flow as sends.json. */
interface FreeSendRow { id: string; cardId: string; fromName: string; phone: string; optIn: boolean; consentAt: string | null; country: string | null; createdAt: string }

export interface Contact {
  source: "Free download" | "Free send";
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
}

const cardName = (id: string) => CARDS[id]?.name ?? id;

export async function contacts(): Promise<Contact[]> {
  const [signups, sends] = await Promise.all([readRows<Signup>("signups"), readRows<FreeSendRow>("sends")]);
  const rows: Contact[] = [
    ...signups.map((s): Contact => ({ source: "Free download", name: "", email: s.email, phone: "", optedIn: !!s.marketingConsent, consentAt: s.consentAt, card: cardName(s.firstCardId), country: s.country ?? "", date: s.createdAt })),
    ...sends.map((s): Contact => ({ source: "Free send", name: s.fromName, email: "", phone: s.phone, optedIn: !!s.optIn, consentAt: s.consentAt, card: cardName(s.cardId), country: s.country ?? "", date: s.createdAt })),
  ];
  return rows.sort((a, b) => b.date.localeCompare(a.date));
}

export async function orders(): Promise<OrderRow[]> {
  const rows = await readRows<Order & { recipientEmail?: string | null }>("orders");
  return rows
    .map((o): OrderRow => ({
      id: o.id, date: o.createdAt, paidAt: o.paidAt ?? "", status: o.status, card: cardName(o.cardId),
      tier: o.tier === "photo" ? "Name + photo" : "Name", amountInr: o.amount / 100, buyerEmail: o.email,
      fromName: o.personalization?.from ?? "", toName: o.personalization?.to ?? "", recipientEmail: o.recipientEmail ?? "",
      message: o.personalization?.message ?? "", photo: o.photo ? "yes" : "no", paymentId: o.paymentId ?? "",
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
