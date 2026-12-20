import type { Metadata } from "next";
import { FAQ } from "./data";

export const metadata: Metadata = { title: "FAQ" };

export default function Faq() {
  return (
    <section className="wrap max-w-3xl py-12">
      <h1 className="mb-6 text-4xl">Questions</h1>
      {FAQ.map(([q, a]) => (
        <details key={q} className="border-b border-black/10 py-4" open>
          <summary className="cursor-pointer text-lg font-bold">{q}</summary>
          <p className="mt-2 text-muted">{a}</p>
        </details>
      ))}
    </section>
  );
}
