import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import Personalize from "@/components/Personalize";
import { getCard } from "@/lib/catalog";
import { loadCatalog } from "@/lib/catalog.server";
import { SETTINGS } from "@/lib/settings";

export const metadata: Metadata = { title: "Personalise your card" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!SETTINGS.paidOpen) redirect(`/cards/${encodeURIComponent(id)}`);
  await loadCatalog();
  if (!getCard(id)) notFound();
  return <Suspense><Personalize initialId={id} /></Suspense>;
}
