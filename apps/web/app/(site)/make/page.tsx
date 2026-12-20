import { redirect } from "next/navigation";
import { DEFAULT_CARD_ID } from "@/lib/catalog";
export default function Page() { redirect(`/make/${DEFAULT_CARD_ID}`); }
