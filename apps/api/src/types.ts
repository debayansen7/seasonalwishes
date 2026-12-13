import type { Currency } from "./config.js";

export interface Personalization {
  to: string;
  from: string;
  message: string;
  music: string;
  /** True when the buyer added a face photo. The photo itself stays in their browser. */
  hasFace: boolean;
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

export interface Share {
  id: string;
  cardId: string;
  personalization: Personalization | null;
  orderId: string | null;
  createdAt: string;
}

export type OrderStatus = "pending" | "paid" | "failed";

export interface Order {
  id: string;
  cardId: string;
  currency: Currency;
  amount: number;
  contact: string;
  personalization: Personalization;
  status: OrderStatus;
  provider: string;
  providerRef: string | null;
  shareId: string | null;
  createdAt: string;
  paidAt: string | null;
}
