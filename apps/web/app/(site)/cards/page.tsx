import type { Metadata } from "next";
import Link from "next/link";
import CardTile from "@/components/CardTile";
import { CARDS } from "@/lib/cards/catalog";
import { OCCASIONS, STYLES } from "@/lib/cards/types";

export const metadata: Metadata = { title: "Free cards", description: "Free animated Christmas and New Year cards. Send on WhatsApp or download for Instagram." };

type SP = Promise<{ occasion?: string; style?: string }>;

export default async function Cards({ searchParams }: { searchParams: SP }) {
  const { occasion, style } = await searchParams;
  const list = CARDS.filter((c) => (!occasion || c.occasion === occasion) && (!style || c.style === style));
  const href = (o?: string, s?: string) => {
    const q = new URLSearchParams();
    if (o) q.set("occasion", o);
    if (s) q.set("style", s);
    const str = q.toString();
    return str ? `/cards?${str}` : "/cards";
  };
  return (
    <section className="wrap py-10">
      <h1 className="text-5xl sm:text-6xl">Free cards</h1>
      <p className="mt-2 text-muted">Tap a card to play it. Send free on WhatsApp, Instagram or download.</p>

      <div className="sticky top-16 z-30 -mx-4 mt-6 bg-paper/95 px-4 py-3 backdrop-blur sm:mx-0 sm:px-0">
        <div className="flex gap-2 overflow-x-auto pb-1">
          <Link href={href(undefined, style)} className={`chip shrink-0 ${!occasion ? "chip-on" : ""}`}>All</Link>
          {OCCASIONS.map((o) => (
            <Link key={o.id} href={href(o.id, style)} className={`chip shrink-0 ${occasion === o.id ? "chip-on" : ""}`}>{o.name}</Link>
          ))}
          <span className="mx-1 w-px shrink-0 bg-black/15" aria-hidden />
          {STYLES.map((s) => (
            <Link key={s.id} href={href(occasion, style === s.id ? undefined : s.id)} className={`chip shrink-0 ${style === s.id ? "chip-on" : ""}`}>{s.name}</Link>
          ))}
        </div>
      </div>

      {list.length ? (
        <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-3 lg:grid-cols-4">
          {list.map((c) => <CardTile key={c.id} id={c.id} />)}
        </div>
      ) : (
        <p className="panel mt-6 p-8 text-center text-muted">No cards in this style yet. New ones arrive before New Year.</p>
      )}
      <p className="mt-10 text-sm text-muted">Beta placeholder designs. Final cards are on the way.</p>
    </section>
  );
}
