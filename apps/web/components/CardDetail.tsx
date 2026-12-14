"use client";
import Link from "next/link";
import { useState } from "react";
import { CARDS, getCard } from "@/lib/cards/catalog";
import CardCanvas from "./CardCanvas";
import CardTile from "./CardTile";
import { Price } from "./Currency";
import ShareSheet from "./ShareSheet";

export default function CardDetail({ id }: { id: string }) {
  const card = getCard(id)!;
  const [open, setOpen] = useState(false);
  const [seal, setSeal] = useState(0);
  const more = CARDS.filter((c) => c.id !== id && (c.style === card.style || c.occasion === card.occasion)).slice(0, 4);
  return (
    <section className="wrap py-8">
      <Link href="/cards" className="text-sm text-muted hover:text-ink">← All cards</Link>
      <div className="mt-4 grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-center">
        <div className="mx-auto w-full max-w-[460px]">
          <div className="overflow-hidden rounded-3xl ring-4 ring-white shadow-[0_14px_0_rgba(0,0,0,.12)]">
            <CardCanvas card={card} sealed resealKey={seal} options={{ watermark: true }} label={`${card.name}. Tap to open, then tap for sparkles.`} />
          </div>
          <div className="mt-3 flex items-center justify-center gap-3 text-sm text-muted">
            Tap to open, then tap for sparkles
            <button className="underline" onClick={() => setSeal((s) => s + 1)}>Replay</button>
          </div>
        </div>
        <div>
          <h1 className="text-5xl sm:text-6xl">{card.name}</h1>
          <p className="mt-3 text-lg text-muted">{card.head}. {card.defaultMessage}.</p>
          <div className="mt-8 grid max-w-sm gap-3">
            <button className="btn-primary" onClick={() => setOpen(true)}>Send free</button>
            <Link href={`/make/${card.id}`} className="btn-ghost">Personalize · <Price /></Link>
          </div>
          <p className="mt-3 text-sm text-muted">Free cards have a small SeasonalWishes mark.</p>
        </div>
      </div>
      {more.length > 0 && (
        <>
          <h2 className="mb-4 mt-16 text-2xl">More like this</h2>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{more.map((c) => <CardTile key={c.id} id={c.id} />)}</div>
        </>
      )}
      <ShareSheet open={open} onClose={() => setOpen(false)} card={card} options={{}} />
    </section>
  );
}
