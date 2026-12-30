import { CARDS } from "./cards.js";
import type { CardEvent } from "./store/eventLog.js";
import type { Favourite, Rating } from "./types.js";

/** Numbers for the admin page. Everything "unique" counts devices (the random share code), not people. */
export interface CardStats {
  id: string;
  name: string;
  views: number;
  viewsBy: Record<string, number>;
  viewers: number;
  openers: number;
  openRate: number;
  shares: number;
  shareMethods: Record<string, number>;
  sharers: number;
  notShared: number;
  shareRate: number;
  reached: number;
  maxHops: number;
  avgHops: number;
  perSharer: number;
  personalize: number;
  checkouts: number;
  purchases: number;
  freeNames: number;
  rating: { avg: number; count: number; dist: number[] };
  favourites: number;
  countries: Share[];
  cities: Share[];
}
export interface Share { key: string; n: number; pct: number }

const pct = (a: number, b: number) => (b ? Math.round((a / b) * 1000) / 10 : 0);

function top(m: Map<string, number>, total: number, n = 15): Share[] {
  return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([key, v]) => ({ key, n: v, pct: pct(v, total) }));
}

/** Where each device was first seen, so a device that opens 20 times counts once in the location split. */
function geoSplit(evs: CardEvent[]) {
  const seen = new Map<string, CardEvent>();
  for (const e of evs) if (!seen.has(e.s)) seen.set(e.s, e);
  const countries = new Map<string, number>();
  const cities = new Map<string, number>();
  for (const e of seen.values()) {
    const cc = e.cc ?? "Unknown";
    countries.set(cc, (countries.get(cc) ?? 0) + 1);
    const city = e.ci ? `${e.ci}${e.rg ? `, ${e.rg}` : ""} (${cc})` : `Unknown city (${cc})`;
    cities.set(city, (cities.get(city) ?? 0) + 1);
  }
  return { countries: top(countries, seen.size), cities: top(cities, seen.size, 20) };
}

function cardStats(id: string, evs: CardEvent[], ratings: Rating[], favs: Favourite[]): CardStats {
  const by = (name: string) => evs.filter((e) => e.e === name);
  const uniq = (list: CardEvent[]) => new Set(list.map((e) => e.s)).size;
  const views = by("card_view");
  const opens = by("card_open");
  const shares = by("card_share");
  const viewers = uniq(views);
  const sharers = uniq(shares);
  const viewsBy: Record<string, number> = {};
  for (const v of views) viewsBy[v.x] = (viewsBy[v.x] ?? 0) + 1;
  const shareMethods: Record<string, number> = {};
  for (const s of shares) shareMethods[s.m || "other"] = (shareMethods[s.m || "other"] ?? 0) + 1;
  // Reached through a share: the device opened a link that carried someone else's share code.
  const hops = new Map<string, number>();
  for (const v of views) if (v.p && v.p !== v.s) hops.set(v.s, Math.max(hops.get(v.s) ?? 0, v.d || 1));
  const hopList = [...hops.values()];
  const rs = ratings.filter((r) => r.cardId === id);
  const dist = [1, 2, 3, 4, 5].map((n) => rs.filter((r) => r.stars === n).length);
  return {
    id,
    name: CARDS[id]?.name ?? id,
    views: views.length,
    viewsBy,
    viewers,
    openers: uniq(opens),
    openRate: pct(uniq(opens), viewers),
    shares: shares.length,
    shareMethods,
    sharers,
    notShared: Math.max(0, viewers - sharers),
    shareRate: pct(sharers, viewers),
    reached: hops.size,
    maxHops: hopList.length ? Math.max(...hopList) : 0,
    avgHops: hopList.length ? Math.round((hopList.reduce((a, b) => a + b, 0) / hopList.length) * 10) / 10 : 0,
    perSharer: sharers ? Math.round((hops.size / sharers) * 10) / 10 : 0,
    personalize: by("personalize_click").length,
    checkouts: by("begin_checkout").length,
    purchases: by("purchase").length,
    freeNames: by("free_name_card").length,
    rating: { avg: rs.length ? Math.round((rs.reduce((a, r) => a + r.stars, 0) / rs.length) * 10) / 10 : 0, count: rs.length, dist },
    favourites: favs.filter((f) => f.cardId === id).length,
    ...geoSplit(evs),
  };
}

export function buildStats(all: CardEvent[], ratings: Rating[], favs: Favourite[], sinceMs: number) {
  const since = new Date(sinceMs).toISOString();
  const evs = all.filter((e) => e.t >= since);
  const cards = Object.keys(CARDS).map((id) => cardStats(id, evs.filter((e) => e.c === id), ratings, favs));
  const total = cardStats("all", evs, ratings, favs);
  total.name = "All cards";
  total.rating = { avg: ratings.length ? Math.round((ratings.reduce((a, r) => a + r.stars, 0) / ratings.length) * 10) / 10 : 0, count: ratings.length, dist: [1, 2, 3, 4, 5].map((n) => ratings.filter((r) => r.stars === n).length) };
  total.favourites = favs.length;

  // Views and unique viewers per day (UTC days).
  const days = new Map<string, { views: number; devices: Set<string>; shares: number }>();
  for (const e of evs) {
    const k = e.t.slice(0, 10);
    const d = days.get(k) ?? { views: 0, devices: new Set(), shares: 0 };
    if (e.e === "card_view") { d.views++; d.devices.add(e.s); }
    if (e.e === "card_share") d.shares++;
    days.set(k, d);
  }
  const daily = [...days.entries()].sort().map(([day, d]) => ({ day, views: d.views, viewers: d.devices.size, shares: d.shares }));

  // Devices whose links brought in the most new devices (any card). Codes are random, not people.
  const children = new Map<string, Set<string>>();
  for (const e of evs) if (e.e === "card_view" && e.p && e.p !== e.s) {
    const set = children.get(e.p) ?? new Set();
    set.add(e.s);
    children.set(e.p, set);
  }
  const topSharers = [...children.entries()].map(([code, s]) => ({ code, reached: s.size })).sort((a, b) => b.reached - a.reached).slice(0, 10);

  return { since, generatedAt: new Date().toISOString(), events: evs.length, total, cards, daily, topSharers };
}
