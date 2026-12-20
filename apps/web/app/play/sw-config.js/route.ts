/** Runtime config for the static cards in public/play (GA4 id), so the id lives in one env var. */
export const dynamic = "force-dynamic";
export function GET() {
  const id = (process.env.NEXT_PUBLIC_GA_ID ?? process.env.GA_ID ?? "").replace(/[^A-Z0-9-]/gi, "");
  return new Response(id ? `window.SW_GA_ID=${JSON.stringify(id)};` : "", {
    headers: { "content-type": "application/javascript; charset=utf-8", "cache-control": "public, max-age=300" },
  });
}
