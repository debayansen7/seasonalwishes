"use client";
import Link from "next/link";
import { SETTINGS } from "@/lib/settings";
import { getCard, listedCards, thumbUrl } from "@/lib/catalog";

import { FAQ } from "@/app/(site)/faq/data";
import { SEASONS, SEASON_ORDER, type SeasonId } from "@/lib/seasons";
import { Price } from "./Currency";
import Fx from "./Fx";
import NewYearHome from "./NewYearHome";
import type { HomeLayout } from "@/lib/homeLayout";
import { Scene, SeasonSwitch, useSeason } from "./Season";

/** Simple drawn avatars for the "every generation" section. */
function Face({ kind, color, size = 86 }: { kind: "dadi" | "mom" | "kid"; color: string; size?: number }) {
  return (
    <div className="relative shrink-0 overflow-hidden rounded-full" style={{ width: size, height: size, background: color }} aria-hidden>
      <div className="absolute left-1/2 top-[22%] size-[44%] -translate-x-1/2 rounded-full bg-[#c98b5e]" />
      <div className="absolute left-1/2 top-[70%] h-[60%] w-[70%] -translate-x-1/2 rounded-full bg-white/25" />
      {kind === "dadi" && <><div className="absolute left-1/2 top-[12%] h-[26%] w-1/2 -translate-x-1/2 rounded-[50%_50%_30%_30%] bg-[#d9d9d9]" /><div className="absolute left-1/2 top-[2%] size-[20%] -translate-x-1/2 rounded-full bg-[#d9d9d9]" /></>}
      {kind === "mom" && <div className="absolute left-1/2 top-[14%] h-[22%] w-[54%] -translate-x-1/2 rounded-t-full bg-[#2a1a12]" />}
      {kind === "kid" && <><div className="absolute left-1/2 top-[16%] h-[15%] w-1/2 -translate-x-1/2 rounded-t-full bg-[#ff3d7f]" /><div className="absolute left-[30%] top-[38%] h-[9%] w-[40%] rounded bg-[#1a1a1a]" /></>}
    </div>
  );
}

function Globe({ season }: { season: SeasonId }) {
  const s = SEASONS[season];
  return (
    <div className="relative grid place-items-center py-5">
      <div aria-hidden className="spin-slow absolute size-[360px] rounded-full opacity-70 md:size-[640px]"
        style={{ background: "repeating-conic-gradient(var(--a) 0 9deg, color-mix(in srgb, var(--a), #fff 55%) 9deg 18deg)", mask: "radial-gradient(circle, #000 58%, transparent 70%)", WebkitMask: "radial-gradient(circle, #000 58%, transparent 70%)" }} />
      <div aria-hidden className="spin-rev absolute size-[340px] rounded-full border-[3px] border-dashed border-s opacity-50 md:size-[560px]" />
      <Sticker className="left-2 top-2.5 -rotate-6 bg-white text-d md:left-0 md:top-10"><span className="block text-xl md:text-[28px]">₹0</span><small>to send, always</small></Sticker>
      <Sticker className="right-2 top-11 rotate-[5deg] bg-t text-white md:right-0 md:top-[90px]">Tap to open<small>then tap for sparkles</small></Sticker>
      {SETTINGS.paidOpen && <Sticker className="bottom-11 left-2 rotate-[4deg] bg-s text-white md:bottom-[70px] md:left-2.5">Add a photo<small>for <Price tier="photo" /></small></Sticker>}
      <Link href="/cards" className="relative z-[2] block w-[270px] md:w-[440px]" aria-label={`${s.name} snow globe. Browse cards`}>
        <div className="gloss relative aspect-square overflow-hidden rounded-full border-[6px] border-white/85 shadow-[inset_0_0_60px_rgba(255,255,255,.5),0_30px_60px_color-mix(in_srgb,var(--p),transparent_70%)]">
          <Scene season={season} className="saturate-[1.15]" />
          <Fx kind={s.fx} color={s.fxColor} count={s.fxCount} />
        </div>
        <div className="relative z-[1] mx-auto -mt-[22px] grid h-[66px] w-[200px] place-items-center md:-mt-[34px] md:h-[96px] md:w-[320px]"
          style={{ background: "linear-gradient(90deg, var(--p), var(--s))", clipPath: "polygon(9% 0, 91% 0, 100% 100%, 0 100%)" }}>
          <div className="absolute inset-x-0 top-0 h-3.5" style={{ background: "repeating-linear-gradient(90deg, var(--a) 0 16px, #fff 16px 20px)" }} />
          <span className="mt-3 font-display text-base font-extrabold text-white md:text-[22px]">for Priya</span>
        </div>
      </Link>
    </div>
  );
}

