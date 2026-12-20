import type { Metadata } from "next";
import CardPoll from "@/components/CardPoll";

export const metadata: Metadata = {
  title: "Rate our cards",
  description: "Which SeasonalWishes card do you like best? Rate all 10 Christmas and New Year cards and pick your favourite.",
};

export default function Rate() {
  return (
    <section className="wrap py-10">
      <p className="kicker">Card poll</p>
      <h1 className="mt-1 text-5xl sm:text-6xl">Which card do you love?</h1>
      <p className="mt-2 max-w-2xl text-muted">Tap a card to try it, then give it 1 to 5 stars. Pick one favourite. You can change your vote any time.</p>
      <CardPoll />
    </section>
  );
}
