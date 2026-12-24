"use client";
import { useState } from "react";
import { track } from "@/lib/track";
import type { WishGroup } from "@/lib/wishes";

export default function WishList({ groups, page }: { groups: WishGroup[]; page: string }) {
  const [copied, setCopied] = useState("");
  async function copy(text: string) {
    try { await navigator.clipboard.writeText(text); } catch {
      const t = document.createElement("textarea"); t.value = text; document.body.appendChild(t); t.select();
      try { document.execCommand("copy"); } catch { /* ignore */ } t.remove();
    }
    setCopied(text);
    track("wish_copy", { page });
    setTimeout(() => setCopied((c) => (c === text ? "" : c)), 1800);
  }
  return (
    <div className="space-y-10">
      {groups.map((g) => (
        <section key={g.title}>
          <h2 className="mb-4 text-2xl">{g.title}</h2>
          <ul className="space-y-3">
            {g.items.map((w) => (
              <li key={w} className="flex items-start gap-3 rounded-2xl bg-white/80 p-4 shadow-sm ring-1 ring-black/5">
                <p className="flex-1 leading-relaxed">{w}</p>
                <button type="button" onClick={() => copy(w)} className="shrink-0 rounded-full bg-pine px-4 py-1.5 text-sm font-bold text-white" aria-label="Copy this wish">
                  {copied === w ? "Copied" : "Copy"}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
