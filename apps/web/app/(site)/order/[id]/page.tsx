import type { Metadata } from "next";
import { Suspense } from "react";
import OrderView from "@/components/OrderView";
export const metadata: Metadata = { title: "Your card", robots: { index: false } };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense><OrderView id={(await params).id} /></Suspense>;
}
