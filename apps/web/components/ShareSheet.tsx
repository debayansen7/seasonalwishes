"use client";
import Link from "next/link";
import { SETTINGS } from "@/lib/settings";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { downloadUrl, getCard, playUrl } from "@/lib/catalog";
import { prefs } from "@/lib/prefs";
import { deviceId, track } from "@/lib/track";
import NotifyBox from "./NotifyBox";
import Sheet from "./Sheet";
import { useToast } from "./Toast";

type Action = "whatsapp" | "copy" | "native" | "image";

interface Props {
  open: boolean;
  onClose: () => void;
  cardId: string;
  /** Paid order: share its private link, no email step. */
  orderId?: string;
  to?: string;
}

/** Free cards: WhatsApp and link are free; the image download asks for an email once. */
export default function ShareSheet({ open, onClose, cardId, orderId, to }: Props) {
  const toast = useToast();
  const card = getCard(cardId) ?? { name: "SeasonalWishes card" };
  const [email, setEmail] = useState<string | null>(null);
  const [step, setStep] = useState<"share" | "email">("share");
  const [pending, setPending] = useState<Action | null>(null);
  const [canNative, setCanNative] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!open) return;
    setEmail(prefs.email());
    setStep("share");
    setSent(false);
    setCanNative(typeof navigator !== "undefined" && !!navigator.share);
  }, [open]);

  const origin = typeof location !== "undefined" ? location.origin : "";
  // Free links carry this device's share code (?ref=) so the admin page can count who each share reached.
  const ref = typeof window !== "undefined" ? deviceId() : "";
  const url = orderId ? `${origin}/w/${orderId}` : `${origin}${playUrl(cardId, ref ? `ref=${ref}&d=1` : "")}`;
  const text = orderId && to ? `${to}, I made you a card! Open it:` : `${card.name}: I sent you a card. Open it:`;

  async function run(a: Action) {
    if (a === "image" && !orderId && !prefs.email()) { setPending(a); setStep("email"); return; }
    track("card_share", { card_id: cardId, method: a, personalized: orderId ? "yes" : "no" });
    if (a !== "image") setSent(true);
    try {
      if (a === "whatsapp") {
        const msg = encodeURIComponent(`${text} ${url}`);
        const web = `https://wa.me/?text=${msg}`;
        // wa.me opens whichever WhatsApp the phone has set as default, often WhatsApp Business.
        // On Android, ask for regular WhatsApp first; phones without it fall back to wa.me.
        if (/Android/i.test(navigator.userAgent)) location.href = `intent://send?text=${msg}#Intent;scheme=whatsapp;package=com.whatsapp;S.browser_fallback_url=${encodeURIComponent(web)};end`;
        else window.open(web, "_blank", "noopener");
      }
      else if (a === "native") await navigator.share({ title: card.name, text, url }).catch(() => {});
      else if (a === "copy") { await navigator.clipboard.writeText(url); toast("Link copied"); }
      else if (a === "image") {
        const link = document.createElement("a");
        link.href = downloadUrl(cardId);
        link.download = `${cardId}-seasonalwishes.png`;
        link.click();
        toast("Image saved (1080 × 1920, fits Status, Stories and Reels)");
      }
    } catch (e) { toast((e as Error).message); }
  }

  return (
    <Sheet open={open} onClose={onClose} title={step === "email" ? "Get your free card" : "Send this card"}>
      {step === "email" ? (
        <EmailStep cardId={cardId} onDone={(e) => { setEmail(e); setStep("share"); const a = pending; setPending(null); if (a) run(a); }} />
      ) : (
        <div className="grid gap-3">
          <button className="btn-wa" onClick={() => run("whatsapp")}>WhatsApp</button>
          {canNative && <button className="btn-ghost" onClick={() => run("native")}>More apps</button>}
          <div className="grid grid-cols-2 gap-3">
            <button className="btn-ghost" onClick={() => run("copy")}>Copy link</button>
            {!orderId && <button className="btn-ghost" onClick={() => run("image")}>Download image</button>}
          </div>
          {!orderId && !email && <NotifyBox cardId={cardId} source="after_send" title={sent ? "Sent! Want new cards first?" : "Get notified when new cards come out"} />}
          {email && !orderId && (
            <p className="text-sm text-muted">
              Signed up as {email}{" "}
              <button className="underline" onClick={() => { prefs.setEmail(null); setEmail(null); }}>change</button>
            </p>
          )}
          {!orderId && SETTINGS.paidOpen && (
            <Link href={`/make/${cardId}`} className="text-sm font-bold text-p underline-offset-4 hover:underline">
              Want their name on it? Personalise it →
            </Link>
          )}
        </div>
      )}
    </Sheet>
  );
}

function EmailStep({ cardId, onDone }: { cardId: string; onDone: (email: string) => void }) {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const v = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { setError("That email doesn't look right."); return; }
    setBusy(true); setError(null);
    try { await api.signup(v, consent, cardId); } catch (err) { console.warn("signup failed", err); }
    prefs.setEmail(v);
    setBusy(false);
    onDone(v);
  }

  return (
    <form onSubmit={submit} className="grid gap-4" noValidate>
      <p className="text-muted">Free, no account. We'll also email you the card link.</p>
      <div>
        <label htmlFor="gate-email" className="mb-1.5 block text-sm font-bold">Email</label>
        <input id="gate-email" type="email" inputMode="email" autoComplete="email" required className="field"
          value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com"
          aria-invalid={!!error} aria-describedby={error ? "gate-err" : undefined} />
        {error && <p id="gate-err" className="mt-1.5 text-sm font-semibold text-[#e11d48]">{error}</p>}
      </div>
      <label className="flex items-start gap-3 text-sm text-muted">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 size-5 accent-p" />
        Send me new cards for upcoming festivals. Unsubscribe anytime.
      </label>
      <button className="btn-primary" disabled={busy}>{busy ? "One moment…" : "Download my card"}</button>
      <p className="text-xs text-muted">By continuing you agree to our <Link href="/privacy" className="underline">Privacy policy</Link>.</p>
    </form>
  );
}

