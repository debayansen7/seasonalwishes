"use client";
import Link from "next/link";
import { getCard } from "@/lib/cards/catalog";
import { OCCASIONS, STYLES } from "@/lib/cards/types";
import CardCanvas from "./CardCanvas";

/** Takes an id (not the card object) so server pages can render it. */
export default function CardTile({ id }: { id: string }) {
  const card = getCard(id);
  if (!card) return null;
  const style = STYLES.find((s) => s.id === card.style)?.name;
  return (
    <Link href={`/cards/${card.id}`} className="group block rounded-2xl p-2 transition-colors hover:bg-white/5 focus-visible:outline-3 focus-visible:outline-gold">
      <div className="overflow-hidden rounded-xl shadow-lg shadow-black/30">
        <CardCanvas card={card} options={{ watermark: true }} resolution={300} interactive={false} label={`${card.name}, animated card`} />
      </div>
      <div className="mt-3 flex items-start justify-between gap-2 px-1">
        <div>
          <h3 className="text-lg">{card.name}</h3>
          <p className="text-sm text-frost">{OCCASIONS.find((o) => o.id === card.occasion)?.name} · {style}</p>
        </div>
        <span className="shrink-0 rounded-full bg-gold/15 px-2.5 py-1 text-xs font-bold text-gold">{card.style === "starring-you" ? "Face" : "Free"}</span>
      </div>
    </Link>
  );
}
