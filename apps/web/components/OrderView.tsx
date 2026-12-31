"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api, type PublicOrder } from "@/lib/api";
import { getCard } from "@/lib/catalog";
import CardFrame from "./CardFrame";
import ShareSheet from "./ShareSheet";
import { useToast } from "./Toast";

export default function OrderView({ id }: { id: string }) {
  const toast = useToast();
  const fresh = useSearchParams().get("new");
  const [order, setOrder] = useState<PublicOrder | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(location.origin);
    let tries = 0;
    let timer: ReturnType<typeof setTimeout>;
    const load = () =>
      api.getOrder(id).then((o) => {
        setOrder(o);
        // A payment can take a few seconds to confirm through the webhook.
        if (o.status === "pending" && tries++ < 10) timer = setTimeout(load, 3000);
      }).catch(() => setError("We couldn't find this order. Check the link in your email."));
    load();
    return () => clearTimeout(timer);
  }, [id]);

  if (error) return <section className="wrap py-16 text-center"><p className="panel mx-auto max-w-md p-8">{error}</p></section>;
  if (!order) return <section className="wrap py-16 text-center text-muted">Loading your card…</section>;
  const card = getCard(order.cardId);
  if (order.status !== "paid") {
    return (
      <section className="wrap py-16 text-center">
        <div className="panel mx-auto max-w-md p-8">
          <h1 className="text-3xl">Waiting for payment</h1>
          <p className="mt-3 text-muted">We haven&apos;t received the payment for this card yet. If money left your account, this page updates by itself in a minute. Still stuck? Contact us with this code: <b>{order.id}</b></p>
          <Link href={`/make/${order.cardId}`} className="btn-primary mt-6">Try again</Link>
        </div>
      </section>
    );
  }
  const link = `${origin}/w/${order.id}`;
  return (
    <section className="wrap py-8">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-center">
        <div className="mx-auto w-full max-w-[340px]">
          <CardFrame src={`/play/${order.cardId}.html?p=${encodeURIComponent(order.id)}&mute`} title="Your personalised card" />
        </div>
        <div>
          <p className="kicker">{fresh ? (order.amount ? "Paid. Thank you!" : "Free New Year card") : "Your card"}</p>
          <h1 className="break-words text-5xl">{order.personalization.to ? `Ready for ${order.personalization.to}` : "Your card is ready"}</h1>
          <p className="mt-3 text-lg text-muted">{card?.name}. Send them this private link. It opens the card with their name{order.hasPhoto ? ", your message and your photo" : " and your message"}.</p>
          <div className="mt-5 flex items-center gap-2 rounded-2xl bg-white p-2 pl-4 ring-1 ring-d/10">
            <code className="min-w-0 flex-1 truncate text-sm">{link}</code>
            <button className="btn-ghost min-h-10 px-4 text-sm" onClick={() => navigator.clipboard.writeText(link).then(() => toast("Link copied"))}>Copy</button>
          </div>
          <div className="mt-4 grid max-w-sm gap-3">
            <button className="btn-wa" onClick={() => setOpen(true)}>Send on WhatsApp</button>
            <Link href="/cards" className="btn-ghost">Make another card</Link>
          </div>
          <p className="mt-4 text-sm text-muted">{order.emailed === false ? "Keep this page or copy the link: we didn't take an email." : "We've emailed you this link too."} Order code: {order.id}</p>
        </div>
      </div>
      <ShareSheet open={open} onClose={() => setOpen(false)} cardId={order.cardId} orderId={order.id} to={order.personalization.to} />
    </section>
  );
}
