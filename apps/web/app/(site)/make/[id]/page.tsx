import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Personalize from "@/components/Personalize";
import { getCard } from "@/lib/catalog";
import { loadCatalog } from "@/lib/catalog.server";

export const metadata: Metadata = { title: "Personalise your card" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await loadCatalog();
  if (!getCard(id)) notFound();
  return <Suspense><Personalize initialId={id} /></Suspense>;
}
