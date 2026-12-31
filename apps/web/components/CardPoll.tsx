"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, type PollResults } from "@/lib/api";
import { listedCards, playUrl, thumbUrl } from "@/lib/catalog";
import { deviceId, track } from "@/lib/track";
import { useToast } from "./Toast";

interface Mine { stars: Record<string, number>; fav: string | null }
const KEY = "sw_poll";
const loadMine = (): Mine => { try { return { stars: {}, fav: null, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") }; } catch { return { stars: {}, fav: null }; } };
const saveMine = (m: Mine) => { try { localStorage.setItem(KEY, JSON.stringify(m)); } catch { /* ignore */ } };

/** Rate each card 1-5 stars and pick one favourite. One vote per device per card; voting again changes it. */
export default function CardPoll() {
  const toast = useToast();
  const [mine, setMine] = useState<Mine>({ stars: {}, fav: null });
  const [results, setResults] = useState<PollResults | null>(null);

  useEffect(() => {
    setMine(loadMine());
    api.pollResults().then(setResults).catch(() => {});
  }, []);

  const cards = listedCards();
  const rated = cards.filter((c) => mine.stars[c.id]).length;
  const showResults = rated > 0 || !!mine.fav;

  async function rate(cardId: string, stars: number) {
    const next = { ...mine, stars: { ...mine.stars, [cardId]: stars } };
    setMine(next);
    saveMine(next);
    try {
      await api.rate(cardId, deviceId(), stars);
      track("card_rate", { card_id: cardId, method: String(stars) });
      api.pollResults().then(setResults).catch(() => {});
    } catch (e) { toast((e as Error).message); }
  }

  async function favourite(cardId: string) {
    const next = { ...mine, fav: cardId };
    setMine(next);
    saveMine(next);
    try {
      await api.favourite(cardId, deviceId());
      track("card_favourite", { card_id: cardId });
      toast("Saved as your favourite");
      api.pollResults().then(setResults).catch(() => {});
    } catch (e) { toast((e as Error).message); }
  }

  return (
    <>
      <p className="mt-4 font-bold text-p" aria-live="polite">
        {rated === cards.length ? `Thank you! You rated all ${cards.length}.` : `You've rated ${rated} of ${cards.length}.`}
        {results && showResults ? ` ${results.voters} ${results.voters === 1 ? "person has" : "people have"} voted so far.` : ""}
      </p>
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => {
          const r = results?.cards.find((x) => x.id === c.id);
          const my = mine.stars[c.id] ?? 0;
          const isFav = mine.fav === c.id;
          return (
            <article key={c.id} className="panel flex gap-4 p-4">
              <Link href={playUrl(c.id)} target="_blank" className="block w-24 shrink-0 overflow-hidden rounded-xl" aria-label={`Open ${c.name} in a new tab`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={thumbUrl(c.id)} alt="" width={540} height={960} loading="lazy" className="aspect-[9/16] w-full object-cover" />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <h2 className="text-xl leading-tight">{c.name}</h2>
                <p className="text-sm text-muted">{c.reveal}</p>
                <div className="mt-3 flex gap-0.5" role="radiogroup" aria-label={`Rate ${c.name}`}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} role="radio" aria-checked={my === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} onClick={() => rate(c.id, n)}
                      className={`grid size-10 place-items-center rounded-full text-[28px] leading-none transition-transform hover:scale-110 focus-visible:outline-3 focus-visible:outline-p ${n <= my ? "text-a" : "text-d/20"}`}>
                      ★
                    </button>
                  ))}
                </div>
                <button onClick={() => favourite(c.id)} aria-pressed={isFav}
                  className={`mt-2 self-start rounded-full px-3 py-1.5 text-sm font-bold ${isFav ? "bg-p text-white" : "bg-p/10 text-p hover:bg-p/20"}`}>
                  {isFav ? "♥ My favourite" : "♡ Make this my favourite"}
                </button>
                {showResults && r && (
                  <p className="mt-auto pt-2 text-sm text-muted">
                    {r.count ? `${r.avg.toFixed(1)} ★ from ${r.count} vote${r.count > 1 ? "s" : ""}` : "No votes yet"}
                    {r.favourites ? ` · ${r.favourites} favourite${r.favourites > 1 ? "s" : ""}` : ""}
                  </p>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
