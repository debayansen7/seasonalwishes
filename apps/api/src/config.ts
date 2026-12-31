import path from "node:path";
import os from "node:os";

export type Tier = "name" | "photo";

/** Prices in paise. Change here only. Decided 20 Dec 2026: ₹99 name + message, ₹199 with a photo. */
/**
 * New Year offer: the name tier is free on every card until this time (India). Photo cards keep their price.
 * After it, the name tier goes back to its normal price by itself. To end it early, set an earlier date and deploy.
 */
export const FREE_NAMES_UNTIL = Date.parse("2027-01-10T23:59:59+05:30");
export const freeNames = () => Date.now() < FREE_NAMES_UNTIL;

/** New Year offer price for photo cards, in paise. It goes back to TIERS.photo by itself after `until`. Match PHOTO_OFFER in apps/web/lib/settings.ts. */
export const PHOTO_OFFER = { amount: 9500, until: FREE_NAMES_UNTIL };
export const photoOffer = () => Date.now() < PHOTO_OFFER.until;

export const TIERS: Record<Tier, { amount: number; label: string; title: string }> = {
  name: { amount: 9900, label: "₹99", title: "Name and message" },
  photo: { amount: 19900, label: "₹199", title: "Name, message and photo" },
};

const isProd = process.env.NODE_ENV === "production";
const rzpKey = process.env.RAZORPAY_KEY_ID ?? "";
const rzpSecret = process.env.RAZORPAY_KEY_SECRET ?? "";
const smtpUser = process.env.SMTP_USER ?? process.env.GMAIL_USER ?? "";
// Gmail shows app passwords in groups of 4 with spaces; strip them.
const smtpPass = (process.env.SMTP_PASS ?? process.env.GMAIL_APP_PASSWORD ?? "").replace(/\s+/g, "");

export const config = {
  isProd,
  port: Number(process.env.PORT ?? 4000),
  siteUrl: (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  /** Outside the app folder by default, so redeploys never wipe orders or photos. */
  dataDir: process.env.DATA_DIR ?? (isProd ? path.join(os.homedir(), "seasonalwishes-data") : path.resolve(process.cwd(), "data")),
  /** razorpay when keys are set. mock (free fake checkout) only outside production, or with ALLOW_MOCK_PAYMENTS=1. */
  paymentProvider: rzpKey && rzpSecret ? "razorpay" : isProd && process.env.ALLOW_MOCK_PAYMENTS !== "1" ? "none" : "mock",
  razorpay: { keyId: rzpKey, keySecret: rzpSecret, webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET ?? "" },
  /** smtp when a mailbox is set (Gmail now, a domain address later), else console (log only). */
  email: {
    kind: smtpUser && smtpPass ? "smtp" : "console",
    host: process.env.SMTP_HOST ?? "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT ?? 587),
    user: smtpUser,
    pass: smtpPass,
    from: process.env.MAIL_FROM ?? `SeasonalWishes <${smtpUser}>`,
    replyTo: process.env.MAIL_REPLY_TO || undefined,
  },
};
