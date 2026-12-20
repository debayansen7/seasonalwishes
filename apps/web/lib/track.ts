declare global {
  interface Window { gtag?: (...a: unknown[]) => void }
}
/** GA4 event if analytics is loaded (see app/layout.tsx); otherwise a console note in development. */
export function track(name: string, params: Record<string, string | number> = {}) {
  if (typeof window === "undefined") return;
  if (window.gtag) window.gtag("event", name, params);
  else if (process.env.NODE_ENV !== "production") console.debug("[track]", name, params);
}
