import { redirect } from "next/navigation";
import { DEFAULT_CARD_ID } from "@/lib/cards/catalog";
export default function Page() {
  redirect(`/make/${DEFAULT_CARD_ID}`);
}
