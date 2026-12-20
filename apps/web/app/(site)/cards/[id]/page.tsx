import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CardDetail from "@/components/CardDetail";
import { CARDS, getCard, thumbUrl } from "@/lib/catalog";

type P = Promise<{ id: string }>;
export function generateStaticParams() { return CARDS.map((c) => ({ id: c.id })); }

export async function generateMetadata({ params }: { params: P }): Promise<Metadata> {
  const card = getCard((await params).id);
  return card ? { title: `${card.name}: free interactive card`, description: `${card.reveal}. ${card.message}`, openGraph: { images: [thumbUrl(card.id)] } } : {};
}

export default async function Page({ params }: { params: P }) {
  const { id } = await params;
  if (!getCard(id)) notFound();
  return <CardDetail id={id} />;
}
