export type SeasonId = "winter" | "spring" | "summer" | "autumn";
export const SEASON_ORDER: SeasonId[] = ["winter", "spring", "summer", "autumn"];

export interface Season {
  id: SeasonId;
  name: string;
  /** Hindi name, shown in Yatra One. */
  hi: string;
  months: string;
  /** Palette: primary, secondary, accent, teal, dark ink, background, background 2. */
  colors: { p: string; s: string; a: string; t: string; d: string; bg: string; bg2: string };
  fx: "snow" | "petals" | "motes" | "leaves";
  fxColor: string;
  fxCount: number;
  eyebrow: string;
  /** Headline in two parts; the second is highlighted. */
  h1: [string, string];
  festivals: string[];
  /** Featured tiles: [card title, festival]. */
  tiles: [string, string][];
}

/** Edit seasons, festivals and copy here. */
export const SEASONS: Record<SeasonId, Season> = {
  winter: {
    id: "winter", name: "Winter", hi: "Sardi", months: "Dec – Feb",
    colors: { p: "#3d4ff0", s: "#ff3d7f", a: "#ffc93c", t: "#10b39c", d: "#141a4d", bg: "#f4f5ff", bg2: "#e7e9ff" },
    fx: "snow", fxColor: "#ffffff", fxCount: 200,
    eyebrow: "Christmas bhi, Naya Saal bhi", h1: ["Warm wishes for", "cold days."],
    festivals: ["Christmas", "New Year", "Lohri", "Makar Sankranti", "Pongal", "Republic Day", "Valentine's Day"],
    tiles: [["Merry Christmas", "Christmas"], ["Happy 2027", "New Year"], ["Lohri di Lakh Lakh Vadhaiyan", "Lohri"]],
  },
  spring: {
    id: "spring", name: "Spring", hi: "Basant", months: "Mar – May",
    colors: { p: "#ff1f7a", s: "#ff8a00", a: "#ffd23f", t: "#00b39f", d: "#4a0d33", bg: "#fff5f8", bg2: "#ffe4ee" },
    fx: "petals", fxColor: "#ffd1dc", fxCount: 110,
    eyebrow: "Holi, Eid, Easter, Baisakhi", h1: ["Rang barse,", "wishes bhi."],
    festivals: ["Holi", "Ugadi & Gudi Padwa", "Eid al-Fitr", "Easter", "Baisakhi", "Mother's Day"],
    tiles: [["Happy Holi", "Holi"], ["Eid Mubarak", "Eid al-Fitr"], ["Happy Easter", "Easter"]],
  },
  summer: {
    id: "summer", name: "Summer", hi: "Garmi", months: "Jun – Aug",
    colors: { p: "#ff6a00", s: "#0aa5c9", a: "#ffd000", t: "#16a34a", d: "#3b1a00", bg: "#fffaf0", bg2: "#ffefd1" },
    fx: "motes", fxColor: "#fff1a8", fxCount: 60,
    eyebrow: "Rakhi, Independence Day, Father's Day", h1: ["Sunny wishes,", "sweet as aam."],
    festivals: ["Father's Day", "Friendship Day", "Raksha Bandhan", "Independence Day", "Janmashtami", "Onam"],
    tiles: [["Raksha Bandhan", "Rakhi"], ["Jai Hind", "Independence Day"], ["Happy Father's Day", "Father's Day"]],
  },
  autumn: {
    id: "autumn", name: "Autumn", hi: "Tyohaar", months: "Sep – Nov",
    colors: { p: "#e2400e", s: "#b5179e", a: "#ffb703", t: "#0f8b8d", d: "#3a0b24", bg: "#fff6ea", bg2: "#ffe8cc" },
    fx: "leaves", fxColor: "#e8732c", fxCount: 45,
    eyebrow: "Navratri, Durga Puja, Diwali", h1: ["Roshni bhejo,", "pyaar bhi."],
    festivals: ["Ganesh Chaturthi", "Navratri", "Durga Puja", "Dussehra", "Diwali", "Halloween", "Thanksgiving"],
    tiles: [["Shubh Deepavali", "Diwali"], ["Subho Bijoya", "Durga Puja"], ["Happy Navratri", "Navratri"]],
  },
};

/** Season for a date: Dec–Feb winter, Mar–May spring, Jun–Aug summer, Sep–Nov autumn. */
/**
 * Lock the site to one season (no switcher, no ?season=, no saved choice). Set to null to bring back
 * the four seasonal skins and the switcher. Winter only for launch: only winter cards exist so far.
 */
export const ONLY_SEASON: SeasonId | null = "winter";

export function seasonForDate(d = new Date()): SeasonId {
  if (ONLY_SEASON) return ONLY_SEASON;
  const m = d.getMonth();
  return m === 11 || m < 2 ? "winter" : m < 5 ? "spring" : m < 8 ? "summer" : "autumn";
}

/** CSS custom properties for a season. Tailwind colours read these. */
export function seasonVars(id: SeasonId): string {
  const c = SEASONS[id].colors;
  return `--p:${c.p};--s:${c.s};--a:${c.a};--t:${c.t};--d:${c.d};--bg:${c.bg};--bg2:${c.bg2}`;
}

/**
 * Runs before first paint (inlined in <head>) so the right skin shows with no flash.
 * Order: ?season= in the URL, then the visitor's saved choice, then the month.
 */
export function seasonBootScript(): string {
  const vars = Object.fromEntries(SEASON_ORDER.map((s) => [s, seasonVars(s)]));
  return `(function(){try{var V=${JSON.stringify(vars)};var q=new URLSearchParams(location.search).get('season');var s=${JSON.stringify(ONLY_SEASON)}||(V[q]?q:null);if(!s){var k=localStorage.getItem('sw.season');if(V[k])s=k}if(!s){var m=new Date().getMonth();s=(m==11||m<2)?'winter':(m<5)?'spring':(m<8)?'summer':'autumn'}var r=document.documentElement;r.dataset.season=s;r.setAttribute('style',V[s])}catch(e){}})()`;
}
