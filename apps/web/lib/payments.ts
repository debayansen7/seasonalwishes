import type { Checkout } from "./api";

/**
 * Opens the payment provider's checkout in the browser and resolves with the
 * payload the API needs to verify the payment.
 *
 * Add a branch per provider, e.g. Razorpay:
 *   load https://checkout.razorpay.com/v1/checkout.js, open it with
 *   checkout.checkoutId as order_id, resolve with
 *   { razorpay_payment_id, razorpay_order_id, razorpay_signature }.
 */
export async function openCheckout(checkout: Checkout, opts: { simulateFailure?: boolean } = {}): Promise<unknown> {
  switch (checkout.provider) {
    case "mock":
      await new Promise((r) => setTimeout(r, 900));
      return { checkoutId: checkout.checkoutId, simulateFailure: opts.simulateFailure ?? false };
    default:
      throw new Error(`Checkout for "${checkout.provider}" isn't set up yet.`);
  }
}
