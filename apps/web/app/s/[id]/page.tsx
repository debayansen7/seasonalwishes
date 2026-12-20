import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCard, thumbUrl } from "@/lib/catalog";

/** A free card sent with the sender's name ("From ..."): full screen, no site header. */
type P = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> };
const API = process.env.API_URL ?? "http://localhost:4000";

async function load(id: string) {
  if (!/^[A-Za-z0-9_-]{6,30}$/.test(id)) return null;
  const inProcess = (globalThis as { swFreeSend?: (id: string) => Promise<{ cardId: string; from: string } | null> }).swFreeSend;
  if (inProcess) return inProcess(id);
  const r = await fetch(`${API}/api/s/${id}`, { cache: "no-store" }).catch(() => null);
  return r?.ok ? ((await r.json()) as { cardId: string; from: string }) : null;
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = await load((await params).id);
  if (!p) return { title: "Card not found", robots: { index: false } };
  const title = p.from ? `${p.from} sent you a card` : "A card for you";
  const description = p.from ? `${p.from} sent you an interactive card. Open it to play.` : "Someone sent you an interactive card. Open it to play.";
  return { title, description, robots: { index: false }, openGraph: { title, description, images: [thumbUrl(p.cardId)] } };
}

export default async function Page({ params, searchParams }: P) {
  const { id } = await params;
  const p = await load(id);
  if (!p || !getCard(p.cardId)) notFound();
  const sp = await searchParams;
  const q = new URLSearchParams({ s: id });
  for (const k of ["ref", "d", "utm_source", "utm_medium", "utm_campaign"]) if (sp[k]) q.set(k, sp[k]!);
  return (
    <main className="fixed inset-0 bg-[#0b0716]">
      <iframe src={`/play/${p.cardId}.html?${q}`} title={p.from ? `A card from ${p.from}` : "A card for you"} allow="autoplay; clipboard-write; web-share" className="size-full border-0" />
    </main>
  );
}
