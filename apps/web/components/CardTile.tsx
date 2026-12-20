import Link from "next/link";
import { getCard, OCCASIONS, thumbUrl } from "@/lib/catalog";

export default function CardTile({ id }: { id: string }) {
  const card = getCard(id);
  if (!card) return null;
  return (
    <Link href={`/cards/${card.id}`} className="group block rounded-2xl p-2 transition-colors hover:bg-black/5 focus-visible:outline-3 focus-visible:outline-p">
      <div className="overflow-hidden rounded-xl shadow-[0_8px_0_rgba(0,0,0,.08)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={thumbUrl(card.id)} alt={`${card.name} card`} width={540} height={960} loading="lazy"
          className="aspect-[9/16] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
      </div>
      <div className="mt-3 px-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-lg leading-tight">{card.name}</h3>
          <span className="shrink-0 rounded-full bg-p/10 px-2.5 py-1 text-xs font-bold text-p">{card.photo ? "Photo" : "Free"}</span>
        </div>
        <p className="text-sm text-muted">{OCCASIONS.find((o) => o.id === card.occasion)?.name} · {card.reveal}</p>
      </div>
    </Link>
  );
}
