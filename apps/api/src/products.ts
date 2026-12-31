import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { CARDS } from "./cards.js";
import { PHOTO_OFFER, TIERS, config, freeNames, photoOffer, type Tier } from "./config.js";

/**
 * A card for sale. The card itself is an HTML file: built-in ones ship in apps/web/public/play,
 * new or replaced ones are uploaded in admin > Products and kept in DATA_DIR/cards/<id>/.
 */
export interface Product {
  id: string;
  name: string;
  /** Festival slug: christmas, newyear, diwali, valentines ... */
  occasion: string;
  /** How the card opens, shown on the site. */
  reveal: string;
  /** Default message on the card. */
  message: string;
  /** Has a photo slot (offers the photo tier). */
  photo: boolean;
  /** Set once when a later release gave this card its photo slot, so turning it off in admin sticks. */
  photoSince?: string;
  /** Prices in paise for this card. Missing = the site-wide price in config.ts. */
  prices: Partial<Record<Tier, number>>;
  /** live = on the site and on sale. hidden = off the site, old links keep working. draft = being set up. */
  status: "live" | "hidden" | "draft";
  /** Lower comes first. */
  sort: number;
  createdAt: string;
  updatedAt: string;
}

export const OCCASION_NAMES: Record<string, string> = {
  christmas: "Christmas", newyear: "New Year", diwali: "Diwali", holi: "Holi", valentines: "Valentine's Day", birthday: "Birthday",
  rakhi: "Raksha Bandhan", eid: "Eid", mothersday: "Mother's Day", fathersday: "Father's Day", anniversary: "Anniversary",
};

const t0 = "2026-12-20T00:00:00.000Z";
const seed = (sort: number, id: string, name: string, occasion: string, reveal: string, photo: boolean, message: string): Product =>
  ({ id, name, occasion, reveal, message, photo, prices: {}, status: "live", sort, createdAt: t0, updatedAt: t0 });

/** The 10 launch cards, written into the store the first time it is empty. */
export const SEED: Product[] = [
  seed(10, "winter-village", "Winter Village", "christmas", "Drag or shake the snow globe", false, "May your home be warm, your heart be full, and your Christmas glow all season long."),
  seed(20, "frosted-window", "Starring You", "christmas", "Wipe the frosted window", true, "The brightest thing about this Christmas is you. Wishing you love, light and every happiness."),
  seed(30, "gilded-tree", "A Golden Christmas", "christmas", "Swipe the cover, the tree pops up", false, "Wishing you a season that sparkles, and a year as precious as gold."),
  seed(40, "o-holy-night", "O Holy Night", "christmas", "Pull the cord to light the star", false, "May the light of Christmas fill your home with peace, hope and joy."),
  seed(50, "sleigh-over-the-moon", "Christmas Magic", "christmas", "Press and hold the moon", false, "Wishing you a Christmas full of wonder, and just a little bit of magic."),
  seed(60, "snowy-paws", "Warm Paws, Warm Hearts", "christmas", "Knock three times on the door", true, "Sending cozy cuddles and the softest Christmas wishes, from our pack to yours."),
  seed(70, "midnight-city", "Happy New Year 2027", "newyear", "Strike the match, flick it into 2027", false, "May 2027 light up your life like tonight's sky. Happy New Year!"),
  seed(80, "the-midnight-hour", "The Midnight Hour", "newyear", "Tear off the 31 December page", false, "Here's to the moment it all begins again. Cheers to a golden 2027!"),
  seed(90, "together-2027", "Together into 2027", "newyear", "Pop the three gold balloons", true, "To the people who make every year better. Here's to more memories together in 2027!"),
  seed(100, "utsav-new-year", "Naya Saal Mubarak", "newyear", "Drag the flame across the diyas", true, "May 2027 bring light, health and happiness to your whole family."),
];

