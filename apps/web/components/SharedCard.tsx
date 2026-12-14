"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, type Personalization } from "@/lib/api";
import { getCard } from "@/lib/cards/catalog";
import CardCanvas from "./CardCanvas";

/** What the recipient sees: a sealed envelope, then the card, then "send one back". */
export default function SharedCard({ id }: { id: string }) {
  const [data, setData] = useState<{ cardId: string; personalization: Personalization | null } | null>(null);
  const [missing, setMissing] = useState(false);
  useEffect(() => { api.getShare(id).then(setData).catch(() => setMissing(true)); }, [id]);

  const card = data ? getCard(data.cardId) : null;
  if (missing || (data && !card)) {
    return (
      <div className="grid min-h-dvh place-items-center p-6 text-center">
        <div>
          <h1 className="text-3xl">This card has melted</h1>
          <p className="mt-2 text-muted">The link may be wrong or expired.</p>
          <Link href="/cards" className="btn-primary mt-6">Send a free card</Link>
        </div>
      </div>
    );
  }
  const p = data?.personalization;
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-5 bg-gradient-to-b from-paper to-surface-2 p-4">
      <div className="w-full max-w-[min(440px,calc((100dvh-180px)*0.8))] overflow-hidden rounded-3xl ring-4 ring-white shadow-[0_14px_0_rgba(0,0,0,.12)]">
        {card ? (
          <CardCanvas card={card} sealed options={{ to: p?.to, from: p?.from, message: p?.message, watermark: !p }} label="A card for you. Tap to open." />
        ) : (
          <div className="aspect-[4/5] animate-pulse bg-surface" />
        )}
      </div>
      <Link href="/cards" className="btn-primary w-full max-w-xs">Send one back, free</Link>
      <Link href="/" className="text-sm text-muted">Made with SeasonalWishes</Link>
    </div>
  );
}
