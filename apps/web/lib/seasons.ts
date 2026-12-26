/** "newyear" is a festival skin, not one of the four seasons: it takes over from winter around New Year (see NEW_YEAR_WINDOW). */
export type SeasonId = "winter" | "spring" | "summer" | "autumn" | "newyear";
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
  newyear: {
    id: "newyear", name: "New Year", hi: "Naya Saal", months: "26 Dec – 10 Jan",
    colors: { p: "#1f3a93", s: "#b7791f", a: "#ffc93c", t: "#10b39c", d: "#0b1638", bg: "#f8f5ec", bg2: "#eee6d2" },
    fx: "motes", fxColor: "#ffd76a", fxCount: 90,
    eyebrow: "2027 is almost here", h1: ["Beat the", "midnight rush."],
    festivals: ["Happy New Year 2027", "Naya Saal Mubarak", "Send love, not just a forward", "Lohri", "Makar Sankranti", "Pongal", "Republic Day"],
    tiles: [["Happy 2027", "New Year"], ["Lohri di Lakh Lakh Vadhaiyan", "Lohri"], ["Happy Pongal", "Pongal"]],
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

/** The New Year skin shows from 26 Dec to 10 Jan (India time); winter before and after. */
export const NEW_YEAR_WINDOW = { from: [11, 26], to: [0, 10] } as const;
export function isNewYearWindow(d = new Date()): boolean {
  const ist = new Date(d.getTime() + 5.5 * 3600e3);
  const m = ist.getUTCMonth(), day = ist.getUTCDate();
  return (m === NEW_YEAR_WINDOW.from[0] && day >= NEW_YEAR_WINDOW.from[1]) || (m === NEW_YEAR_WINDOW.to[0] && day <= NEW_YEAR_WINDOW.to[1]);
}

export function seasonForDate(d = new Date()): SeasonId {
  if (ONLY_SEASON === "winter" && isNewYearWindow(d)) return "newyear";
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
  const vars = Object.fromEntries([...SEASON_ORDER, "newyear" as const].map((s) => [s, seasonVars(s)]));
  return `(function(){try{var V=${JSON.stringify(vars)};var q=new URLSearchParams(location.search).get('season');var s=${JSON.stringify(ONLY_SEASON ? seasonForDate() : null)}||(V[q]?q:null);if(!s){var k=localStorage.getItem('sw.season');if(V[k])s=k}if(!s){var m=new Date().getMonth();s=(m==11||m<2)?'winter':(m<5)?'spring':(m<8)?'summer':'autumn'}var r=document.documentElement;r.dataset.season=s;r.setAttribute('style',V[s])}catch(e){}})()`;
}
