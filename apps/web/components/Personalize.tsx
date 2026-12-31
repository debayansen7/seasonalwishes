"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { getCard, listedCards, playUrl, thumbUrl } from "@/lib/catalog";
import { CheckoutClosed, openCheckout } from "@/lib/payments";
import { shrinkPhoto } from "@/lib/photo";
import { prefs } from "@/lib/prefs";
import { freeNames, photoRupees, type Tier } from "@/lib/settings";
import { track } from "@/lib/track";
import CardFrame from "./CardFrame";
import { usePricing } from "./Currency";

const IDEAS: Record<string, string[]> = {
  christmas: ["Merry Christmas, lots of love!", "Wishing you the cosiest Christmas ever", "Christmas ki dher saari shubhkamnayein"],
  newyear: ["Here's to a brilliant 2027!", "Naya saal, nayi khushiyan", "New year, same old love"],
};

export default function Personalize({ initialId }: { initialId: string }) {
  const router = useRouter();
  const search = useSearchParams();
  const { labels: siteLabels, testMode, provider } = usePricing();
  const [cardId, setCardId] = useState(initialId);
  const card = getCard(cardId)!;
  // A card can have its own price (admin > Products).
  const rs = (p: number | null | undefined) => (p ? `₹${(p / 100).toLocaleString("en-IN")}` : null);
  const labels = { name: freeNames() ? "Free" : rs(card.prices?.name) ?? siteLabels.name, photo: rs(card.prices?.photo) ?? siteLabels.photo };
  const [tier, setTier] = useState<Tier>(search.get("photo") && card.photo ? "photo" : "name");
  const [to, setTo] = useState("");
  const [from, setFrom] = useState("");
  const [message, setMessage] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [updates, setUpdates] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [frameKey, setFrameKey] = useState(0);
  const frame = useRef<HTMLIFrameElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const effTier: Tier = card.photo ? tier : "name";
  // New Year offer: name cards cost nothing, so no checkout and the email is optional.
  const free = effTier === "name" && freeNames();
  useEffect(() => { setEmail(prefs.email() ?? ""); }, []);
  useEffect(() => { window.history.replaceState(null, "", `/make/${cardId}${effTier === "photo" ? "?photo=1" : ""}`); }, [cardId, effTier]);

  const send = useCallback((reveal: boolean) => {
    frame.current?.contentWindow?.postMessage(
      { sw: "preview", to: to.trim(), from: from.trim(), msg: message.trim(), photo: effTier === "photo" ? photo ?? "" : "", reveal },
      location.origin,
    );
  }, [to, from, message, photo, effTier]);

  // Push every edit into the real card.
  useEffect(() => { send(true); }, [send]);
  useEffect(() => {
    const onMsg = (e: MessageEvent) => { if (e.origin === location.origin && e.data?.sw === "ready" && e.source === frame.current?.contentWindow) send(frameKey === 0); };
    addEventListener("message", onMsg);
    return () => removeEventListener("message", onMsg);
  }, [send, frameKey]);

  async function pickPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    try { setPhoto(await shrinkPhoto(f)); setError(null); } catch (err) { setError((err as Error).message); }
  }

  const ready = !!(to.trim() || from.trim()) && (effTier === "name" || !!photo);

  async function pay(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!to.trim() && !from.trim()) return setError("Add their name (or yours) first.");
    if (effTier === "photo" && !photo) return setError("Add a photo, or switch to the name-only option.");
    const em = email.trim().toLowerCase();
    const okEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em);
    if (!(free && !em) && !okEmail) return setError(free ? "That email doesn't look right. Fix it, or leave it empty." : "Enter your email so we can send your receipt and card link.");
    if (em) prefs.setEmail(em);
    track(free ? "free_name_card" : "begin_checkout", { card_id: cardId, tier: effTier, value: free ? 0 : effTier === "photo" ? photoRupees() : 99, currency: "INR" });
    setBusy(free ? "Making your card…" : "Starting secure checkout…");
    try {
      const { order, checkout } = await api.createOrder({
        cardId, tier: effTier, email: em,
        personalization: { to: to.trim(), from: from.trim(), message: message.trim() },
        photo: effTier === "photo" ? photo ?? undefined : undefined,
      });
      // Optional: only people who ticked the box go on the updates list (with the date they agreed).
      if (updates && em) api.signup(em, true, cardId, "order").catch(() => {});
      if (!checkout) {
        prefs.addOrder(order.id);
        router.push(`/order/${order.id}?new=1`);
        return;
      }
      setBusy("Waiting for payment…");
      const payload = await openCheckout(checkout, { description: `${card.name} for ${to.trim() || "you"}`, email: em });
      setBusy("Confirming payment…");
      const paid = await api.verifyOrder(order.id, payload);
      prefs.addOrder(paid.id);
      track("purchase", { card_id: cardId, tier: effTier, value: paid.amount / 100, currency: "INR", transaction_id: paid.id });
      router.push(`/order/${paid.id}?new=1`);
    } catch (err) {
      if (err instanceof CheckoutClosed) setError(err.message);
      else if (err instanceof ApiError && err.status === 402) setError(`Payment didn't go through: ${err.message}. Nothing was charged. Try again.`);
      else setError((err as Error).message);
      setBusy(null);
    }
  }

  return (
    <section className="wrap py-6 sm:py-10">
      <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-start">
        <div className="md:sticky md:top-24">
          <div className="mx-auto w-full max-w-[280px] sm:max-w-[360px]">
            <CardFrame key={`${cardId}-${frameKey}`} ref={frame} src={playUrl(cardId, "mute")} title="Live preview of your card" />
          </div>
          <p className="mt-3 text-center text-sm text-muted">
            Live preview.{" "}
            <button type="button" className="font-bold underline" onClick={() => setFrameKey((k) => k + 1)}>See how they open it</button>
          </p>
        </div>

        <form className="grid min-w-0 gap-5" onSubmit={pay} noValidate>
          <h1 className="text-4xl sm:text-5xl">Personalise your card</h1>

          <fieldset className="min-w-0">
            <legend className="mb-2 text-sm font-bold">Card</legend>
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
              {[...(listedCards().some((c) => c.id === cardId) ? [] : [card]), ...listedCards()].map((c) => (
                <button type="button" key={c.id} onClick={() => { setCardId(c.id); setFrameKey(0); }} aria-pressed={c.id === cardId} aria-label={c.name} title={c.name}
                  className={`w-14 shrink-0 overflow-hidden rounded-lg ring-3 ${c.id === cardId ? "ring-p" : "ring-transparent"}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={thumbUrl(c.id)} alt="" className="aspect-[9/16] w-full object-cover" />
                </button>
              ))}
            </div>
            <p className="text-sm text-muted">{card.name} · {card.reveal}</p>
          </fieldset>

          <fieldset className="grid gap-2">
            <legend className="mb-2 text-sm font-bold">What to add</legend>
            {(["name", "photo"] as const).map((t) => {
              const off = t === "photo" && !card.photo;
              return (
                <label key={t} className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl bg-white p-4 ring-2 ${effTier === t ? "ring-p" : "ring-d/10"} ${off ? "cursor-not-allowed opacity-50" : ""}`}>
                  <span className="flex items-center gap-3">
                    <input type="radio" name="tier" className="size-5 accent-p" checked={effTier === t} disabled={off} onChange={() => setTier(t)} />
                    <span>
                      <b>{t === "name" ? "Name and message" : "Name, message and photo"}</b>
                      {off && <span className="block text-xs">This card has no photo spot. Photo cards: {listedCards().filter((c) => c.photo).map((c) => c.name).join(", ")}.</span>}
                    </span>
                  </span>
                  <b className="font-display text-xl">{labels[t]}</b>
                </label>
              );
            })}
          </fieldset>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="to" className="mb-1.5 block text-sm font-bold">Their name</label>
              <input id="to" className="field" maxLength={24} value={to} onChange={(e) => setTo(e.target.value)} placeholder="Priya" autoComplete="off" />
            </div>
            <div>
              <label htmlFor="from" className="mb-1.5 block text-sm font-bold">From</label>
              <input id="from" className="field" maxLength={24} value={from} onChange={(e) => setFrom(e.target.value)} placeholder="Rahul & family" autoComplete="off" />
            </div>
          </div>

          <div>
            <label htmlFor="msg" className="mb-1.5 block text-sm font-bold">Message <span className="font-normal text-muted">(optional)</span></label>
            <div className="mb-2 flex flex-wrap gap-2">
              {(IDEAS[card.occasion] ?? []).map((m) => <button type="button" key={m} className="chip" onClick={() => setMessage(m)}>{m}</button>)}
            </div>
            <textarea id="msg" className="field min-h-24" maxLength={140} value={message} onChange={(e) => setMessage(e.target.value)} placeholder={card.message} />
            <p className="mt-1 text-right text-xs text-muted">{message.length}/140</p>
          </div>

          {effTier === "photo" && (
            <div>
              <span className="mb-1.5 block text-sm font-bold">Photo</span>
              <input ref={fileRef} type="file" accept="image/*" className="sr-only" onChange={pickPhoto} />
              <div className="flex items-center gap-3">
                {photo && /* eslint-disable-next-line @next/next/no-img-element */ <img src={photo} alt="Your photo" className="size-16 rounded-xl object-cover" />}
                <button type="button" className="btn-ghost" onClick={() => fileRef.current?.click()}>{photo ? "Change photo" : "Add a photo"}</button>
                {photo && <button type="button" className="text-sm underline" onClick={() => setPhoto(null)}>Remove</button>}
              </div>
              <p className="mt-1.5 text-sm text-muted">Only use photos you have permission to use. Your photo is stored with your card so it shows for them, and you can ask us to delete it anytime.</p>
            </div>
          )}

          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-bold">Your email{free && <span className="font-normal text-muted"> (optional)</span>}</label>
            <input id="email" type="email" inputMode="email" autoComplete="email" className="field" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            <p className="mt-1 text-xs text-muted">{free ? "We'll email you the card link so you don't lose it. No spam." : "For your receipt and card link. No spam."}</p>
            <label className="mt-3 flex items-start gap-3 text-sm text-muted">
              <input type="checkbox" checked={updates} onChange={(e) => setUpdates(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-p" />
              <span>Email me new cards and offers later (optional). Unsubscribe anytime.</span>
            </label>
          </div>

          {!free && provider === "mock" && <p className="rounded-xl bg-p/10 p-3 text-sm font-semibold text-p">Test checkout on this computer: no money is taken. Live payments start once Razorpay keys are added.</p>}
          {!free && provider === "razorpay" && testMode && <p className="rounded-xl bg-p/10 p-3 text-sm font-semibold text-p">Razorpay test mode: use a test card or UPI success@razorpay. No money is taken.</p>}
          {error && <p className="text-sm font-semibold text-[#e11d48]" role="alert">{error}</p>}

          <div className="sticky bottom-3 z-10 rounded-2xl bg-white/95 p-3 shadow-[0_10px_30px_rgba(0,0,0,.15)] backdrop-blur md:static md:bg-transparent md:p-0 md:shadow-none">
            <button className="btn-primary w-full" disabled={!!busy || !ready}>
              {busy ?? (free ? "Get my free card link" : `Pay ${labels[effTier]} and get the link`)}
            </button>
            <p className="mt-2 text-center text-xs text-muted">{free ? "New Year offer: adding a name is free until 10 January." : <>UPI, cards and netbanking via Razorpay. <Link href="/refunds" className="underline">Refunds</Link></>}</p>
          </div>
          {!free && <p className="text-sm text-muted">Just want to send it plain? <Link href={`/cards/${cardId}`} className="font-bold underline">It&apos;s free.</Link></p>}
        </form>
      </div>
    </section>
  );
}
