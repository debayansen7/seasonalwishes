/**
 * The live cards, managed in admin > Products (the API's products store). Each card is a self-contained HTML
 * file at /play/<id>.html with a thumbnail (/play/thumbs/<id>.jpg) and a download image (/play/download/<id>.png).
 * The list below is only the fallback (build time, or if the API can't be reached); setCatalog() replaces it
 * with the live list on every page render (app/layout.tsx and CatalogProvider).
 */
export type Occasion = string;

export interface Card {
  id: string;
  name: string;
  occasion: Occasion;
  /** How the card opens, shown on the site. */
  reveal: string;
  /** Has a photo slot (₹199 tier). */
  photo: boolean;
  message: string;
  occasionName?: string;
  /** Prices in paise for this card (photo null = no photo tier). */
  prices?: { name: number; photo: number | null };
}

export const CARDS: Card[] = [
  { id: "winter-village", name: "Winter Village", occasion: "christmas", reveal: "Drag or shake the snow globe", photo: false, message: "May your home be warm, your heart be full, and your Christmas glow all season long." },
  { id: "frosted-window", name: "Starring You", occasion: "christmas", reveal: "Wipe the frosted window", photo: true, message: "The brightest thing about this Christmas is you. Wishing you love, light and every happiness." },
  { id: "gilded-tree", name: "A Golden Christmas", occasion: "christmas", reveal: "Swipe the cover, the tree pops up", photo: false, message: "Wishing you a season that sparkles, and a year as precious as gold." },
  { id: "o-holy-night", name: "O Holy Night", occasion: "christmas", reveal: "Pull the cord to light the star", photo: false, message: "May the light of Christmas fill your home with peace, hope and joy." },
  { id: "sleigh-over-the-moon", name: "Christmas Magic", occasion: "christmas", reveal: "Press and hold the moon", photo: false, message: "Wishing you a Christmas full of wonder, and just a little bit of magic." },
  { id: "snowy-paws", name: "Warm Paws, Warm Hearts", occasion: "christmas", reveal: "Knock three times on the door", photo: true, message: "Sending cozy cuddles and the softest Christmas wishes, from our pack to yours." },
  { id: "midnight-city", name: "Happy New Year 2027", occasion: "newyear", reveal: "Strike the match, flick it into 2027", photo: false, message: "May 2027 light up your life like tonight's sky. Happy New Year!" },
  { id: "the-midnight-hour", name: "The Midnight Hour", occasion: "newyear", reveal: "Tear off the 31 December page", photo: false, message: "Here's to the moment it all begins again. Cheers to a golden 2027!" },
  { id: "together-2027", name: "Together into 2027", occasion: "newyear", reveal: "Pop the three gold balloons", photo: true, message: "To the people who make every year better. Here's to more memories together in 2027!" },
  { id: "utsav-new-year", name: "Naya Saal Mubarak", occasion: "newyear", reveal: "Drag the flame across the diyas", photo: true, message: "May 2027 bring light, health and happiness to your whole family." },
];

const KNOWN: Record<string, string> = { christmas: "Christmas", newyear: "New Year" };
export const occasionName = (id: string) => CARDS.find((c) => c.occasion === id && c.occasionName)?.occasionName ?? KNOWN[id] ?? id;

/** Festivals that have at least one live card, in catalog order. */
export const OCCASIONS: { id: Occasion; name: string }[] = [];
function syncOccasions() {
  const ids = [...new Set(CARDS.map((c) => c.occasion))];
  OCCASIONS.splice(0, OCCASIONS.length, ...ids.map((id) => ({ id, name: occasionName(id) })));
}
syncOccasions();

/** Swap in the live catalog. Mutates in place so every import sees it. */
export function setCatalog(list: Card[] | null | undefined) {
  if (!list?.length) return;
  CARDS.splice(0, CARDS.length, ...list);
  syncOccasions();
}

/** Festivals that are over for this year. Their cards leave the lists and the home page; their own pages, sent links and orders keep working. */
export const RESTING: Occasion[] = ["christmas"];
/** The cards to show in lists and pickers. */
export const listedCards = () => CARDS.filter((c) => !RESTING.includes(c.occasion));

export const getCard = (id: string) => CARDS.find((c) => c.id === id) ?? null;
export const DEFAULT_CARD_ID = "winter-village";
/** The first card in the lists. */
export const defaultCardId = () => listedCards()[0]?.id ?? CARDS[0]?.id ?? DEFAULT_CARD_ID;
export const playUrl = (id: string, q = "") => `/play/${id}.html${q ? `?${q}` : ""}`;
export const thumbUrl = (id: string) => `/play/thumbs/${id}.jpg`;
export const downloadUrl = (id: string) => `/play/download/${id}.png`;
