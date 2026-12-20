import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Personalize from "@/components/Personalize";
import { CARDS, getCard } from "@/lib/catalog";

export const metadata: Metadata = { title: "Personalise your card" };
export function generateStaticParams() { return CARDS.map((c) => ({ id: c.id })); }

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!getCard(id)) notFound();
  return <Suspense><Personalize initialId={id} /></Suspense>;
}
