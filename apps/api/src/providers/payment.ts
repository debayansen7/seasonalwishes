import { createHmac, timingSafeEqual } from "node:crypto";
import type { Order } from "../types.js";

export interface CheckoutSession {
  provider: string;
  /** Razorpay order id, or mock id. */
  checkoutId: string;
  publicData: Record<string, string>;
}

export type VerifyResult = { ok: true; ref: string } | { ok: false; reason: string };

export interface PaymentProvider {
  readonly name: string;
  readonly isTestMode: boolean;
  createCheckout(order: Order): Promise<CheckoutSession>;
  /** Check the browser's payment callback server-side. */
  verify(order: Order, payload: unknown): Promise<VerifyResult>;
  /** Refund a paid order in full or in part (amount in paise). */
  refund(order: Order, amount: number): Promise<{ id: string; status: string }>;
}

const safeEq = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};
export const hmacHex = (secret: string, data: string | Buffer) => createHmac("sha256", secret).update(data).digest("hex");
export { safeEq };

/** No money moves. Only used outside production. */
export class MockPaymentProvider implements PaymentProvider {
  readonly name = "mock";
  readonly isTestMode = true;
  async createCheckout(order: Order): Promise<CheckoutSession> {
    return { provider: this.name, checkoutId: `mock_${order.id}`, publicData: {} };
  }
  async verify(order: Order, payload: unknown): Promise<VerifyResult> {
    const p = payload as { checkoutId?: string; simulateFailure?: boolean } | null;
    if (p?.simulateFailure) return { ok: false, reason: "Simulated failure" };
    if (p?.checkoutId !== `mock_${order.id}`) return { ok: false, reason: "Unknown checkout" };
    return { ok: true, ref: `mockpay_${Date.now()}` };
  }
  async refund(): Promise<{ id: string; status: string }> {
    return { id: `mockrfnd_${Date.now()}`, status: "processed" };
  }
}

/** Production with no keys: refuse to sell rather than give cards away. */
export class NoPaymentProvider implements PaymentProvider {
  readonly name = "none";
  readonly isTestMode = false;
  async createCheckout(): Promise<CheckoutSession> {
    throw Object.assign(new Error("Payments are not set up yet."), { status: 503 });
  }
  async verify(): Promise<VerifyResult> {
    return { ok: false, reason: "Payments are not set up yet." };
  }
  async refund(): Promise<{ id: string; status: string }> {
    throw Object.assign(new Error("Payments are not set up yet."), { status: 503 });
  }
}

/** Razorpay Orders API + Standard Checkout. Docs: razorpay.com/docs/payments/payment-gateway/web-integration/standard */
export class RazorpayProvider implements PaymentProvider {
  readonly name = "razorpay";
  readonly isTestMode: boolean;
  constructor(private keyId: string, private keySecret: string) {
    this.isTestMode = keyId.startsWith("rzp_test_");
  }
  private async call<T>(method: string, path: string, body?: unknown): Promise<T> {
    const res = await fetch(`https://api.razorpay.com/v1${path}`, {
      method,
      headers: {
        authorization: "Basic " + Buffer.from(`${this.keyId}:${this.keySecret}`).toString("base64"),
        "content-type": "application/json",
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const json = (await res.json().catch(() => ({}))) as T & { error?: { description?: string } };
    if (!res.ok) throw new Error(`Razorpay ${method} ${path} failed: ${res.status} ${json.error?.description ?? ""}`);
    return json;
  }
  async createCheckout(order: Order): Promise<CheckoutSession> {
    const r = await this.call<{ id: string }>("POST", "/orders", {
      amount: order.amount,
      currency: order.currency,
      receipt: order.id,
      notes: { order_id: order.id, card: order.cardId, tier: order.tier },
    });
    return {
      provider: this.name,
      checkoutId: r.id,
      publicData: { keyId: this.keyId, amount: String(order.amount), currency: order.currency },
    };
  }
  async verify(order: Order, payload: unknown): Promise<VerifyResult> {
    const p = (payload ?? {}) as Record<string, unknown>;
    const orderId = String(p.razorpay_order_id ?? ""), paymentId = String(p.razorpay_payment_id ?? ""), sig = String(p.razorpay_signature ?? "");
    if (!orderId || !paymentId || !sig) return { ok: false, reason: "Missing payment details" };
    if (orderId !== order.providerRef) return { ok: false, reason: "Payment is for a different order" };
    if (!safeEq(hmacHex(this.keySecret, `${orderId}|${paymentId}`), sig)) return { ok: false, reason: "Payment signature didn't match" };
    // Belt and braces: confirm amount and status with Razorpay itself.
    const pay = await this.call<{ status: string; amount: number; order_id: string }>("GET", `/payments/${encodeURIComponent(paymentId)}`);
    if (pay.order_id !== orderId || pay.amount !== order.amount) return { ok: false, reason: "Payment amount didn't match" };
    if (pay.status !== "captured" && pay.status !== "authorized") return { ok: false, reason: `Payment is ${pay.status}` };
    return { ok: true, ref: paymentId };
  }
  /** Docs: razorpay.com/docs/api/refunds/create-normal */
  async refund(order: Order, amount: number): Promise<{ id: string; status: string }> {
    if (!order.paymentId) throw new Error("This order has no payment to refund.");
    const r = await this.call<{ id: string; status: string }>("POST", `/payments/${encodeURIComponent(order.paymentId)}/refund`, {
      amount, speed: "normal", notes: { order_id: order.id }, receipt: `refund_${order.id}`,
    });
    return { id: r.id, status: r.status };
  }
}

export function createPaymentProvider(kind: string, keys: { keyId: string; keySecret: string }): PaymentProvider {
  if (kind === "razorpay") return new RazorpayProvider(keys.keyId, keys.keySecret);
  if (kind === "mock") return new MockPaymentProvider();
  return new NoPaymentProvider();
}
