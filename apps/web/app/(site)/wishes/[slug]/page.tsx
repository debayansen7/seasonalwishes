import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import WishList from "@/components/WishList";
import { CARDS, RESTING, thumbUrl } from "@/lib/catalog";
import { loadCatalog } from "@/lib/catalog.server";
import { WISH_PAGES, getWishPage } from "@/lib/wishes";

type P = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: P }): Promise<Metadata> {
  const p = getWishPage((await params).slug);
  return p ? { title: p.title, description: p.description, alternates: { canonical: `/wishes/${p.slug}` }, openGraph: { title: p.title, description: p.description } } : {};
}

export default async function Page({ params }: { params: P }) {
  const p = getWishPage((await params).slug);
  if (!p) notFound();
  await loadCatalog();
  const cards = CARDS.filter((c) => c.occasion === p.occasion);
  const other = WISH_PAGES.find((x) => x.slug !== p.slug && !RESTING.includes(x.occasion));
  return (
    <div className="wrap max-w-3xl py-12">
      <h1 className="mb-4 text-4xl">{p.h1}</h1>
      <p className="mb-8 text-lg text-muted">{p.intro}</p>

      {cards.length > 0 && (
        <section className="mb-12">
          <h2 className="mb-4 text-2xl">Send it on a free animated card</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {cards.map((c) => (
              <Link key={c.id} href={`/cards/${c.id}?utm_source=wishes&utm_medium=page&utm_campaign=${p.slug}`} className="block overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={thumbUrl(c.id)} alt={c.name} loading="lazy" className="aspect-[9/16] w-full object-cover" />
                <span className="block p-2 text-sm font-bold">{c.name}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <WishList groups={p.groups} page={p.slug} />

      <section className="mt-12 rounded-2xl bg-white/80 p-6 ring-1 ring-black/5">
        <h2 className="mb-2 text-2xl">How to send a wish on a card</h2>
        <ol className="list-decimal space-y-1 pl-5 text-muted">
          <li>Pick a card above and open it.</li>
          <li>Tap Send free to share the link on WhatsApp, or download the image for your Status.</li>
          <li>Want their name on it? It&apos;s free this New Year.</li>
        </ol>
        <Link href="/cards" className="mt-4 inline-block rounded-full bg-pine px-5 py-2 font-bold text-white">See all cards</Link>
      </section>

      {other && <p className="mt-8 text-muted">Looking for more? <Link className="text-pine underline" href={`/wishes/${other.slug}`}>{other.h1}</Link></p>}
    </div>
  );
}
