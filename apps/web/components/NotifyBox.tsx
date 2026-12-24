"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { prefs } from "@/lib/prefs";
import { track } from "@/lib/track";

/** Optional, after a card is sent: one email for the New Year cards. Never blocks sending. */
export default function NotifyBox({ cardId = "", source, title, onDone, closable = true }: {
  cardId?: string; source: "after_send" | "site_button"; title: string; onDone?: (email: string) => void; closable?: boolean;
}) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"ask" | "busy" | "done" | "closed">("ask");
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { track("ny_box_shown", { card_id: cardId, where: source }); }, [cardId]);
  if (state === "closed") return null;
  if (state === "done") return <p className="rounded-2xl bg-wa/15 p-4 text-sm font-bold text-d">Done. We'll email you when new cards are out.</p>;
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const v = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { setError("That email doesn't look right."); return; }
    setState("busy"); setError(null);
    try { await api.signup(v, true, cardId, source); } catch (err) { console.warn("signup failed", err); }
    prefs.setEmail(v);
    track("ny_signup", { card_id: cardId, where: source });
    setState("done");
    onDone?.(v);
  }
  return (
    <form onSubmit={submit} noValidate className="mt-2 grid gap-3 rounded-2xl bg-bg2 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-bold text-d">{title}</p>
          <p className="text-sm text-muted">One email when new cards are out. Optional. Unsubscribe anytime.</p>
        </div>
        {closable && <button type="button" aria-label="No thanks" className="-mr-1 -mt-1 grid size-9 shrink-0 place-items-center rounded-full text-xl text-muted hover:bg-black/5"
          onClick={() => { setState("closed"); track("ny_box_dismiss", { card_id: cardId, where: source }); }}>×</button>}
      </div>
      <div className="flex gap-2">
        <input type="email" inputMode="email" autoComplete="email" aria-label="Email" placeholder="you@example.com" className="field min-w-0 flex-1 py-2.5"
          value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!error} />
        <button className="btn-primary min-h-11 shrink-0 px-5 text-base" disabled={state === "busy"}>{state === "busy" ? "…" : "Notify me"}</button>
      </div>
      {error && <p className="text-sm font-semibold text-[#e11d48]">{error}</p>}
      <p className="text-xs text-muted">See our <Link href="/privacy" className="underline">Privacy policy</Link>.</p>
    </form>
  );
}
