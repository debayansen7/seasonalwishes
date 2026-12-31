"use client";
import Link from "next/link";
import { SETTINGS } from "@/lib/settings";
import { useState } from "react";
import { RESTING, getCard, listedCards, occasionName, playUrl } from "@/lib/catalog";
import CardFrame from "./CardFrame";
import CardTile from "./CardTile";
import { Price } from "./Currency";
import ShareSheet from "./ShareSheet";
import { Icon, waLink } from "./Social";
import { track } from "@/lib/track";

export default function CardDetail({ id }: { id: string }) {
  const card = getCard(id)!;
  const [open, setOpen] = useState(false);
  const [key, setKey] = useState(0);
  const more = listedCards().filter((c) => c.id !== id && (c.occasion === card.occasion || RESTING.includes(card.occasion))).slice(0, 4);
  return (
    <section className="wrap py-4 md:py-8">
      <Link href="/cards" className="btn-ghost min-h-11 px-5 text-base">← See all cards</Link>
      <div className="mt-3 grid gap-5 md:gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-center">
        {/* On phones the card swallows touches (it is the card's gesture), so keep it short enough that the
            page can still be scrolled beside it and the Send button shows without scrolling. */}
        <div className="mx-auto w-full max-w-[min(380px,calc(55svh*9/16))] md:max-w-[380px]">
          <CardFrame key={key} src={playUrl(card.id, "mute")} title={`${card.name}, interactive card`} />
          <p className="mt-3 text-center text-sm text-muted">
            {card.reveal}. Tap ♫ for music.{" "}
            <button className="font-bold underline" onClick={() => setKey((k) => k + 1)}>Replay</button>
          </p>
        </div>
        <div className="flex flex-col">
          <p className="kicker order-2 mt-8 md:order-none md:mt-0">{card.occasion === "newyear" ? "New Year 2027" : card.occasion === "christmas" ? "Christmas 2026" : occasionName(card.occasion)}</p>
          <h1 className="order-3 text-5xl sm:text-6xl md:order-none">{card.name}</h1>
          <p className="order-4 mt-3 text-lg text-muted md:order-none">“{card.message}”</p>
          <div className="order-1 grid w-full gap-3 md:order-none md:mt-8 md:max-w-sm">
            <button className="btn-wa" onClick={() => setOpen(true)}><Icon n="WhatsApp" className="h-6 w-6" />Send free on WhatsApp</button>
            {SETTINGS.paidOpen && <>
              <Link href={`/make/${card.id}`} className="btn-primary">
                Add their name · <Price paise={card.prices?.name} />
              </Link>
              {card.photo && <Link href={`/make/${card.id}?photo=1`} className="btn-ghost">Add a photo too · <Price tier="photo" paise={card.prices?.photo} /></Link>}
            </>}
            {SETTINGS.whatsapp && (
              <a href={waLink()} target="_blank" rel="noopener" className="btn-ghost"
                onClick={() => track("social_click", { network: "whatsapp", where: "card_connect" })}>
                <Icon n="WhatsApp" className="h-6 w-6 text-[#25D366]" />Connect with us
              </a>
            )}
          </div>
          {SETTINGS.paidOpen
            ? <p className="order-5 mt-3 text-sm text-muted md:order-none">Free cards say “for you”. Personalised cards show their name, your message{card.photo ? " and your photo" : ""}.</p>
            : <p className="order-5 mt-3 text-sm text-muted md:order-none">Cards with their name and your photo are coming soon.</p>}
        </div>
      </div>
      {more.length > 0 && (
        <>
          <h2 className="mb-4 mt-16 text-2xl">More {occasionName(more[0].occasion)} cards</h2>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{more.map((c) => <CardTile key={c.id} id={c.id} />)}</div>
        </>
      )}
      <ShareSheet open={open} onClose={() => setOpen(false)} cardId={card.id} />
    </section>
  );
}
