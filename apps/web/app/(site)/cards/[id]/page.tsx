import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CardDetail from "@/components/CardDetail";
import { getCard, thumbUrl } from "@/lib/catalog";
import { loadCatalog } from "@/lib/catalog.server";

type P = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: P }): Promise<Metadata> {
  await loadCatalog();
  const card = getCard((await params).id);
  return card ? { title: `${card.name}: free interactive card`, description: `${card.reveal}. ${card.message}`, openGraph: { images: [thumbUrl(card.id)] } } : {};
}

export default async function Page({ params }: { params: P }) {
  const { id } = await params;
  await loadCatalog();
  if (!getCard(id)) notFound();
  return <CardDetail id={id} />;
}
