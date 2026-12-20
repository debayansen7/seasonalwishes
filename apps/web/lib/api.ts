import type { Tier } from "./settings";

export interface Personalization { to: string; from: string; message: string }
export interface PublicOrder {
  id: string; cardId: string; tier: Tier; status: "pending" | "paid" | "failed"; amount: number;
  personalization: Personalization; hasPhoto: boolean; paidAt: string | null;
}
export interface Checkout { provider: string; checkoutId: string; publicData: Record<string, string> }
export interface Pricing { tiers: Record<Tier, { amount: number; label: string; title: string }>; testMode: boolean; provider: string }

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, { ...init, headers: { "content-type": "application/json", ...(init?.headers ?? {}) } });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, body?.issues?.[0] ?? body?.reason ?? body?.error ?? "Something went wrong");
  return body as T;
}

export const api = {
  pricing: () => call<Pricing>("/pricing"),
  signup: (email: string, marketingConsent: boolean, cardId: string) =>
    call<{ ok: true }>("/signups", { method: "POST", body: JSON.stringify({ email, marketingConsent, cardId }) }),
  createSend: (b: { cardId: string; fromName: string; phone: string; optIn: boolean }) =>
    call<{ id: string }>("/sends", { method: "POST", body: JSON.stringify(b) }),
  createOrder: (b: { cardId: string; tier: Tier; email: string; recipientEmail?: string; personalization: Personalization; photo?: string }) =>
    call<{ order: PublicOrder; checkout: Checkout; testMode: boolean }>("/orders", { method: "POST", body: JSON.stringify(b) }),
  verifyOrder: (id: string, payload: unknown) =>
    call<PublicOrder>(`/orders/${encodeURIComponent(id)}/verify`, { method: "POST", body: JSON.stringify(payload) }),
  getOrder: (id: string) => call<PublicOrder>(`/orders/${encodeURIComponent(id)}`),
};
