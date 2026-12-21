import { redirect } from "next/navigation";
import { defaultCardId } from "@/lib/catalog";
import { loadCatalog } from "@/lib/catalog.server";
import { SETTINGS } from "@/lib/settings";

export const dynamic = "force-dynamic";
export default async function Page() { if (!SETTINGS.paidOpen) redirect("/cards"); await loadCatalog(); redirect(`/make/${defaultCardId()}`); }
