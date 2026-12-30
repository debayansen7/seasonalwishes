import type { Tier } from "./settings";

export interface Personalization { to: string; from: string; message: string }
export interface PublicOrder {
  id: string; cardId: string; tier: Tier; status: "pending" | "paid" | "failed"; amount: number; emailed?: boolean;
  personalization: Personalization; hasPhoto: boolean; paidAt: string | null;
}
export interface Checkout { provider: string; checkoutId: string; publicData: Record<string, string> }
export interface Pricing { tiers: Record<Tier, { amount: number; label: string; title: string }>; testMode: boolean; provider: string }

export interface PollResults { cards: { id: string; count: number; avg: number; favourites: number }[]; voters: number; favouriteVotes: number }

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
  signup: (email: string, marketingConsent: boolean, cardId: string, source: "download" | "after_send" | "card_end" | "site_button" | "order" = "download") =>
    call<{ ok: true }>("/signups", { method: "POST", body: JSON.stringify({ email, marketingConsent, cardId, source }) }),
  createOrder: (b: { cardId: string; tier: Tier; email: string; personalization: Personalization; photo?: string }) =>
    call<{ order: PublicOrder; checkout: Checkout | null; free?: boolean; testMode: boolean }>("/orders", { method: "POST", body: JSON.stringify(b) }),
  verifyOrder: (id: string, payload: unknown) =>
    call<PublicOrder>(`/orders/${encodeURIComponent(id)}/verify`, { method: "POST", body: JSON.stringify(payload) }),
  getOrder: (id: string) => call<PublicOrder>(`/orders/${encodeURIComponent(id)}`),
  pollResults: () => call<PollResults>("/ratings"),
  rate: (cardId: string, device: string, stars: number) =>
    call<{ ok: true }>("/ratings", { method: "POST", body: JSON.stringify({ cardId, device, stars }) }),
  favourite: (cardId: string, device: string) =>
    call<{ ok: true }>("/ratings/favourite", { method: "POST", body: JSON.stringify({ cardId, device }) }),
};
