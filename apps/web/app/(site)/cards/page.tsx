import type { Metadata } from "next";
import Link from "next/link";
import CardTile from "@/components/CardTile";
import NotifyButton from "@/components/NotifyButton";
import { CARDS, OCCASIONS, RESTING, listedCards } from "@/lib/catalog";
import { loadCatalog } from "@/lib/catalog.server";

export const metadata: Metadata = { title: "Free cards", description: "Free interactive New Year 2027 cards. Each one opens its own way. Send free on WhatsApp." };

export default async function Cards({ searchParams }: { searchParams: Promise<{ occasion?: string }> }) {
  const { occasion } = await searchParams;
  await loadCatalog();
  const list = occasion ? CARDS.filter((c) => c.occasion === occasion) : listedCards();
  return (
    <section className="wrap py-10">
      <h1 className="text-5xl sm:text-6xl">Free cards</h1>
      <p className="mt-2 text-muted">Every card opens its own way: shake it, wipe it, pull it, pop it. Send free, and add their name free this New Year.</p>
      <div className="sticky top-16 z-30 -mx-4 mt-6 bg-bg/95 px-4 py-3 backdrop-blur sm:mx-0 sm:px-0">
        <div className="flex gap-2 overflow-x-auto pb-1">
          <Link href="/cards" className={`chip shrink-0 ${!occasion ? "chip-on" : ""}`}>All</Link>
          {OCCASIONS.filter((o) => !RESTING.includes(o.id)).map((o) => (
            <Link key={o.id} href={`/cards?occasion=${o.id}`} className={`chip shrink-0 ${occasion === o.id ? "chip-on" : ""}`}>{o.name}</Link>
          ))}
        </div>
      </div>
      {list.length ? (
        <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-3 lg:grid-cols-5">
          {list.map((c) => <CardTile key={c.id} id={c.id} />)}
        </div>
      ) : (
        <p className="panel mt-6 p-8 text-center text-muted">Cards for this festival are on the way.</p>
      )}
      <NotifyButton variant="panel" where="all_cards" />
    </section>
  );
}
