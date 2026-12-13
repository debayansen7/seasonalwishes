import type { Metadata } from "next";
import OrderView from "@/components/OrderView";
export const metadata: Metadata = { title: "Your card", robots: { index: false } };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <OrderView id={(await params).id} />;
}
