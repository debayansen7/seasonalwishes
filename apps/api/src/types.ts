import type { Tier } from "./config.js";

export interface Personalization {
  to: string;
  from: string;
  message: string;
}

export interface Signup {
  id: string;
  email: string;
  marketingConsent: boolean;
  consentAt: string | null;
  firstCardId: string;
  country: string | null;
  createdAt: string;
  updatedAt: string;
}

export type OrderStatus = "pending" | "paid" | "failed";

export interface Order {
  id: string;
  cardId: string;
  tier: Tier;
  currency: "INR";
  amount: number;
  email: string;
  /** Recipient's email: used only to deliver this card, never for marketing. */
  recipientEmail: string | null;
  personalization: Personalization;
  /** File name in DATA_DIR/photos, for photo orders. */
  photo: string | null;
  status: OrderStatus;
  provider: string;
  /** Provider's order id (Razorpay order_...). */
  providerRef: string | null;
  /** Provider's payment id (Razorpay pay_...). */
  paymentId: string | null;
  createdAt: string;
  paidAt: string | null;
}

/** A free send: the sender's name shows on the card ("From ..."); their phone is kept for opt-in reminders only. */
export interface FreeSend {
  id: string;
  cardId: string;
  fromName: string;
  /** E.164, e.g. +919876543210 */
  phone: string;
  optIn: boolean;
  consentAt: string | null;
  country: string | null;
  createdAt: string;
}