/** Cards added after launch (26 Dec New Year set). Each is written into the store once, only if its id is missing, so admin edits always win. */
export const ADDED: Product[] = [
  seed(1, "letter-from-home", "A Letter from Home", "newyear", "Tap the envelope to open it, tap again to read the letter", false, "Wherever you are this New Year, home is thinking of you. Happy New Year 2027!"),
  seed(2, "cheers-to-2027", "Cheers to 2027", "newyear", "Pull the ribbon to pop the cork", false, "Here’s to more laughter, better days and the people who make them golden. Cheers to 2027!"),
  seed(3, "door-to-2027", "The Door to 2027", "newyear", "Knock on the door", false, "A new door, a new year. May everything good be waiting on the other side. Happy New Year!"),
  seed(4, "make-a-wish", "Make a Wish", "newyear", "Press and hold the star, make a wish", false, "Close your eyes and wish big. May every star in 2027 shine your way. Happy New Year!"),
  seed(5, "golden-globe-2027", "A Golden 2027", "newyear", "Shake the gold glitter globe", false, "Shake off 2026 and let 2027 sparkle. Wishing you a dazzling New Year!"),
  seed(6, "a-fresh-page", "A Fresh Page", "newyear", "Swipe the cover open", false, "A whole new year of blank pages. Write something beautiful. Happy New Year 2027!"),
  seed(7, "family-to-yours", "From Our Family to Yours", "newyear", "Wipe the dust off the frame", true, "From all of us to all of you: a year full of togetherness. Happy New Year 2027!"),
  seed(8, "light-up-our-home", "Light Up Our Home", "newyear", "Drag the flame across the diyas", false, "May every corner of your home glow with health, laughter and love this year. Happy New Year!"),
  seed(9, "dinner-is-served", "Dinner Is Served", "newyear", "Tap each dish to lift the lid", false, "Here’s to more Sunday lunches, second helpings and full tables in 2027. Happy New Year, family!"),
  seed(10, "blessings-for-2027", "Blessings for 2027", "newyear", "Press and hold the doors", false, "May the elders’ blessings and the little ones’ laughter fill your home. Happy 2027!"),
  // 30 Dec: Midnight Train first, Last Light second.
  seed(0, "midnight-train", "The Midnight Train to 2027", "newyear", "Tap to punch your ticket", false, "I saved you the window seat. The last train to 2027 leaves at midnight. Happy New Year!"),
  seed(0.5, "last-light", "The Last Light of 2026", "newyear", "Carry the last light of 2026 across to 2027", false, "May the last light of 2026 carry you safely into a bright 2027. Happy New Year!"),
];

const rupees = z.number().min(1).max(100000).transform((r) => Math.round(r * 100));
export const productInput = z.object({
  name: z.string().trim().min(2).max(60),
  occasion: z.string().trim().toLowerCase().regex(/^[a-z0-9-]{2,30}$/, "Festival: lowercase letters, e.g. diwali"),
  reveal: z.string().trim().max(80).default(""),
  message: z.string().trim().max(240).default(""),
  photo: z.boolean(),
  priceName: rupees.nullable().optional(),
  pricePhoto: rupees.nullable().optional(),
  status: z.enum(["live", "hidden", "draft"]),
  sort: z.number().min(0).max(100000).default(1000),
});
export const productId = z.string().regex(/^[a-z0-9][a-z0-9-]{1,39}$/, "Id: lowercase letters, numbers and dashes, e.g. diwali-diyas");

/** The three files a card needs. */
export const FILES = {
  html: { name: "card.html", public: (id: string) => `play/${id}.html`, types: ["text/html"], max: 3 * 1024 * 1024 },
  thumb: { name: "thumb.jpg", public: (id: string) => `play/thumbs/${id}.jpg`, types: ["image/jpeg"], max: 2 * 1024 * 1024 },
  download: { name: "download.png", public: (id: string) => `play/download/${id}.png`, types: ["image/png"], max: 15 * 1024 * 1024 },
} as const;
export type FileKind = keyof typeof FILES;

const uploadDir = (id: string) => path.join(config.dataDir, "cards", id);
const builtinDir = path.resolve(process.cwd(), process.cwd().endsWith(path.join("apps", "api")) ? "../web/public" : "apps/web/public");

/** Uploaded file first, then the built-in one in public/. */
export function cardFile(id: string, kind: FileKind): string | null {
  const up = path.join(uploadDir(id), FILES[kind].name);
  if (fs.existsSync(up)) return up;
  const builtin = path.join(builtinDir, FILES[kind].public(id));
  return fs.existsSync(builtin) ? builtin : null;
}

