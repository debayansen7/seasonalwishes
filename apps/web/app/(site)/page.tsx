import Link from "next/link";
import { FreeVsPaid, HeroCard, SeasonStrip, StarringYou } from "@/components/home";
import { Price } from "@/components/Currency";
import { STYLES } from "@/lib/cards/types";
import { FAQ } from "./faq/data";

const steps = [
  ["Pick a card", "Christmas or New Year. Every card is animated and free."],
  ["Make it theirs", "Add their name, your message and a face photo. Optional."],
  ["Send it", "WhatsApp, Instagram Story, or a 9:16 video for Status and Reels."],
];

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-b from-night via-night to-night-3/60">
        <div className="wrap grid items-center gap-10 py-10 sm:py-16 md:grid-cols-[minmax(0,1.1fr)_minmax(0,.9fr)]">
          <div>
            <h1 className="text-[40px] sm:text-5xl lg:text-[56px]">Send a Christmas card that moves. Free.</h1>
            <p className="mt-5 max-w-[34em] text-lg text-frost">
              Animated cards with falling snow and fireworks, ready for WhatsApp and Instagram in under a minute.
              Want their name on it, or your face in the bauble? That&apos;s <Price className="font-bold text-snow" />.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/cards" className="btn-primary">Send a free card</Link>
              <Link href="/make/red-bauble" className="btn-ghost">Put your face on a card</Link>
            </div>
          </div>
          <HeroCard />
        </div>
      </section>

      <section className="wrap py-14"><SeasonStrip /></section>

      <section className="wrap py-14">
        <h2 className="mb-8 text-3xl sm:text-4xl">Three steps, under a minute</h2>
        <ol className="grid gap-4 sm:grid-cols-3">
          {steps.map(([t, d], i) => (
            <li key={t} className="panel p-6">
              <span className="mb-3 grid size-10 place-items-center rounded-full bg-gold font-bold text-night">{i + 1}</span>
              <b className="block font-display text-xl">{t}</b>
              <p className="mt-1 text-frost">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-night-2 py-14">
        <div className="wrap grid items-center gap-10 md:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)]">
          <div>
            <h2 className="text-3xl sm:text-4xl">Free, or made just for them</h2>
            <p className="mt-4 text-lg text-frost">Every card is free to send. Personalizing adds their name, your message and a face photo, and removes the watermark.</p>
            <ul className="mt-5 grid gap-2 text-frost">
              <li>✓ Image for Instagram posts (1080 × 1350)</li>
              <li>✓ 9:16 video for Reels, Stories and WhatsApp Status</li>
              <li>✓ A link that opens like an envelope</li>
            </ul>
            <Link href="/make" className="btn-primary mt-7">Personalize for <Price /></Link>
          </div>
          <FreeVsPaid />
        </div>
      </section>

      <section className="wrap py-14">
        <h2 className="mb-8 text-3xl sm:text-4xl">Pick a style</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {STYLES.map((s) => (
            <Link key={s.id} href={`/cards?style=${s.id}`} className="panel block p-5 transition-colors hover:bg-night-3">
              <b className="block font-display text-lg">{s.name}</b>
              <span className="text-sm text-frost">{s.blurb}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-berry py-14">
        <div className="wrap grid items-center gap-10 md:grid-cols-2">
          <div>
            <h2 className="text-3xl sm:text-4xl">Starring you</h2>
            <p className="mt-4 text-lg text-white/85">Add a selfie and you&apos;re the snowman, the bauble, the star of the card. Your photo stays on your phone.</p>
            <Link href="/make/snowman-night" className="btn mt-7 bg-white text-berry hover:bg-snow">Try with your photo</Link>
          </div>
          <StarringYou />
        </div>
      </section>

      <section className="wrap max-w-3xl py-14">
        <h2 className="mb-6 text-3xl sm:text-4xl">Questions</h2>
        {FAQ.slice(0, 5).map(([q, a]) => (
          <details key={q} className="border-b border-white/10 py-4">
            <summary className="cursor-pointer text-lg font-bold">{q}</summary>
            <p className="mt-2 text-frost">{a}</p>
          </details>
        ))}
        <Link href="/faq" className="mt-6 inline-block font-bold text-gold hover:underline">All questions →</Link>
      </section>
    </>
  );
}
