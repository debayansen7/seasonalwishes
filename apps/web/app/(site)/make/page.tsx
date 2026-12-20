import { redirect } from "next/navigation";
import { defaultCardId } from "@/lib/catalog";
import { loadCatalog } from "@/lib/catalog.server";

export const dynamic = "force-dynamic";
export default async function Page() { await loadCatalog(); redirect(`/make/${defaultCardId()}`); }
