"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CARDS, getCard, NEW_SEND_FLOW, playUrl } from "@/lib/catalog";
import CardFrame from "./CardFrame";
import CardTile from "./CardTile";
import { Price } from "./Currency";
import SendSheet from "./SendSheet";
import ShareSheet from "./ShareSheet";

export default function CardDetail({ id }: { id: string }) {
  const card = getCard(id)!;
  const [open, setOpen] = useState(false);
  const [sendOpen, setSendOpen] = useState(false);
  const newFlow = NEW_SEND_FLOW.has(id);
  // The card's own "Send this card" button lands here with ?send=1.
  useEffect(() => { if (newFlow && new URLSearchParams(location.search).has("send")) setSendOpen(true); }, [newFlow]);
  const [key, setKey] = useState(0);
  const more = CARDS.filter((c) => c.id !== id && c.occasion === card.occasion).slice(0, 4);
  return (
    <section className="wrap py-8">
      <Link href="/cards" className="text-sm text-muted hover:text-d">← All cards</Link>
      <div className="mt-4 grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-center">
        <div className="mx-auto w-full max-w-[380px]">
          <CardFrame key={key} src={playUrl(card.id, "mute")} title={`${card.name}, interactive card`} />
          <p className="mt-3 text-center text-sm text-muted">
            {card.reveal}. Tap ♫ for music.{" "}
            <button className="font-bold underline" onClick={() => setKey((k) => k + 1)}>Replay</button>
          </p>
        </div>
        <div>
          <p className="kicker">{card.occasion === "newyear" ? "New Year 2027" : "Christmas 2026"}</p>
          <h1 className="text-5xl sm:text-6xl">{card.name}</h1>
          <p className="mt-3 text-lg text-muted">“{card.message}”</p>
          <div className="mt-8 grid max-w-sm gap-3">
            <button className="btn-wa" onClick={() => (newFlow ? setSendOpen(true) : setOpen(true))}>Send free</button>
            <Link href={`/make/${card.id}`} className="btn-primary">
              Add their name · <Price />
            </Link>
            {card.photo && <Link href={`/make/${card.id}?photo=1`} className="btn-ghost">Add a photo too · <Price tier="photo" /></Link>}
          </div>
          {newFlow && <button className="mt-3 text-sm font-bold underline" onClick={() => setOpen(true)}>Download the image instead</button>}
          <p className="mt-3 text-sm text-muted">{newFlow ? "Free: your name goes on it as “From …”. " : ""}Free cards say “for you”. Personalised cards show their name, your message{card.photo ? " and your photo" : ""}.</p>
        </div>
      </div>
      {more.length > 0 && (
        <>
          <h2 className="mb-4 mt-16 text-2xl">More {card.occasion === "newyear" ? "New Year" : "Christmas"} cards</h2>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{more.map((c) => <CardTile key={c.id} id={c.id} />)}</div>
        </>
      )}
      <ShareSheet open={open} onClose={() => setOpen(false)} cardId={card.id} />
      {newFlow && <SendSheet open={sendOpen} onClose={() => setSendOpen(false)} cardId={card.id} />}
    </section>
  );
}
