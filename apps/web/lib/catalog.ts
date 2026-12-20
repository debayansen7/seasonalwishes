/**
 * The live cards. Each one is a self-contained HTML file in public/play/<id>.html
 * with a thumbnail (public/play/thumbs/<id>.jpg) and a download image (public/play/download/<id>.png).
 * Keep apps/api/src/cards.ts in step when adding a card.
 */
export type Occasion = "christmas" | "newyear";

export interface Card {
  id: string;
  name: string;
  occasion: Occasion;
  /** How the card opens, shown on the site. */
  reveal: string;
  /** Has a photo slot (₹199 tier). */
  photo: boolean;
  message: string;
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

export const OCCASIONS: { id: Occasion; name: string }[] = [
  { id: "christmas", name: "Christmas" },
  { id: "newyear", name: "New Year" },
];

export const getCard = (id: string) => CARDS.find((c) => c.id === id) ?? null;
export const DEFAULT_CARD_ID = "winter-village";
export const playUrl = (id: string, q = "") => `/play/${id}.html${q ? `?${q}` : ""}`;
export const thumbUrl = (id: string) => `/play/thumbs/${id}.jpg`;
export const downloadUrl = (id: string) => `/play/download/${id}.png`;

/** Cards on the new send flow (preview for approval): free send asks the sender's name + phone; paid = their name, both emails. */
export const NEW_SEND_FLOW = new Set(["winter-village"]);
