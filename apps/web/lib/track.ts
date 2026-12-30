declare global {
  interface Window { gtag?: (...a: unknown[]) => void }
}

/** The device's random share code, the same one the cards in /play use (localStorage sw_sid). */
export function deviceId() {
  if (typeof window === "undefined") return "";
  try {
    let id = localStorage.getItem("sw_sid");
    if (!id) { id = Math.random().toString(36).slice(2, 10); localStorage.setItem("sw_sid", id); }
    return id;
  } catch { return ""; }
}

/** Site events about a card also go to our own server log, for the admin page. */
const SERVER_EVENTS = new Set(["card_share", "begin_checkout", "purchase", "free_name_card", "card_rate", "card_favourite"]);

/** GA4 event if analytics is loaded (see app/layout.tsx); otherwise a console note in development. */
export function track(name: string, params: Record<string, string | number> = {}) {
  if (typeof window === "undefined") return;
  if (window.gtag) window.gtag("event", name, params);
  else if (process.env.NODE_ENV !== "production") console.debug("[track]", name, params);
  const s = deviceId();
  if (SERVER_EVENTS.has(name) && params.card_id && s) {
    const body = JSON.stringify({ e: name, c: params.card_id, s, x: "site", ...(params.method ? { m: String(params.method) } : params.tier ? { m: String(params.tier) } : {}) });
    try {
      if (!navigator.sendBeacon?.("/api/events", new Blob([body], { type: "text/plain" })))
        fetch("/api/events", { method: "POST", body, headers: { "content-type": "text/plain" }, keepalive: true }).catch(() => {});
    } catch { /* ignore */ }
  }
}
