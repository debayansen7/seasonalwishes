import { SETTINGS } from "@/lib/settings";

/** Runtime config for the static cards in public/play (GA4 id), so the id lives in one env var. */
// While paid cards are closed, hide each card's "Personalise it" button.
const HIDE_PAID = `(function(){var s=document.createElement("style");s.textContent='a[href^="/make"]{display:none!important}';(document.head||document.documentElement).appendChild(s)})();`;
export const dynamic = "force-dynamic";
export function GET() {
  const id = (process.env.NEXT_PUBLIC_GA_ID || process.env.GA_ID || SETTINGS.gaId).replace(/[^A-Z0-9-]/gi, "");
  const js = (id ? `window.SW_GA_ID=${JSON.stringify(id)};` : "") + (SETTINGS.paidOpen ? "" : HIDE_PAID);
  return new Response(js, {
    headers: { "content-type": "application/javascript; charset=utf-8", "cache-control": "public, max-age=300" },
  });
}
