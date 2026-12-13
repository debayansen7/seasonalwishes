import type { Order } from "../types.js";

export interface CheckoutSession {
  provider: string;
  /** Id the browser hands to the provider's checkout widget (Razorpay order id, Stripe session id...). */
  checkoutId: string;
  /** Public key or extra data the checkout widget needs. */
  publicData: Record<string, string>;
}

/**
 * Everything the app needs from a payment provider.
 * Implement for Razorpay (India) and an international provider once chosen.
 */
export interface PaymentProvider {
  readonly name: string;
  readonly isTestMode: boolean;
  createCheckout(order: Order): Promise<CheckoutSession>;
  /**
   * Verify a payment from the provider's webhook or client callback.
   * Must check the signature server-side. Returns the provider's payment reference when valid.
   */
  verify(order: Order, payload: unknown): Promise<{ ok: true; ref: string } | { ok: false; reason: string }>;
}

/** No money moves. Any "payment" for a pending order succeeds. */
export class MockPaymentProvider implements PaymentProvider {
  readonly name = "mock";
  readonly isTestMode = true;
  async createCheckout(order: Order): Promise<CheckoutSession> {
    return { provider: this.name, checkoutId: `mock_${order.id}`, publicData: {} };
  }
  async verify(order: Order, payload: unknown) {
    const p = payload as { checkoutId?: string; simulateFailure?: boolean } | null;
    if (p?.simulateFailure) return { ok: false as const, reason: "Simulated failure" };
    if (p?.checkoutId !== `mock_${order.id}`) return { ok: false as const, reason: "Unknown checkout" };
    return { ok: true as const, ref: `mockpay_${Date.now()}` };
  }
}

export function createPaymentProvider(kind: string): PaymentProvider {
  switch (kind) {
    case "mock":
      return new MockPaymentProvider();
    default:
      throw new Error(`Payment provider "${kind}" is not implemented yet. See apps/api/src/providers/payment.ts`);
  }
}