/** The admin-uploaded copy only (null when the card uses its built-in file). */
export function uploadedFile(id: string, kind: FileKind): string | null {
  const up = path.join(uploadDir(id), FILES[kind].name);
  return fs.existsSync(up) ? up : null;
}

export async function saveCardFile(id: string, kind: FileKind, data: Buffer) {
  await fsp.mkdir(uploadDir(id), { recursive: true });
  const file = path.join(uploadDir(id), FILES[kind].name);
  await fsp.writeFile(`${file}.tmp`, data);
  await fsp.rename(`${file}.tmp`, file);
}

/** Checks the bytes really are what the slot expects (not just the file name). */
export function sniff(kind: FileKind, b: Buffer): boolean {
  if (kind === "thumb") return b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
  if (kind === "download") return b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  return /<html|<!doctype html/i.test(b.subarray(0, 2048).toString("utf8"));
}

interface ProductStore { list(): Promise<Product[]>; put(row: Product): Promise<Product>; get(id: string): Promise<Product | null> }

/** Keeps CARDS (used by checkout, emails and stats) in step with the store. */
export class Catalog {
  private ready: Promise<void> | null = null;
  constructor(public store: ProductStore) {}

  init() {
    this.ready ??= (async () => {
      const rows = await this.store.list();
      if (!rows.length) for (const p of SEED) await this.store.put(p);
      const have = new Set((rows.length ? rows : SEED).map((p) => p.id));
      for (const p of ADDED) if (!have.has(p.id)) await this.store.put(p);
      // 30 Dec: the Blessings hint said "hold the lamp" while the lamp is hidden behind the doors.
      const bl = await this.store.get("blessings-for-2027");
      if (bl?.reveal === "Press and hold the lamp") await this.store.put({ ...bl, reveal: "Press and hold the doors", updatedAt: new Date().toISOString() });
      // 31 Dec: these three gained a photo slot. Switched on once; after that admin decides.
      for (const id of ["midnight-train", "last-light", "letter-from-home"]) {
        const p = await this.store.get(id);
        if (p && !p.photoSince) await this.store.put({ ...p, photo: true, photoSince: "2026-12-31", updatedAt: new Date().toISOString() });
      }
      await this.sync();
    })().catch((e) => { this.ready = null; throw e; });
    return this.ready;
  }

  async sync() {
    const rows = await this.store.list();
    for (const k of Object.keys(CARDS)) delete CARDS[k];
    for (const p of rows.sort(bySort)) CARDS[p.id] = { name: p.name, photo: p.photo, live: p.status === "live" };
  }

  async all() { await this.init(); return (await this.store.list()).sort(bySort); }
  async live() { return (await this.all()).filter((p) => p.status === "live"); }
  async get(id: string) { await this.init(); return this.store.get(id); }

  /** What this card costs, in paise. */
  async price(id: string, tier: Tier) {
    const p = await this.get(id);
    if (tier === "name" && freeNames()) return 0;
    if (tier === "photo" && photoOffer()) return PHOTO_OFFER.amount;
    return p?.prices?.[tier] ?? TIERS[tier].amount;
  }

  /** Rewrite sort numbers so cards show in this order. */
  async reorder(ids: string[]) {
    await this.init();
    const now = new Date().toISOString();
    for (const [i, id] of ids.entries()) {
      const p = await this.store.get(id);
      if (p && p.sort !== (i + 1) * 10) await this.store.put({ ...p, sort: (i + 1) * 10, updatedAt: now });
    }
    await this.sync();
  }

  async save(p: Product) {
    await this.store.put(p);
    await this.sync();
    return p;
  }
}

const bySort = (a: Product, b: Product) => a.sort - b.sort || a.name.localeCompare(b.name);

/** What the website needs about a card (no internal fields). */
export const publicProduct = (p: Product) => ({
  id: p.id, name: p.name, occasion: p.occasion, occasionName: OCCASION_NAMES[p.occasion] ?? p.occasion.replace(/(^|-)(\w)/g, (_, s, c) => (s ? " " : "") + c.toUpperCase()),
  reveal: p.reveal, message: p.message, photo: p.photo,
  prices: { name: freeNames() ? 0 : p.prices.name ?? TIERS.name.amount, photo: p.photo ? (photoOffer() ? PHOTO_OFFER.amount : p.prices.photo ?? TIERS.photo.amount) : null },
});
