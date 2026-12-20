"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { getCard } from "@/lib/catalog";
import { prefs } from "@/lib/prefs";
import { track } from "@/lib/track";
import Sheet from "./Sheet";
import { Price } from "./Currency";
import { useToast } from "./Toast";

const mobileOk = (s: string) => /^(\+?91|0)?[6-9]\d{9}$/.test(s.replace(/[\s()-]/g, ""));

/** New free send flow (preview): the sender adds their name (shown on the card) and phone, then shares the link. */
export default function SendSheet({ open, onClose, cardId }: { open: boolean; onClose: () => void; cardId: string }) {
  const toast = useToast();
  const card = getCard(cardId)!;
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [optIn, setOptIn] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [link, setLink] = useState<string | null>(null);
  const [canNative, setCanNative] = useState(false);

  useEffect(() => {
    if (!open) return;
    const s = prefs.sender();
    if (s) { setName(s.name); setPhone(s.phone); }
    setLink(null); setError(null);
    setCanNative(!!navigator.share);
  }, [open]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError("Add your name. It shows on the card.");
    if (!mobileOk(phone)) return setError("Enter your 10-digit mobile number.");
    setBusy(true); setError(null);
    try {
      const r = await api.createSend({ cardId, fromName: name.trim(), phone, optIn });
      prefs.setSender({ name: name.trim(), phone });
      setLink(`${location.origin}/s/${r.id}`);
      track("free_send_created", { card_id: cardId, opt_in: optIn ? "yes" : "no" });
    } catch (err) { setError((err as Error).message); }
    setBusy(false);
  }

  const text = `${name.trim()} sent you a card: ${card.name}. Open it:`;
  async function share(how: "whatsapp" | "native" | "copy") {
    if (!link) return;
    track("card_share", { card_id: cardId, method: how, personalized: "from_only" });
    if (how === "whatsapp") window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${link}`)}`, "_blank", "noopener");
    else if (how === "native") await navigator.share({ title: card.name, text, url: link }).catch(() => {});
    else { await navigator.clipboard.writeText(link); toast("Link copied"); }
  }

  return (
    <Sheet open={open} onClose={onClose} title={link ? "Send it" : "Who's it from?"}>
      {!link ? (
        <form onSubmit={submit} className="grid gap-4" noValidate>
          <p className="text-muted">Free. Your name goes on the card as “From {name.trim() || "you"}”.</p>
          <div>
            <label htmlFor="snd-name" className="mb-1.5 block text-sm font-bold">Your name</label>
            <input id="snd-name" className="field" maxLength={24} autoComplete="given-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Rahul" />
          </div>
          <div>
            <label htmlFor="snd-phone" className="mb-1.5 block text-sm font-bold">Your mobile number</label>
            <div className="flex items-center gap-2">
              <span className="rounded-xl bg-bg2 px-3 py-3 font-bold">+91</span>
              <input id="snd-phone" className="field" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={14} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="98765 43210" />
            </div>
          </div>
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" checked={optIn} onChange={(e) => setOptIn(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-p" />
            Send me new cards and festival reminders on WhatsApp. Stop anytime.
          </label>
          {error && <p className="text-sm font-semibold text-[#e11d48]" role="alert">{error}</p>}
          <button className="btn-primary" disabled={busy}>{busy ? "One moment…" : "Get my link"}</button>
          <p className="text-xs leading-relaxed text-muted">
            We ask for your number so each card has a real sender and to stop spam. We only message you if you tick the box above,
            we never share or sell it, and the person you send the card to only sees your name. <Link href="/privacy" className="underline">Privacy</Link>
          </p>
        </form>
      ) : (
        <div className="grid gap-3">
          <p className="text-muted">Your card says “From {name.trim()}”. Send this link:</p>
          <button className="btn-wa" onClick={() => share("whatsapp")}>WhatsApp</button>
          <div className="grid grid-cols-2 gap-3">
            {canNative && <button className="btn-ghost" onClick={() => share("native")}>More apps</button>}
            <button className="btn-ghost" onClick={() => share("copy")}>Copy link</button>
          </div>
          <div className="mt-2 rounded-2xl bg-p/10 p-4">
            <p className="font-bold">Want their name on it too?</p>
            <p className="mt-1 text-sm text-muted">Put their name{card.photo ? " and a photo" : ""} on the card and we email it to them. <Price /></p>
            <Link href={`/make/${cardId}`} className="btn-primary mt-3 min-h-11 w-full">Add their name · <Price /></Link>
          </div>
        </div>
      )}
    </Sheet>
  );
}
