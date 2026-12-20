import type { Checkout } from "./api";

declare global {
  interface Window { Razorpay?: new (opts: Record<string, unknown>) => { open(): void; on(ev: string, cb: (r: unknown) => void): void } }
}

export class CheckoutClosed extends Error {
  constructor() { super("Payment window closed. Nothing was charged."); }
}

let loading: Promise<void> | null = null;
function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve();
  loading ??= new Promise<void>((ok, fail) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => ok();
    s.onerror = () => { loading = null; fail(new Error("Couldn't load the payment window. Check your connection and try again.")); };
    document.head.appendChild(s);
  });
  return loading;
}

/**
 * Opens the payment provider's checkout and resolves with what the API needs to verify the payment.
 * Rejects with CheckoutClosed if the buyer closes it.
 */
export async function openCheckout(
  checkout: Checkout,
  info: { description: string; email: string },
  opts: { simulateFailure?: boolean } = {},
): Promise<unknown> {
  if (checkout.provider === "mock") {
    await new Promise((r) => setTimeout(r, 700));
    return { checkoutId: checkout.checkoutId, simulateFailure: opts.simulateFailure ?? false };
  }
  if (checkout.provider !== "razorpay") throw new Error("Payments aren't set up yet.");
  await loadRazorpay();
  return new Promise((resolve, reject) => {
    const rzp = new window.Razorpay!({
      key: checkout.publicData.keyId,
      amount: Number(checkout.publicData.amount),
      currency: checkout.publicData.currency,
      order_id: checkout.checkoutId,
      name: "SeasonalWishes",
      description: info.description,
      prefill: { email: info.email },
      theme: { color: "#3d4ff0" },
      handler: (r: unknown) => resolve(r),
      modal: { ondismiss: () => reject(new CheckoutClosed()), confirm_close: true },
    });
    rzp.on("payment.failed", () => { /* Razorpay shows the error and lets them retry inside the window. */ });
    rzp.open();
  });
}
