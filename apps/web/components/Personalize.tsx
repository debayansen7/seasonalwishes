"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { CARDS, getCard } from "@/lib/cards/catalog";
import type { FaceImage } from "@/lib/cards/types";
import { loadPhoto, toDataUrl } from "@/lib/image";
import { openCheckout } from "@/lib/payments";
import { prefs } from "@/lib/prefs";
import CardCanvas from "./CardCanvas";
import { CurrencySwitch, useCurrency } from "./Currency";
import FaceCropper, { type Crop } from "./FaceCropper";
import Sheet from "./Sheet";
import { useToast } from "./Toast";

const MESSAGES = {
  christmas: ["Merry Christmas and lots of love", "Wishing you a cosy Christmas full of laughter", "Christmas ki dher saari shubhkamnayein"],
  newyear: ["Here's to a brilliant 2027", "Naya saal, nayi khushiyan", "New year, same old love"],
};

export default function Personalize({ initialId }: { initialId: string }) {
  const router = useRouter();
  const toast = useToast();
  const { currency, price, testMode } = useCurrency();
  const [cardId, setCardId] = useState(initialId);
  const card = getCard(cardId)!;
  const [to, setTo] = useState("");
  const [from, setFrom] = useState("");
  const [message, setMessage] = useState("");
  const [face, setFace] = useState<FaceImage | null>(null);
  const [crop, setCrop] = useState<Crop>({ zoom: 1.2, px: 0, py: 0 });
  const [cropOpen, setCropOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [seal, setSeal] = useState(0);
  const [sealed, setSealed] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  // Keep the URL in step with the chosen card without a reload.
  useEffect(() => { window.history.replaceState(null, "", `/make/${cardId}`); }, [cardId]);

  const options = useMemo(() => ({ to, from, message, face, ...crop }), [to, from, message, face, crop]);
  const filled = !!(to || from || message || face);

  async function pickPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    try {
      setFace(await loadPhoto(f));
      setCrop({ zoom: 1.2, px: 0, py: 0 });
      setCropOpen(true);
    } catch (err) { toast((err as Error).message); }
  }

  return (
    <section className="wrap py-6 sm:py-10">
      <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-start">
        <div className="md:sticky md:top-24">
          <div className="mx-auto w-full max-w-[300px] overflow-hidden rounded-3xl ring-4 ring-white shadow-[0_14px_0_rgba(0,0,0,.12)] sm:max-w-[420px]">
            <CardCanvas card={card} options={options} sealed={sealed} resealKey={seal} label="Live preview of your card. Tap for sparkles." />
          </div>
          <p className="mt-3 text-center text-sm text-muted">
            Live preview.{" "}
            <button className="underline" onClick={() => { setSealed(true); setSeal((s) => s + 1); }}>Preview how they open it</button>
          </p>
        </div>

        <form className="grid min-w-0 gap-5 pb-36 md:pb-0" onSubmit={(e) => { e.preventDefault(); if (filled) setCheckoutOpen(true); }}>
          <h1 className="text-4xl sm:text-5xl">Personalize your card</h1>

          <fieldset className="min-w-0">
            <legend className="mb-2 text-sm font-bold">Card</legend>
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
              {CARDS.map((c) => (
                <button type="button" key={c.id} onClick={() => setCardId(c.id)} aria-pressed={c.id === cardId} aria-label={c.name}
                  className={`w-16 shrink-0 overflow-hidden rounded-lg ring-2 ${c.id === cardId ? "ring-pine" : "ring-transparent"}`}>
                  <CardCanvas card={c} resolution={128} interactive={false} label="" />
                </button>
              ))}
            </div>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="to" className="mb-1.5 block text-sm font-bold">To</label>
              <input id="to" className="field" maxLength={24} placeholder="Priya" value={to} onChange={(e) => setTo(e.target.value)} />
            </div>
            <div>
              <label htmlFor="from" className="mb-1.5 block text-sm font-bold">From</label>
              <input id="from" className="field" maxLength={24} placeholder="Rahul & family" value={from} onChange={(e) => setFrom(e.target.value)} />
            </div>
          </div>

          <div>
            <label htmlFor="msg" className="mb-1.5 block text-sm font-bold">Message</label>
            <div className="mb-2 flex flex-wrap gap-2">
              {MESSAGES[card.occasion].map((m) => (
                <button type="button" key={m} className={`chip ${message === m ? "chip-on" : ""}`} onClick={() => setMessage(m)}>{m}</button>
              ))}
            </div>
            <textarea id="msg" className="field min-h-24" maxLength={90} placeholder={card.defaultMessage} value={message} onChange={(e) => setMessage(e.target.value)} />
            <p className="mt-1 text-right text-xs text-muted">{message.length}/90</p>
          </div>

          {card.face && (
            <div>
              <span className="mb-1.5 block text-sm font-bold">Face photo</span>
              <input ref={fileRef} type="file" accept="image/*" className="sr-only" onChange={pickPhoto} aria-label="Choose a face photo" />
              {face ? (
                <div className="flex flex-wrap gap-3">
                  <button type="button" className="btn-ghost" onClick={() => setCropOpen(true)}>Adjust photo</button>
                  <button type="button" className="btn-ghost" onClick={() => fileRef.current?.click()}>Change</button>
                  <button type="button" className="btn text-muted hover:text-ink" onClick={() => setFace(null)}>Remove</button>
                </div>
              ) : (
                <button type="button" className="btn-ghost w-full" onClick={() => fileRef.current?.click()}>Add a face</button>
              )}
              <p className="mt-2 text-sm text-muted">Your photo stays on your device. Only use photos you have permission to use.</p>
            </div>
          )}

          {/* Price box: sticky bar on phones, panel on desktop */}
          <div className="fixed inset-x-0 bottom-0 z-30 border-t border-black/10 bg-surface/95 p-4 backdrop-blur md:static md:rounded-2xl md:border-0 md:ring-1 md:ring-black/10">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3">
              <div className="mr-auto flex items-center gap-3">
                <b className="font-display text-3xl">{price}</b>
                <CurrencySwitch />
              </div>
              <button className="btn-primary grow sm:grow-0" disabled={!filled}>
                {filled ? `Pay ${price} and get your card` : "Add a name to personalize"}
              </button>
              <p className="w-full text-xs text-muted">Image + 9:16 video + share link. No watermark.{testMode ? " Test mode: no money is taken." : ""}</p>
            </div>
          </div>
        </form>
      </div>

      <Sheet open={cropOpen} onClose={() => setCropOpen(false)} title="Place your face">
        {face && <FaceCropper face={face} crop={crop} onChange={setCrop} />}
        <button className="btn-primary mt-4 w-full" onClick={() => setCropOpen(false)}>Use this</button>
      </Sheet>

      <CheckoutSheet
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        cardName={card.name}
        price={price}
        testMode={testMode}
        onPay={async (contact, fail) => {
          const { order, checkout } = await api.createOrder({
            cardId, currency, contact,
            personalization: { to: to.trim(), from: from.trim(), message: message.trim(), music: "off", hasFace: !!face },
          });
          const payload = await openCheckout(checkout, { simulateFailure: fail });
          await api.verifyOrder(order.id, payload);
          if (face) prefs.setFace(order.id, JSON.stringify({ src: toDataUrl(face), ...crop }));
          router.push(`/order/${order.id}`);
        }}
      />
      <p className="mt-6 text-sm text-muted">Just want to send it plain? <Link href={`/cards/${cardId}`} className="underline">It&apos;s free</Link>.</p>
    </section>
  );
}

