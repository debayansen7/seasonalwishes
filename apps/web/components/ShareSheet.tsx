"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { canvasFonts } from "@/app/fonts";
import { api } from "@/lib/api";
import { recordVideo, renderPng, saveBlob, shareFile } from "@/lib/cards/export";
import type { CardDef, RenderOptions } from "@/lib/cards/types";
import { prefs } from "@/lib/prefs";
import { SETTINGS } from "@/lib/settings";
import Sheet from "./Sheet";
import { useToast } from "./Toast";

type Action = "image" | "video" | "whatsapp" | "copy";

interface Props {
  open: boolean;
  onClose: () => void;
  card: CardDef;
  options: RenderOptions;
  /** Free cards: watermark + email step. Paid cards: neither. */
  paid?: boolean;
  /** Existing share link id (paid orders). Free cards get one made on open. */
  shareId?: string | null;
}

const needsEmail = (a: Action, paid: boolean) =>
  !paid && (SETTINGS.emailGate === "everything" || a === "image" || a === "video");

export default function ShareSheet({ open, onClose, card, options, paid = false, shareId: given = null }: Props) {
  const toast = useToast();
  const [shareId, setShareId] = useState<string | null>(given);
  const [email, setEmail] = useState<string | null>(null);
  const [step, setStep] = useState<"share" | "email">("share");
  const [pending, setPending] = useState<Action | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [video, setVideo] = useState<{ blob: Blob; name: string } | null>(null);

  useEffect(() => {
    if (!open) return;
    setEmail(prefs.email());
    setStep("share");
    setVideo(null);
    if (!given && !shareId) api.createShare(card.id).then((s) => setShareId(s.id)).catch(() => {});
  }, [open, card.id, given, shareId]);

  useEffect(() => setShareId(given), [given, card.id]);

  const shareUrl = shareId ? `${location.origin}/c/${shareId}` : `${typeof location !== "undefined" ? location.origin : ""}/cards/${card.id}`;
  const text = paid && options.to ? `A card for you, ${options.to}` : `${card.head}! I made you a card`;
  const exportOpts: RenderOptions = { ...options, watermark: !paid };
  const base = paid ? `${card.id}-for-${(options.to || "you").toLowerCase().replace(/[^a-z0-9]+/g, "-")}` : `${card.id}-free`;

  async function run(a: Action) {
    if (needsEmail(a, paid) && !prefs.email()) { setPending(a); setStep("email"); return; }
    try {
      if (a === "whatsapp") {
        window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${shareUrl}`)}`, "_blank", "noopener");
      } else if (a === "copy") {
        await navigator.clipboard.writeText(shareUrl);
        toast("Link copied");
      } else if (a === "image") {
        setBusy("image");
        saveBlob(await renderPng(card, exportOpts, canvasFonts), `${base}.png`);
        toast("Image saved (1080 × 1350, fits an Instagram post)");
      } else if (a === "video") {
        setBusy("video");
        const { blob, ext } = await recordVideo(card, exportOpts, canvasFonts);
        const name = `${base}-9x16.${ext}`;
        saveBlob(blob, name);
        setVideo({ blob, name });
        toast("Video saved (9:16, for Reels, Stories and Status)");
      }
    } catch (e) {
      toast((e as Error).message);
    } finally {
      setBusy(null);
    }
  }

  async function shareVideo() {
    if (!video) return;
    try {
      if (!(await shareFile(video.blob, video.name, text))) toast("Your phone can't share files from the browser. Share the downloaded video from your gallery.");
    } catch (e) { toast((e as Error).message); }
  }

  return (
    <Sheet open={open} onClose={onClose} title={step === "email" ? "Get your free card" : "Send this card"}>
      {step === "email" ? (
        <EmailStep
          cardId={card.id}
          onDone={(e) => { setEmail(e); setStep("share"); const a = pending; setPending(null); if (a) run(a); }}
        />
      ) : (
        <div className="grid gap-3">
          {email && !paid && (
            <p className="text-sm text-muted">
              Sending as {email}{" "}
              <button className="underline" onClick={() => { prefs.setEmail(null); setEmail(null); }}>change</button>
            </p>
          )}
          <button className="btn-primary" onClick={() => run("whatsapp")}>WhatsApp</button>
          <div className="grid grid-cols-2 gap-3">
            <button className="btn-ghost" disabled={!!busy} onClick={() => run("video")}>
              {busy === "video" ? "Recording…" : "Video 9:16"}
            </button>
            <button className="btn-ghost" disabled={!!busy} onClick={() => run("image")}>
              {busy === "image" ? "Saving…" : "Image"}
            </button>
          </div>
          {video && <button className="btn-gold" onClick={shareVideo}>Share video to Instagram or WhatsApp</button>}
          <button className="btn-ghost" onClick={() => run("copy")}>Copy link</button>
          <p className="text-sm text-muted">
            {paid ? "No watermark on your personalized card." : "Instagram Story: save the video, then add it to your Story."}
          </p>
          {!paid && (
            <Link href={`/make/${card.id}`} className="text-sm font-bold text-pine underline-offset-4 hover:underline">
              Want their name on it? Personalize it →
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
    try {
      await api.signup(v, consent, cardId);
    } catch (err) {
      // Don't block the free card if the API is down; the email is still remembered locally.
      console.warn("signup failed", err);
    }
    prefs.setEmail(v);
    setBusy(false);
    onDone(v);
  }

  return (
    <form onSubmit={submit} className="grid gap-4" noValidate>
      <p className="text-muted">Free, no account. We&apos;ll email you a copy of your card.</p>
      <div>
        <label htmlFor="gate-email" className="mb-1.5 block text-sm font-bold">Email</label>
        <input id="gate-email" type="email" inputMode="email" autoComplete="email" required className="field"
          value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com"
          aria-invalid={!!error} aria-describedby={error ? "gate-err" : undefined} />
        {error && <p id="gate-err" className="mt-1.5 text-sm text-[#e11d48] font-semibold">{error}</p>}
      </div>
      <label className="flex items-start gap-3 text-sm text-muted">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 size-5 accent-berry" />
        Send me new cards for upcoming festivals. Unsubscribe anytime.
      </label>
      <button className="btn-primary" disabled={busy}>{busy ? "One moment…" : "Get my card"}</button>
      <p className="text-xs text-muted">
        By continuing you agree to our <Link href="/privacy" className="underline">Privacy policy</Link>.
      </p>
    </form>
  );
}
