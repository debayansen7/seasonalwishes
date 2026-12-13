import type { Metadata } from "next";
import SharedCard from "@/components/SharedCard";
export const metadata: Metadata = { title: "A card for you", robots: { index: false } };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <SharedCard id={(await params).id} />;
}