function CheckoutSheet({ open, onClose, cardName, price, testMode, onPay }: {
  open: boolean; onClose: () => void; cardName: string; price: string; testMode: boolean;
  onPay: (contact: string, simulateFailure: boolean) => Promise<void>;
}) {
  const [contact, setContact] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { if (open) setContact((c) => c || prefs.email() || ""); }, [open]);

  async function pay(fail = false) {
    const v = contact.trim();
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || /^\+?[0-9 ]{10,15}$/.test(v);
    if (!ok) { setError("Enter an email or a WhatsApp number with country code."); return; }
    setBusy(true); setError(null);
    try {
      await onPay(v, fail);
    } catch (e) {
      setError(e instanceof ApiError && e.status === 402
        ? "Payment didn't go through. Nothing was charged. Your card is saved, try again."
        : (e as Error).message);
      setBusy(false);
    }
  }

  return (
    <Sheet open={open} onClose={onClose} title="Checkout">
      <div className="flex justify-between border-b border-black/10 pb-3"><span>{cardName}, personalized</span><b>{price}</b></div>
      {testMode && <p className="mt-4 rounded-xl bg-pine/10 p-3 text-sm text-pine">Test mode. This is a pretend checkout for beta testing: no payment is taken.</p>}
      <label htmlFor="contact" className="mb-1.5 mt-4 block text-sm font-bold">Send my card link to</label>
      <input id="contact" className="field" placeholder="Email or WhatsApp number" value={contact} onChange={(e) => setContact(e.target.value)} autoComplete="email" />
      {error && <p className="mt-2 text-sm text-[#e11d48] font-semibold" role="alert">{error}</p>}
      <button className="btn-primary mt-5 w-full" disabled={busy} onClick={() => pay()}>{busy ? "Processing…" : `Pay ${price}`}</button>
      {testMode && <button className="mt-3 w-full text-sm text-muted underline" disabled={busy} onClick={() => pay(true)}>Simulate a failed payment</button>}
      <p className="mt-3 text-xs text-muted">UPI, cards and netbanking. Your edits are kept if payment fails.</p>
    </Sheet>
  );
}
