import type { Store } from "./store/store.js";

/**
 * Tracked links: one random code per person in the owner's send list,
 * e.g. /play/letter-from-home.html?c=k7m2qx9p. No name or phone number is stored here,
 * only the code, the card and when it was opened. The owner's Excel file maps codes to people.
 */
export interface TrackedLink {
  id: string;
  card: string;
  /** Came from the owner's codes CSV (admin import). Codes seen only from opens are false. */
  imported: boolean;
  firstOpen: string | null;
  lastOpen: string | null;
  opens: number;
  /** Random per-browser ids (from the card's analytics), to tell a forward from a re-open. Capped. */
  devices: string[];
  played: boolean;
  playedAt: string | null;
  createdAt: string;
}

export const LINK_CODE = /^[a-z0-9]{6,12}$/;
const MAX_DEVICES = 50;

const blank = (id: string, card: string, t: string, imported = false): TrackedLink =>
  ({ id, card, imported, firstOpen: null, lastOpen: null, opens: 0, devices: [], played: false, playedAt: null, createdAt: t });

/** One update at a time per code, so a page view and a card open sent together don't overwrite each other. */
const queue = new Map<string, Promise<unknown>>();
function serial<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const prev = queue.get(key) ?? Promise.resolve();
  const next = prev.then(fn, fn);
  queue.set(key, next.catch(() => undefined));
  next.finally(() => { if (queue.get(key) === next) queue.delete(key); }).catch(() => undefined);
  return next;
}

/** Record a card_view (an open) or card_open (the card was played) for a tracked code. */
export function trackLink(store: Store<TrackedLink>, ev: { code: string; card: string; event: string; device: string; t: string }) {
  if (!LINK_CODE.test(ev.code) || (ev.event !== "card_view" && ev.event !== "card_open")) return Promise.resolve();
  return serial(ev.code, async () => {
    const row = (await store.get(ev.code)) ?? blank(ev.code, ev.card, ev.t);
    if (!row.card) row.card = ev.card;
    if (ev.event === "card_view" || !row.firstOpen) {
      row.opens += 1;
      row.firstOpen ??= ev.t;
      row.lastOpen = ev.t;
    }
    if (ev.device && !row.devices.includes(ev.device) && row.devices.length < MAX_DEVICES) row.devices.push(ev.device);
    if (ev.event === "card_open" && !row.played) { row.played = true; row.playedAt = ev.t; }
    await store.put(row);
  });
}

/** Import the owner's codes-only CSV (code,card). Existing codes keep their opens. Returns counts. */
export async function importCodes(store: Store<TrackedLink>, csv: string, knownCard: (id: string) => boolean) {
  const t = new Date().toISOString();
  const lines = csv.replace(/^\uFEFF/, "").split(/\r?\n/).map((l) => l.split(",").map((x) => x.trim().replace(/^"|"$/g, "")));
  const head = (lines[0] ?? []).map((h) => h.toLowerCase());
  const ci = head.indexOf("code"), ki = head.indexOf("card");
  if (ci < 0 || ki < 0) throw new Error("The first row must be: code,card");
  let added = 0, kept = 0;
  const bad: number[] = [];
  for (let i = 1; i < lines.length; i++) {
    const code = (lines[i][ci] ?? "").toLowerCase(), card = (lines[i][ki] ?? "").toLowerCase();
    if (!code && !card) continue;
    if (!LINK_CODE.test(code) || !knownCard(card)) { bad.push(i + 1); continue; }
    const old = await store.get(code);
    if (old) { if (!old.imported || old.card !== card) await store.put({ ...old, imported: true, card }); kept++; }
    else { await store.put(blank(code, card, t, true)); added++; }
  }
  return { added, kept, badRows: bad.slice(0, 20), badCount: bad.length };
}

/** "YYYY-MM-DD HH:MM" in India time, for the owner's sheet. */
export function ist(iso: string | null) {
  if (!iso) return "";
  return new Date(Date.parse(iso) + 330 * 60_000).toISOString().slice(0, 16).replace("T", " ");
}
