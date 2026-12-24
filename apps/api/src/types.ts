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
  /** Where they signed up: download (free image), after_send (after sending a card), card_end (end of a received card). */
  source?: string;
  country: string | null;
  createdAt: string;
  updatedAt: string;
}

export type OrderStatus = "pending" | "paid" | "failed" | "refunded";

export interface Order {
  id: string;
  cardId: string;
  tier: Tier;
  currency: "INR";
  amount: number;
  email: string;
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
  /** Last failed payment attempt (Razorpay payment.failed), so the admin can see why. */
  failReason?: string | null;
  refund?: { id: string; amount: number; status: string; at: string; by: "admin" | "razorpay" } | null;
}

/** One device's star rating for one card (id = `${device}:${cardId}`). */
export interface Rating {
  id: string;
  cardId: string;
  device: string;
  stars: number;
  country: string | null;
  createdAt: string;
  updatedAt: string;
}

/** One device's favourite card in the poll (id = device). */
export interface Favourite {
  id: string;
  cardId: string;
  country: string | null;
  createdAt: string;
  updatedAt: string;
}
