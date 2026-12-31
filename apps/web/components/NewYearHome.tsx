"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { SETTINGS, freeNames, photoOffer, photoRupees } from "@/lib/settings";
import { CARDS, thumbUrl } from "@/lib/catalog";
import { Price } from "./Currency";
import Fireworks from "./Fireworks";
import NotifyButton from "./NotifyButton";
import { FAQ } from "@/app/(site)/faq/data";
import { DEFAULT_HOME, type HomeLayout, type SectionId } from "@/lib/homeLayout";

/** Midnight, 1 January 2027, India time. `?countdown=15` on the page fakes "15 seconds to go" for a preview. */
const MIDNIGHT = Date.parse("2027-01-01T00:00:00+05:30");
const GOLD = "bg-gradient-to-b from-[#fff1c1] via-[#f5c451] to-[#c8902a] bg-clip-text text-transparent";
const SILVER = "text-[#d9dbe3]";

function useMidnight() {
  const [target, setTarget] = useState(MIDNIGHT);
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const q = Number(new URLSearchParams(location.search).get("countdown"));
    if (q > 0 && q < 3600) setTarget(Date.now() + q * 1000);
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, []);
  return now === null ? null : Math.max(0, target - now);
}

function Countdown({ left }: { left: number | null }) {
  if (left === 0) return null;
  if (left !== null && left <= 10_000) {
    return (
      <div className="flex items-center gap-4" role="timer" aria-live="assertive">
        <span key={Math.ceil(left / 1000)} className={`ny-tick font-display text-[120px] leading-none font-extrabold md:text-[170px] ${GOLD}`}>{Math.ceil(left / 1000)}</span>
        <span className={`text-2xl font-bold ${SILVER}`}>seconds<br />to 2027</span>
      </div>
    );
  }
  const parts = left === null ? ["--", "--", "--", "--"] : [
    Math.floor(left / 864e5), Math.floor(left / 36e5) % 24, Math.floor(left / 6e4) % 60, Math.floor(left / 1e3) % 60,
  ].map((n) => String(n).padStart(2, "0"));
  return (
    <div>
      <p className={`mb-2.5 text-base font-bold tracking-wide uppercase ${SILVER}`}>Countdown to 2027</p>
      <div className="grid max-w-[440px] grid-cols-4 gap-2.5" role="timer" aria-label="Time left until 1 January 2027">
        {parts.map((v, i) => (
          <div key={i} className="rounded-2xl border border-[#f5c451]/45 bg-white/[.06] px-1 py-3 text-center">
            <div className={`font-display text-[38px] leading-none font-extrabold tabular-nums md:text-[48px] ${GOLD}`}>{v}</div>
            <div className={`mt-1.5 text-[13px] font-bold tracking-wide uppercase md:text-sm ${SILVER}`}>{["days", "hours", "mins", "secs"][i]}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function NewYearHero({ hero = DEFAULT_HOME.hero }: { hero?: HomeLayout["hero"] }) {
  const left = useMidnight();
  const level = left === 0 ? 2 : left !== null && left <= 60_000 ? 1 : 0;
  return (
    <section className="relative overflow-hidden">
      <Fireworks level={level} />
      <div className="wrap relative z-[1] grid items-center gap-8 pb-12 pt-8 md:grid-cols-[1.1fr_1fr] md:pb-20 md:pt-14">
        <div>
          <span className="inline-block rounded-full border border-[#f5c451]/60 px-4 py-1.5 text-base font-extrabold text-[#f5c451]">{left === 0 ? "It's 2027!" : "2027 is almost here"}</span>
          <h1 className="my-5 text-[58px] leading-[.95] text-white md:text-[88px]">
            <span className={GOLD}>{hero.title}</span>{(hero.sub || left === 0) && <><br /><span className={`${SILVER}`}>{left === 0 ? "2027!" : hero.sub}</span></>}
          </h1>
          <p className="max-w-[520px] text-lg leading-normal text-[#e6e7ee] md:text-[22px]">
            {hero.line}
          </p>
          <div className="my-7"><Countdown left={left} /></div>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link href="/cards?occasion=newyear" className="btn-wa min-h-16 w-full px-8 text-xl sm:w-auto">Send free on WhatsApp</Link>
            {SETTINGS.paidOpen && <Link href="/make" className="btn min-h-16 w-full border-2 border-[#d9dbe3]/70 px-7 text-lg text-white sm:w-auto">Add their name · <Price /></Link>}
          </div>
          <p className={`mt-3 text-base font-semibold ${SILVER}`}>No sign up. Takes 30 seconds.</p>
        </div>
        <Stack />
      </div>
    </section>
  );
}

/** Three New Year cards fanned out, the first one on top. */
function Stack() {
  const ny = CARDS.filter((c) => c.occasion === "newyear").slice(0, 3);
  if (!ny.length) return null;
  return (
    <div className="relative mx-auto hidden h-[460px] w-[340px] md:block" aria-hidden>
      {ny.slice().reverse().map((c, i, arr) => {
        const k = arr.length - 1 - i;
        return (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={c.id} src={thumbUrl(c.id)} alt="" className="absolute left-1/2 top-0 w-[250px] rounded-[26px] border-[5px] border-white/90 shadow-[0_24px_50px_rgba(0,0,0,.45)]"
            style={{ transform: `translateX(${-50 + (k - 1) * 34}%) rotate(${(k - 1) * 7}deg) translateY(${k === 0 ? 0 : 22}px)`, zIndex: 3 - k }} />
        );
      })}
    </div>
  );
}

/** Design 3: big, simple rows, one card each with its own send button. */
export function NewYearCards() {
  const ny = CARDS.filter((c) => c.occasion === "newyear");
  return (
    <section className="py-[60px] md:py-[90px]">
      <div className="wrap">
        <div className="mx-auto mb-8 max-w-[780px] text-center md:mb-12">
          <div className="kicker text-[#f5c451]">New Year 2027 cards</div>
          <h2 className="mt-2.5 text-[40px] text-white md:text-[60px]">Pick one. <span className={GOLD}>Send it.</span></h2>
          <p className="mt-3 text-lg text-[#d9dbe3] md:text-xl">Every card is free and opens its own way.</p>
        </div>
        <ul className="mx-auto grid max-w-[980px] gap-4 md:grid-cols-2 md:gap-5">
          {ny.slice(0, 6).map((c) => (
            <li key={c.id} className="grid grid-cols-[104px_minmax(0,1fr)] items-center gap-4 rounded-[26px] border border-white/10 bg-white/[.07] p-3.5 text-white md:grid-cols-[130px_minmax(0,1fr)] md:p-4">
              <Link href={`/cards/${c.id}`} aria-label={`Open ${c.name}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={thumbUrl(c.id)} alt={`${c.name} card`} loading="lazy" className="aspect-[9/16] w-full rounded-[16px] object-cover object-top" />
              </Link>
              <div className="min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-[24px] leading-tight md:text-[28px]">{c.name}</h3>
                  <b className="shrink-0 rounded-full bg-[#f5c451] px-3 py-1 text-sm text-[#14110a]">Free</b>
                </div>
                <p className="mt-1 text-[17px] font-semibold text-[#c9ccd6]">{c.reveal}</p>
                <Link href={`/cards/${c.id}`} className="btn-wa mt-3 min-h-14 w-full px-4 text-lg">Send free</Link>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-center"><Link href="/cards?occasion=newyear" className="btn-gold min-h-14 px-8 text-lg">See all {ny.length} New Year cards</Link></p>
      </div>
    </section>
  );
}

/** Design 3: "3 taps" steps, big numbers, short words. */
export function ThreeTaps() {
  return (
    <section className="pb-[60px] md:pb-[90px]">
      <div className="wrap">
        <div className="mx-auto mb-8 max-w-[780px] text-center md:mb-12">
          <div className="kicker text-[#f5c451]">Bas teen taps</div>
          <h2 className="mt-2.5 text-[40px] text-white md:text-[60px]">Send a New Year card <span className={GOLD}>in 3 taps.</span></h2>
        </div>
        <ol className="mx-auto grid max-w-[980px] gap-4 md:grid-cols-3 md:gap-6">
          {[["Tap a card", "Watch it open and play."], ["Tap Send free", "Pick WhatsApp."], ["Tap your contact", "Done. They open it on their phone."]].map(([h, p], i) => (
            <li key={h} className="flex items-center gap-4 rounded-[26px] border border-white/10 bg-white/[.07] p-5 text-white md:flex-col md:p-8 md:text-center">
              <div className="grid size-16 shrink-0 place-items-center rounded-full bg-gradient-to-b from-[#fff1c1] to-[#c8902a] font-display text-[34px] font-extrabold text-[#14110a] md:size-20 md:text-[40px]">{i + 1}</div>
              <div><h3 className="text-[26px] leading-tight">{h}</h3><p className="mt-1 text-lg text-[#c9ccd6]">{p}</p></div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** What comes after New Year, so the site doesn't look like it ends on 1 January. */
export function ComingNext() {
  const next = [["Lohri", "13 Jan"], ["Makar Sankranti", "14 Jan"], ["Pongal", "14 Jan"], ["Republic Day", "26 Jan"], ["Valentine's Day", "14 Feb"], ["Holi", "4 Mar"]];
  return (
    <section className="pb-[60px] md:pb-[90px]">
      <div className="wrap">
        <div className="rounded-[30px] border border-[#f5c451]/30 bg-white/[.05] px-6 py-9 text-white md:rounded-[40px] md:px-12 md:py-12">
          <div className="kicker text-[#f5c451]">Coming next</div>
          <h2 className="mt-2 text-[36px] md:text-[52px]">After New Year, <span className={GOLD}>more festivals.</span></h2>
          <div className="mt-6 flex flex-wrap gap-2.5">
            {next.map(([f, d]) => <span key={f} className="rounded-full bg-white/12 px-4 py-2 text-base font-bold md:text-lg">{f} <span className="opacity-70">· {d}</span></span>)}
          </div>
          <div className="ny-notify max-w-[620px]"><NotifyButton variant="panel" where="home_next" /></div>
        </div>
      </div>
    </section>
  );
}

/** Easy for Nani, fun for the group chat: one short strip instead of three big boxes. */
function ForEveryone() {
  return (
    <section className="pb-[60px] md:pb-[90px]">
      <div className="wrap grid gap-4 md:grid-cols-3">
        {[["Easy for Nani", "Big text. One tap and it plays. Nothing to install."], ["Warm for Mom and Dad", "Their name and your message on the card. Free this New Year."], ["Cool for the group chat", "Every card opens its own way. Shake it, tear it, light it."]].map(([h, p]) => (
          <div key={h} className="rounded-[26px] border border-white/10 bg-white/[.07] p-6 text-white">
            <h3 className={`text-[28px] leading-tight ${GOLD}`}>{h}</h3>
            <p className="mt-2 text-lg text-[#d9dbe3]">{p}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Head({ k, title, hl, p }: { k: string; title: string; hl: string; p?: string }) {
  return (
    <div className="mx-auto mb-8 max-w-[780px] text-center md:mb-12">
      <div className="kicker text-[#f5c451]">{k}</div>
      <h2 className="mt-2.5 text-[40px] text-white md:text-[60px]">{title} <span className={GOLD}>{hl}</span></h2>
      {p && <p className="mt-3 text-lg text-[#d9dbe3] md:text-xl">{p}</p>}
    </div>
  );
}

/** Free next to paid, so nobody thinks the paid extras are free. */
function Pricing() {
  const photoCard = CARDS.find((c) => c.occasion === "newyear" && c.photo)?.id;
  const plans = [
    { name: "Free", price: <>₹0</>, items: ["Any card, opens its own way", "Send on WhatsApp or copy the link", "No sign up"], cta: ["/cards?occasion=newyear", "Send free", "btn-wa"] },
    { name: "Their name", price: <Price />, items: freeNames() ? ["Their name on the card", "Your own message", "Free until 10 January"] : ["Their name on the card", "Your own message", "A private link just for them"], cta: ["/make", "Add their name", "btn-gold"] },
    { name: "With a photo", price: <Price tier="photo" />, items: ["Everything in Their name", "Your photo inside the card", "On photo cards only"], cta: [photoCard ? `/make/${photoCard}?photo=1` : "/make", "Add a photo", "btn-gold"] },
  ]; 
  return (
    <section className="pb-[60px] md:pb-[90px]">
      <div className="wrap">
        <Head k="Prices" title="Free, or" hl="make it personal." p={freeNames() ? `New Year offer: their name on any card is free until 10 January. Only photo cards cost ₹${photoRupees()}.` : "Sending is always free. Pay only if you want their name or your photo on it."} />
        <div className="mx-auto grid max-w-[1040px] gap-4 md:grid-cols-3 md:gap-5">
          {plans.map((pl, i) => (
            <div key={pl.name} className={`flex flex-col rounded-[26px] border p-6 text-white ${i === 0 ? "border-[#f5c451]/60 bg-white/[.09]" : "border-white/10 bg-white/[.06]"}`}>
              <h3 className="text-[26px] leading-tight">{pl.name}</h3>
              <div className={`mt-1 font-display text-[48px] leading-none font-extrabold ${GOLD}`}>{pl.price}</div>
              <ul className="mt-4 flex-1 space-y-1.5 text-lg text-[#d9dbe3]">{pl.items.map((x) => <li key={x}><span className="mr-2 font-extrabold text-[#f5c451]">✓</span>{x}</li>)}</ul>
              {i > 0 && !SETTINGS.paidOpen
                ? <span className="btn mt-5 min-h-14 cursor-default border-2 border-white/30 text-lg text-white/70" aria-disabled="true">Coming soon</span>
                : <Link href={pl.cta[0]} className={`${pl.cta[2]} mt-5 min-h-14 px-5 text-lg`}>{pl.cta[1]}</Link>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Photo cards whose picture here shows a sample photo in place (public/play/photo). Others use their normal thumbnail. */
const WITH_PHOTO = ["midnight-train", "last-light", "letter-from-home", "family-to-yours", "together-2027", "utsav-new-year"];

/** The New Year cards that take a photo, each with its price. */
function PhotoCards() {
  const cards = CARDS.filter((c) => c.occasion === "newyear" && c.photo);
  if (!cards.length || !SETTINGS.paidOpen) return null;
  return (
    <section className="py-[60px] md:py-[90px]">
      <div className="wrap">
        <Head k="Photo cards" title="Put your photo" hl="in the card." p={photoOffer() ? `New Year offer: ₹${photoRupees()} for one card until 10 January, normally ₹199. Their name and your message are included.` : "Their name, your message and your photo, on a private link."} />
        <ul className="mx-auto grid max-w-[980px] grid-cols-2 gap-3.5 md:grid-cols-3 md:gap-5">
          {cards.map((c) => (
            <li key={c.id} className="flex flex-col rounded-[24px] border border-white/10 bg-white/[.07] p-2.5 text-white md:p-3.5">
              <Link href={`/make/${c.id}?photo=1`} className="flex flex-1 flex-col" aria-label={`Add your photo to ${c.name}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={WITH_PHOTO.includes(c.id) ? `/play/photo/${c.id}.jpg` : thumbUrl(c.id)} alt={`${c.name} card with a photo`} loading="lazy" className="aspect-[3/4] w-full rounded-[16px] object-cover object-center" />
                <h3 className="mt-3 flex-1 px-1 text-[19px] leading-tight md:text-[24px]">{c.name}</h3>
                <span className="btn-gold mt-3 min-h-12 w-full px-2 text-base md:text-lg">Add photo · <Price tier="photo" paise={c.prices?.photo} /></span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-center text-base text-[#d9dbe3]">Your photo shows only on the private link you send.</p>
      </div>
    </section>
  );
}

function Questions() {
  return (
    <section className="pb-[60px] md:pb-[90px]">
      <div className="wrap">
        <Head k="Sawaal? Jawaab." title="Common" hl="questions." />
        <div className="mx-auto max-w-[840px]">
          {FAQ.slice(0, 5).map(([q, a], i) => (
            <details key={q} open={i === 0} className="group mb-3 rounded-[22px] border border-white/10 border-l-[6px] border-l-[#f5c451] bg-white/[.07] px-6 py-5 text-white">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-xl font-extrabold">{q}<span className="text-[26px] leading-none text-[#f5c451] transition-transform group-open:rotate-45">+</span></summary>
              <p className="mt-2 text-lg leading-normal text-[#d9dbe3]">{a}</p>
            </details>
          ))}
          <p className="mt-5 text-center"><Link href="/faq" className="text-lg font-extrabold text-[#f5c451] hover:underline">All questions →</Link></p>
        </div>
      </div>
    </section>
  );
}

const SECTIONS: Record<SectionId, (l: HomeLayout) => React.ReactNode> = {
  hero: (l) => <NewYearHero hero={l.hero} />,
  cards: () => <NewYearCards />,
  steps: () => <ThreeTaps />,
  pricing: () => <Pricing />,
  photo: () => <PhotoCards />,
  everyone: () => <ForEveryone />,
  faq: () => <Questions />,
  next: () => <ComingNext />,
};

/** The whole home page while the New Year skin is on: black at the top, easing to charcoal lower down. */
export default function NewYearHome({ layout = DEFAULT_HOME }: { layout?: HomeLayout }) {
  return (
    <div className="ny-home -mb-16 bg-[linear-gradient(180deg,#000_0%,#07070b_25%,#15151c_70%,#24242d_100%)] pb-4">
      {layout.sections.filter((x) => x.on && SECTIONS[x.id]).map((x) => <div key={x.id} data-section={x.id}>{SECTIONS[x.id](layout)}</div>)}
    </div>
  );
}
