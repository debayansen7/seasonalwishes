"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, type PublicOrder } from "@/lib/api";
import { getCard } from "@/lib/cards/catalog";
import type { FaceImage } from "@/lib/cards/types";
import { photoFromDataUrl } from "@/lib/image";
import { prefs } from "@/lib/prefs";
import CardCanvas from "./CardCanvas";
import ShareSheet from "./ShareSheet";

export default function OrderView({ id }: { id: string }) {
  const [order, setOrder] = useState<PublicOrder | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [face, setFace] = useState<{ img: FaceImage; zoom: number; px: number; py: number } | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    api.getOrder(id).then(setOrder).catch((e) => setError(e.message));
    const saved = prefs.face(id);
    if (saved) {
      try {
        const { src, zoom, px, py } = JSON.parse(saved);
        photoFromDataUrl(src).then((img) => setFace({ img, zoom, px, py })).catch(() => {});
      } catch { /* ignore */ }
    }
  }, [id]);

  if (error) return <Msg title="We couldn't find that order" body="Check the link in your email or WhatsApp, or contact us." />;
  if (!order) return <Msg title="Loading your card…" body="" />;
  if (order.status !== "paid") return <Msg title="This order isn't paid yet" body="If you were charged, contact us with this link." />;
  const card = getCard(order.cardId);
  if (!card) return <Msg title="This card is no longer available" body="Contact us and we'll sort it out." />;

  const p = order.personalization;
  const options = { to: p.to, from: p.from, message: p.message, face: face?.img ?? null, zoom: face?.zoom, px: face?.px, py: face?.py };
  return (
    <section className="wrap py-10">
      <div className="grid gap-8 md:grid-cols-2 md:items-center">
        <div className="mx-auto w-full max-w-[440px] overflow-hidden rounded-3xl ring-4 ring-a shadow-[0_14px_0_rgba(0,0,0,.12)]">
          <CardCanvas card={card} options={options} label={`Your personalized ${card.name} card`} />
        </div>
        <div>
          <h1 className="text-5xl sm:text-6xl">Your card is ready</h1>
          <p className="mt-3 text-lg text-muted">We&apos;ve also sent this page&apos;s link to you, so you can come back to it.</p>
          {p.hasFace && !face && (
            <p className="mt-3 rounded-xl bg-pine/10 p-3 text-sm text-pine">Your face photo is only on the device you made the card on. Open this link there to download it with the photo.</p>
          )}
          <div className="mt-8 grid max-w-sm gap-3">
            <button className="btn-primary" onClick={() => setOpen(true)}>Send or download</button>
            <Link href="/make" className="btn-ghost">Make another</Link>
          </div>
          <p className="mt-6 text-sm text-muted">Order {order.id}</p>
        </div>
      </div>
      <ShareSheet open={open} onClose={() => setOpen(false)} card={card} options={options} paid shareId={order.shareId} />
    </section>
  );
}

function Msg({ title, body }: { title: string; body: string }) {
  return (
    <section className="wrap py-20 text-center">
      <h1 className="text-3xl">{title}</h1>
      {body && <p className="mt-3 text-muted">{body}</p>}
    </section>
  );
}
