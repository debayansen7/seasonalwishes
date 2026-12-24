"use client";
import { useEffect, useState } from "react";
import { prefs } from "@/lib/prefs";
import { track } from "@/lib/track";
import NotifyBox from "./NotifyBox";
import Sheet from "./Sheet";

/** "Notify me about new cards": opens one email field. Email only, no browser push. */
export default function NotifyButton({ variant = "icon", where }: { variant?: "icon" | "panel"; where: string }) {
  const [open, setOpen] = useState(false);
  const [has, setHas] = useState(false);
  useEffect(() => { setHas(!!prefs.email()); }, [open]);
  const go = () => { setOpen(true); track("notify_click", { where }); };
  return (
    <>
      {variant === "icon" ? (
        <button type="button" onClick={go} aria-label="Notify me about new cards" title="Notify me about new cards"
          className="grid size-10 shrink-0 place-items-center rounded-full text-d hover:bg-bg2">
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
          </svg>
        </button>
      ) : (
        <div className="panel mt-6 flex flex-wrap items-center justify-between gap-3 p-4">
          <div>
            <p className="font-bold text-d">New cards every festival</p>
            <p className="text-sm text-muted">{has ? "You're on the list. We'll email you when new cards are out." : "Get one email when new cards are out. Optional."}</p>
          </div>
          {!has && <button type="button" onClick={go} className="btn-ghost min-h-11 px-5 text-base">🔔 Notify me</button>}
        </div>
      )}
      <Sheet open={open} onClose={() => setOpen(false)} title="Notify me about new cards">
        {open && <NotifyBox closable={false} source="site_button" title="Get new cards before anyone else" onDone={() => setTimeout(() => setOpen(false), 2200)} />}
      </Sheet>
    </>
  );
}
