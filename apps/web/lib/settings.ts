/** Product switches. Change here, nothing else needs editing. */
export const SETTINGS = {
  /** Fallback price labels if the API can't be reached. The API (apps/api/src/config.ts) is the source of truth. */
  prices: { name: "₹99", photo: "₹199" } as Record<Tier, string>,
  siteName: "SeasonalWishes",
  instagram: "https://instagram.com/seasonalwishes.india",
  /** Facebook page URL. Empty = no link shown. */
  facebook: "https://www.facebook.com/profile.php?id=61598205531407",
  /** YouTube channel URL. Empty = no link shown. */
  youtube: "https://www.youtube.com/@SeasonalWishes",
  /** WhatsApp Business number, digits only with country code (e.g. 919812345678). Empty = no chat link shown. */
  whatsapp: "919073666374",
  contactEmail: "seasonalwishesadmin@gmail.com",
  /** Google Analytics 4 measurement ID (public, not a secret). NEXT_PUBLIC_GA_ID overrides it. */
  gaId: "G-S4MJDX90E7",
  /** Paid personalisation (₹99 / ₹199). Off until Razorpay approves the account: hides every Personalise button and closes /make. */
  paidOpen: true,
  /** Shown on the legal and contact pages (needed for Razorpay). */
  operator: {
    name: "Debayan Sen",
    phone: "+91 90736 66374",
    phoneTel: "+919073666374",
    address: "AE302, Sector-1, Salt Lake, Kolkata 700064, West Bengal, India",
  },
};

export type Tier = "name" | "photo";

/**
 * New Year offer: adding a name is free on every card until this time (India); photo cards keep their price.
 * Must match FREE_NAMES_UNTIL in apps/api/src/config.ts, which is what actually charges.
 */
export const FREE_NAMES_UNTIL = Date.parse("2027-01-10T23:59:59+05:30");
export const freeNames = () => Date.now() < FREE_NAMES_UNTIL;
/** New Year offer price for photo cards, in rupees. Must match PHOTO_OFFER in apps/api/src/config.ts. */
export const PHOTO_OFFER = { rupees: 95, until: FREE_NAMES_UNTIL };
export const photoOffer = () => Date.now() < PHOTO_OFFER.until;
export const photoRupees = () => (photoOffer() ? PHOTO_OFFER.rupees : 199);
/** Fallback labels with the offer applied. */
export const fallbackPrices = (): Record<Tier, string> => ({ ...SETTINGS.prices, ...(freeNames() ? { name: "Free" } : {}), photo: `₹${photoRupees()}` });
