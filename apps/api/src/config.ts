import path from "node:path";

export type Currency = "INR" | "USD";

/** Prices in the smallest unit (paise / cents). Change here only. */
export const PRICES: Record<Currency, { amount: number; label: string }> = {
  INR: { amount: 19900, label: "₹199" },
  USD: { amount: 299, label: "$2.99" },
};

export const config = {
  port: Number(process.env.PORT ?? 4000),
  webOrigin: process.env.WEB_ORIGIN ?? "http://localhost:3000",
  dataDir: process.env.DATA_DIR ?? path.resolve(process.cwd(), "data"),
  /** "mock" until a real provider is chosen (razorpay / stripe / paddle). */
  paymentProvider: process.env.PAYMENT_PROVIDER ?? "mock",
  /** "console" until a real provider is chosen (brevo / mailerlite). */
  emailProvider: process.env.EMAIL_PROVIDER ?? "console",
};
