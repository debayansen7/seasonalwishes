import type { Currency } from "./settings";

export interface Personalization { to: string; from: string; message: string; music: string; hasFace: boolean }
export interface PublicOrder {
  id: string; cardId: string; status: "pending" | "paid" | "failed"; currency: Currency; amount: number;
  personalization: Personalization; shareId: string | null; paidAt: string | null;
}
export interface Checkout { provider: string; checkoutId: string; publicData: Record<string, string> }

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    ...init,
    headers: { "content-type": "application/json", ...(init?.headers ?? {}) },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, body?.issues?.[0] ?? body?.reason ?? body?.error ?? "Something went wrong");
  return body as T;
}

export const api = {
  pricing: () => call<{ prices: Record<Currency, { amount: number; label: string }>; suggested: Currency; testMode: boolean }>("/pricing"),
  signup: (email: string, marketingConsent: boolean, cardId: string) =>
    call<{ ok: true; shareId: string }>("/signups", { method: "POST", body: JSON.stringify({ email, marketingConsent, cardId }) }),
  createShare: (cardId: string) => call<{ id: string }>("/shares", { method: "POST", body: JSON.stringify({ cardId }) }),
  getShare: (id: string) => call<{ id: string; cardId: string; personalization: Personalization | null }>(`/shares/${encodeURIComponent(id)}`),
  createOrder: (b: { cardId: string; currency: Currency; contact: string; personalization: Personalization }) =>
    call<{ order: PublicOrder; checkout: Checkout; testMode: boolean }>("/orders", { method: "POST", body: JSON.stringify(b) }),
  verifyOrder: (id: string, payload: unknown) =>
    call<PublicOrder>(`/orders/${encodeURIComponent(id)}/verify`, { method: "POST", body: JSON.stringify(payload) }),
  getOrder: (id: string) => call<PublicOrder>(`/orders/${encodeURIComponent(id)}`),
};
