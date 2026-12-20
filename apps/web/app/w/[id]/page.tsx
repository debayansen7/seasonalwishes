import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { thumbUrl } from "@/lib/catalog";

/** A paid, personalised card: full screen, no site header. */
type P = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> };
const API = process.env.API_URL ?? "http://localhost:4000";

async function load(id: string) {
  if (!/^[A-Za-z0-9_-]{6,30}$/.test(id)) return null;
  const inProcess = (globalThis as { swPaidCard?: (id: string) => Promise<{ cardId: string; to: string; from: string } | null> }).swPaidCard;
  if (inProcess) return inProcess(id);
  const r = await fetch(`${API}/api/p/${id}`, { cache: "no-store" }).catch(() => null);
  return r?.ok ? ((await r.json()) as { cardId: string; to: string; from: string }) : null;
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = await load((await params).id);
  if (!p) return { title: "Card not found", robots: { index: false } };
  const title = p.to ? `A card for ${p.to}` : "A card for you";
  const description = p.from ? `${p.from} sent you an interactive card. Open it to play.` : "Someone sent you an interactive card. Open it to play.";
  return { title, description, robots: { index: false }, openGraph: { title, description, images: [thumbUrl(p.cardId)] } };
}

export default async function Page({ params, searchParams }: P) {
  const { id } = await params;
  const p = await load(id);
  // A paid card keeps working even if its design is later hidden in admin > Products.
  if (!p) notFound();
  const sp = await searchParams;
  const q = new URLSearchParams({ p: id });
  for (const k of ["ref", "d", "utm_source", "utm_medium", "utm_campaign"]) if (sp[k]) q.set(k, sp[k]!);
  return (
    <main className="fixed inset-0 bg-[#0b0716]">
      <iframe src={`/play/${p.cardId}.html?${q}`} title={`A card for ${p.to || "you"}`} allow="autoplay; clipboard-write; web-share" className="size-full border-0" />
    </main>
  );
}
