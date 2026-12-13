"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { prefs } from "@/lib/prefs";
import { SETTINGS, type Currency } from "@/lib/settings";

interface Value { currency: Currency; setCurrency: (c: Currency) => void; price: string; testMode: boolean }
const Ctx = createContext<Value>({ currency: "INR", setCurrency: () => {}, price: SETTINGS.prices.INR, testMode: true });
export const useCurrency = () => useContext(Ctx);

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setC] = useState<Currency>("INR");
  const [labels, setLabels] = useState(SETTINGS.prices);
  const [testMode, setTestMode] = useState(true);
  useEffect(() => {
    const saved = prefs.currency();
    if (saved) setC(saved);
    else {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
      if (!/Kolkata|Calcutta/.test(tz)) setC("USD");
    }
    api.pricing()
      .then((p) => {
        setLabels({ INR: p.prices.INR.label, USD: p.prices.USD.label });
        setTestMode(p.testMode);
        if (!saved) setC(p.suggested);
      })
      .catch(() => {});
  }, []);
  const setCurrency = (c: Currency) => { setC(c); prefs.setCurrency(c); };
  return <Ctx.Provider value={{ currency, setCurrency, price: labels[currency], testMode }}>{children}</Ctx.Provider>;
}

export function CurrencySwitch() {
  const { currency, setCurrency } = useCurrency();
  return (
    <div className="inline-flex rounded-full p-1 ring-1 ring-white/20" role="group" aria-label="Currency">
      {(["INR", "USD"] as const).map((c) => (
        <button key={c} type="button" aria-pressed={currency === c} onClick={() => setCurrency(c)}
          className={`min-h-9 rounded-full px-3 text-sm font-bold ${currency === c ? "bg-snow text-night" : "text-frost"}`}>{c}</button>
      ))}
    </div>
  );
}

export function Price({ className = "" }: { className?: string }) {
  return <span className={className}>{useCurrency().price}</span>;
}