function Sticker({ className, children }: { className: string; children: React.ReactNode }) {
  return <div className={`absolute z-[4] rounded-2xl px-3 py-2 text-[13px] leading-tight font-extrabold shadow-[0_10px_24px_rgba(0,0,0,.12)] md:px-4 md:py-2.5 md:text-base [&_small]:block [&_small]:text-[11px] [&_small]:font-semibold [&_small]:opacity-75 md:[&_small]:text-xs ${className}`}>{children}</div>;
}

function SectionHead({ k, title, hl, p }: { k: string; title: string; hl?: string; p?: string }) {
  return (
    <div className="mx-auto mb-9 max-w-[780px] text-center md:mb-14">
      <div className="kicker">{k}</div>
      <h2 className="mt-2.5 text-[42px] md:text-[64px]">{title}{hl && <><br /><span className="text-p">{hl}</span></>}</h2>
      {p && <p className="mt-4 text-[17px] opacity-80 md:text-xl">{p}</p>}
    </div>
  );
}

export default function Home({ layout }: { layout?: HomeLayout }) {
  const { season, current, setSeason } = useSeason();
  const s = SEASONS[season];
  const ribbon = SEASON_ORDER.flatMap((k) => SEASONS[k].festivals.slice(0, 4));
  if (season === "newyear") return <NewYearHome layout={layout} />;

  return (
    <>
      <section className="wrap grid items-center gap-3 pb-10 pt-2.5 md:grid-cols-2 md:gap-8 md:pb-[70px] md:pt-8">
        <div>
          <span className="inline-block -rotate-2 rounded-full bg-a px-4 py-1.5 text-base font-extrabold text-d">{s.eyebrow}</span>
          <h1 className="my-5 text-[56px] leading-[.92] md:text-[80px] lg:text-[96px]">{s.h1[0]} <span className="hl">{s.h1[1]}</span></h1>
          <p className="max-w-[520px] text-lg leading-normal opacity-85 md:text-[21px]">
            Animated greeting cards for every festival and everyone you love, from Dadi to your bestie. Free on WhatsApp.{SETTINGS.paidOpen && <> Add their name for <Price className="font-extrabold" />.</>}
          </p>
          <div className="my-7 flex flex-wrap gap-4 [&>*]:w-full sm:[&>*]:w-auto">
            <Link href="/cards" className="btn-wa">Send free on WhatsApp</Link>
            {SETTINGS.paidOpen && <Link href="/make" className="btn-ghost">Add their name · <Price /></Link>}
          </div>
          <div className="flex items-center gap-3.5 text-base font-bold">
            <div className="flex [&>*]:-ml-3 [&>*]:border-[3px] [&>*]:border-bg">
              <Face kind="dadi" color="#ffd23f" size={48} /><Face kind="mom" color="#10b39c" size={48} /><Face kind="kid" color="#ff3d7f" size={48} />
            </div>
            <span>Made for Dadi, for Mom,<br />and for the group chat.</span>
          </div>
        </div>
        <div className="overflow-hidden md:overflow-visible"><Globe season={season} /></div>
      </section>
      <SeasonSwitch className="mx-auto mb-3 w-max max-w-full md:hidden" />

      <div className="overflow-hidden bg-d py-3 font-display text-lg font-bold whitespace-nowrap text-white md:py-4 md:text-2xl" aria-hidden>
        <div className="marquee inline-block">
          {[...ribbon, ...ribbon].map((f, i) => <span key={i}><span className="mx-[18px]">{f}</span><b className="text-a">✦</b></span>)}
        </div>
      </div>

      <section className="py-[70px] md:py-[100px]">
        <div className="wrap">
          <SectionHead k="Har mausam, har tyohaar" title="Four seasons." hl="Every festival." p="The site changes colour with the season on its own, so there's always a card ready for what's coming next. Tap a season to try it." />
          <div className="grid grid-cols-2 gap-3.5 md:grid-cols-4 md:gap-5">
            {SEASON_ORDER.map((k) => {
              const x = SEASONS[k];
              return (
                <button key={k} type="button" onClick={() => setSeason(k)} aria-pressed={season === k}
                  className={`relative rounded-3xl p-3 pb-4 text-left text-white transition-transform hover:-translate-y-2 hover:-rotate-1 md:rounded-[32px] md:p-5 md:pb-6 ${season === k ? "shadow-[0_0_0_5px_var(--bg),0_0_0_9px_var(--d)]" : ""}`}
                  style={{ background: x.colors.p === "#ff6a00" ? x.colors.p : k === "autumn" ? x.colors.s : x.colors.p }}>
                  {current === k && <span className="absolute right-2 top-2 z-[4] rotate-6 rounded-full bg-a px-2.5 py-1 text-[11px] font-extrabold text-d md:right-3.5 md:top-3.5 md:text-sm">Abhi chal raha</span>}
                  <div className="gloss relative aspect-square overflow-hidden rounded-full border-[5px] border-white/85"><Scene season={k} /></div>
                  <h3 className="mt-2.5 text-2xl md:mt-4 md:text-[34px]">{x.name}</h3>
                  <div className="font-hi text-sm opacity-90 md:text-lg">{x.hi}</div>
                  <div className="text-[15px] font-semibold opacity-85">{x.months}</div>
                  <div className="mt-3 flex flex-wrap gap-1.5">{x.festivals.map((f) => <span key={f} className="rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-bold md:px-2.5 md:text-[13px]">{f}</span>)}</div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="scallop my-8 bg-p py-[70px] text-white md:py-[100px]">
        <div className="wrap">
          <div className="mx-auto mb-9 max-w-[780px] text-center md:mb-14">
            <div className="kicker text-a">New Year 2027</div>
            <h2 className="mt-2.5 text-[42px] md:text-[64px]">Is season ke <span className="text-a">cards.</span></h2>
            <p className="mt-4 text-[17px] opacity-85 md:text-xl">Shake it, wipe it, pull the cord, pop the balloons. Every card opens its own way.</p>
          </div>
          <div className="-mx-1 flex gap-4 overflow-x-auto px-1 pb-8 pt-2 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible">
            {listedCards().slice(0, 3).map((x) => x.id).map((id, i) => {
              const c = getCard(id)!;
              return (
                <Link key={id} href={`/cards/${id}`} className={`block min-w-[72%] rounded-[30px] bg-white p-3.5 pb-5 text-d shadow-[0_14px_0_rgba(0,0,0,.12)] transition-transform hover:-translate-y-2 md:min-w-0 ${["md:-rotate-[1.5deg]", "md:translate-y-6 md:rotate-1", "md:rotate-[1.5deg]"][i]}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={thumbUrl(id)} alt={`${c.name} card`} loading="lazy" className="aspect-[4/5] w-full rounded-[20px] object-cover object-top" />
                  <h4 className="mt-3.5 text-2xl">{c.name}</h4>
                  <div className="mt-2 flex items-center justify-between gap-2"><p className="font-semibold opacity-70">{c.reveal}</p>
                    <b className="shrink-0 rounded-full bg-bg2 px-3.5 py-1.5 text-sm">Free</b></div>
                </Link>
              );
            })}
          </div>
          <p className="mt-6 text-center"><Link href="/cards" className="btn-gold">See all free cards</Link></p>
        </div>
      </section>

      <section className="py-[70px] md:py-[100px]">
        <div className="wrap">
          <SectionHead k="Made for every generation" title="Easy for Nani." hl="Cool for Gen Z." />
          <div className="grid gap-6 md:grid-cols-3">
            {([
              ["dadi", "#ffd23f", "For Dadi & Nana", "Big, clear text. One tap and it plays. No app, no sign-up, nothing to install.", ["Opens in any phone browser", "Comes straight on WhatsApp"]],
              ["mom", "#10b39c", "For Mom & Dad", "Their name written in, your message at the end. Feels like a card you'd post, not a forward.", ["Name and message", "Hindi, English or Hinglish"]],
              ["kid", "#ff3d7f", "For the group chat", "Put your photo in the card and send the link to the group.", ["Your photo on the card", "Opens its own way, every time"]],
            ] as const).map(([k, c, h, p, li]) => (
              <div key={h} className="relative overflow-hidden rounded-[32px] bg-white p-7 md:p-9">
                <div aria-hidden className="absolute -bottom-10 -right-10 size-[150px] rounded-full opacity-[.18]" style={{ background: c }} />
                <Face kind={k} color={c} />
                <h3 className="mt-5 text-[32px] leading-[1.05]">{h}</h3>
                <p className="mt-2.5 leading-normal opacity-85">{p}</p>
                <ul className="mt-4">{li.map((x) => <li key={x} className="flex items-center gap-2.5 py-1 font-bold"><i className="size-2.5 rounded-full" style={{ background: c }} />{x}</li>)}</ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-[70px] md:pb-[100px]">
        <div className="wrap">
          <SectionHead k="Bas teen steps" title="Pick. Personalise." hl="Send." />
          <ol className="grid gap-6 md:grid-cols-3">
            {[["Pick a card", "Tap any card to watch it open and play."], ["Make it theirs", "Their name, your words, even your photo. Optional."], ["Send it", "A link on WhatsApp, or the image for your Status."]].map(([h, p], i) => (
              <li key={h} className="rounded-[30px] border-[3px] border-dashed bg-white p-8 text-center" style={{ borderColor: "color-mix(in srgb, var(--p), transparent 50%)" }}>
                <div className="mx-auto mb-4 grid size-[76px] place-items-center rounded-full font-display text-[34px] font-extrabold text-d" style={{ background: "radial-gradient(circle, var(--a) 50%, var(--p) 51% 64%, var(--s) 65%)" }}>{i + 1}</div>
                <h3 className="text-[28px]">{h}</h3>
                <p className="mt-1.5 leading-snug opacity-80">{p}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="pb-[70px] md:pb-[100px]">
        <div className="wrap">
          <SectionHead k="Pricing" title="Free ya" hl="personal?" />
          <div className="grid gap-6 md:grid-cols-2">
            {[false, true].map((paid) => (
              <div key={String(paid)} className={`grid grid-cols-[110px_minmax(0,1fr)] items-center gap-5 rounded-[34px] p-6 md:grid-cols-[170px_minmax(0,1fr)] md:gap-7 md:p-8 ${paid ? "bg-t text-white" : "bg-white"}`}>
                <div className="aspect-[4/5] -rotate-3 overflow-hidden rounded-[18px] shadow-[0_14px_30px_rgba(0,0,0,.18)]">
                  <Scene season={season} v={paid ? 2 : 1} title={s.tiles[0][0]} sub={paid ? "FOR PRIYA" : "FOR A FRIEND"} />
                </div>
                <div>
                  <h3 className="text-[30px]">{paid ? "Personalised" : "Free"}</h3>
                  <div className={`font-display text-[44px] leading-none font-extrabold md:text-[60px] ${paid ? "text-a" : "text-p"}`}>{paid ? <Price /> : "₹0"}{paid && <span className="ml-2 align-middle text-lg font-bold opacity-90">· <Price tier="photo" /> with photo</span>}</div>
                  <ul className="mt-2">{(paid ? ["Their name & your message", "Your photo on photo cards", "A private link, just for them"] : ["Interactive card", "WhatsApp & Instagram", "Says “for you”"]).map((x) => (
                    <li key={x} className="py-1 font-semibold"><span className={`mr-2 font-extrabold ${paid ? "text-a" : "text-p"}`}>✓</span>{x}</li>))}</ul>
                  {paid && !SETTINGS.paidOpen
                    ? <span className="btn-primary mt-4 min-h-11 cursor-default px-5 text-[15px] opacity-70" aria-disabled="true">Coming soon</span>
                    : <Link href={paid ? "/make" : "/cards"} className={`${paid ? "btn-primary" : "btn-wa"} mt-4 min-h-11 px-5 text-[15px]`}>{paid ? "Personalise" : "Send free"}</Link>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-[70px] md:pb-[100px]">
        <div className="wrap">
          <div className="grid items-center gap-10 rounded-[30px] px-6 py-8 text-white md:grid-cols-[1.1fr_1fr] md:rounded-[40px] md:p-14" style={{ background: "linear-gradient(120deg, var(--p), var(--s))" }}>
            <div>
              <h2 className="text-[42px] md:text-[64px]">Aapka chehra,<br /><span className="text-a">their festival.</span></h2>
              <p className="mb-6 mt-4 text-lg leading-normal opacity-95 md:text-xl">Add your photo and star in the card. It shows only on the private link you send.</p>
              {SETTINGS.paidOpen
                ? <Link href="/make/frosted-window?photo=1" className="btn-ghost">Try with your photo</Link>
                : <span className="btn-ghost cursor-default opacity-80" aria-disabled="true">Coming soon</span>}
            </div>
            <div className="flex items-center justify-center gap-4">
              <div className="aspect-[4/5] w-[44%] -rotate-3 overflow-hidden rounded-[22px] border-[6px] border-white"
                style={{ background: "radial-gradient(circle at 50% 40%, #c98b5e 22%, transparent 23%), radial-gradient(circle at 50% 110%, var(--t) 45%, transparent 46%), #ffe3a8" }} />
              <em className="text-[40px] font-extrabold not-italic" aria-hidden>→</em>
              <div className="aspect-[4/5] w-[44%] rotate-3 overflow-hidden rounded-[22px] border-[6px] border-white"><Scene season={season} v={1} title="Starring You" sub="WITH LOVE" /></div>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-10">
        <div className="wrap">
          <SectionHead k="Sawaal? Jawaab." title="Questions" />
          <div className="mx-auto max-w-[840px]">
            {FAQ.slice(0, 5).map(([q, a], i) => (
              <details key={q} open={i === 0} className="group mb-3 rounded-[22px] border-l-8 border-p bg-white px-7 py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-xl font-extrabold">{q}<span className="text-[26px] leading-none text-p group-open:rotate-45 transition-transform">+</span></summary>
                <p className="mt-2 leading-normal opacity-85">{a}</p>
              </details>
            ))}
            <p className="mt-5 text-center"><Link href="/faq" className="font-extrabold text-p hover:underline">All questions →</Link></p>
          </div>
        </div>
      </section>
    </>
  );
}
