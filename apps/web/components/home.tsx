"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CARDS, getCard } from "@/lib/cards/catalog";
import type { FaceImage, Occasion } from "@/lib/cards/types";
import { sampleFace } from "@/lib/sampleFace";
import CardCanvas from "./CardCanvas";
import CardTile from "./CardTile";
import { Price } from "./Currency";

export function HeroCard() {
  return (
    <div className="mx-auto w-full max-w-[420px]">
      <div className="overflow-hidden rounded-3xl shadow-2xl shadow-black/50 ring-1 ring-white/10">
        <CardCanvas card={getCard("red-bauble")!} sealed options={{ to: "Priya", from: "Rahul" }} label="Sample card in an envelope. Tap to open, then tap for sparkles." />
      </div>
      <p className="mt-3 text-center text-sm text-frost">Tap to open, then tap for sparkles</p>
    </div>
  );
}

export function SeasonStrip() {
  const [occ, setOcc] = useState<Occasion>("christmas");
  const cards = CARDS.filter((c) => c.occasion === occ);
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-3xl sm:text-4xl">This season&apos;s cards</h2>
        <div className="flex gap-2" role="group" aria-label="Occasion">
          {(["christmas", "newyear"] as const).map((o) => (
            <button key={o} aria-pressed={occ === o} onClick={() => setOcc(o)} className={`chip ${occ === o ? "chip-on" : ""}`}>
              {o === "christmas" ? "Christmas" : "New Year"}
            </button>
          ))}
        </div>
      </div>
      <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.id} className="w-[64vw] max-w-[260px] shrink-0 snap-start sm:w-auto sm:max-w-none"><CardTile id={c.id} /></div>
        ))}
      </div>
      <p className="mt-2"><Link href="/cards" className="font-bold text-gold hover:underline">See all cards →</Link></p>
    </>
  );
}

function useSampleFace() {
  const [f, setF] = useState<FaceImage | null>(null);
  useEffect(() => setF(sampleFace()), []);
  return f;
}

export function FreeVsPaid() {
  const face = useSampleFace();
  const card = getCard("red-bauble")!;
  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-8">
      <figure>
        <div className="overflow-hidden rounded-2xl ring-1 ring-white/10"><CardCanvas card={card} options={{ watermark: true }} resolution={360} label="Free version with a small watermark" /></div>
        <figcaption className="mt-3"><b className="block text-lg">Free</b><span className="text-sm text-frost">Animated card, small SeasonalWishes mark</span></figcaption>
      </figure>
      <figure>
        <div className="overflow-hidden rounded-2xl ring-2 ring-gold"><CardCanvas card={card} options={{ to: "Priya", from: "Rahul", message: "Merry Christmas from all of us in Pune", face }} resolution={360} label="Personalized version with names and a face" /></div>
        <figcaption className="mt-3"><b className="block text-lg">Personalized · <Price className="text-gold" /></b><span className="text-sm text-frost">Their name, your message, a face, no mark</span></figcaption>
      </figure>
    </div>
  );
}

export function StarringYou() {
  const face = useSampleFace();
  return (
    <div className="grid grid-cols-[minmax(0,.7fr)_auto_minmax(0,1fr)] items-center gap-3 sm:gap-6">
      <div className="aspect-square overflow-hidden rounded-full ring-4 ring-white/20">
        {face && <FaceThumb face={face} />}
      </div>
      <span className="text-3xl text-gold" aria-hidden>→</span>
      <div className="overflow-hidden rounded-2xl ring-1 ring-white/10">
        <CardCanvas card={getCard("snowman-night")!} options={{ face, zoom: 1.1, to: "Aarav" }} resolution={360} label="The same face placed on a snowman card" />
      </div>
    </div>
  );
}

function FaceThumb({ face }: { face: FaceImage }) {
  return (
    <canvas width={200} height={200} className="size-full" aria-label="Sample selfie" role="img"
      ref={(el) => { if (el) el.getContext("2d")!.drawImage(face.image, 0, 0, 200, 200); }} />
  );
}
