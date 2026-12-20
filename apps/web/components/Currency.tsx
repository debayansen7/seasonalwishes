"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { SETTINGS, type Tier } from "@/lib/settings";

interface Value { labels: Record<Tier, string>; testMode: boolean; provider: string }
const Ctx = createContext<Value>({ labels: SETTINGS.prices, testMode: false, provider: "" });
export const usePricing = () => useContext(Ctx);

/** Prices come from the API so they're only set in one place. India only, INR. */
export function PricingProvider({ children }: { children: React.ReactNode }) {
  const [v, setV] = useState<Value>({ labels: SETTINGS.prices, testMode: false, provider: "" });
  useEffect(() => {
    api.pricing()
      .then((p) => setV({ labels: { name: p.tiers.name.label, photo: p.tiers.photo.label }, testMode: p.testMode, provider: p.provider }))
      .catch(() => {});
  }, []);
  return <Ctx.Provider value={v}>{children}</Ctx.Provider>;
}

/** Site-wide price, or this card's own price when it has one (admin > Products). */
export function Price({ tier = "name", className = "", paise }: { tier?: Tier; className?: string; paise?: number | null }) {
  const site = usePricing().labels[tier];
  return <span className={className}>{paise ? `₹${(paise / 100).toLocaleString("en-IN")}` : site}</span>;
}
