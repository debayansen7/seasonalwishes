/**
 * Product switches. Change here, nothing else needs editing.
 */
export const SETTINGS = {
  /**
   * Which free actions need an email address:
   * "downloads"  = image and video downloads only; WhatsApp link and copy link stay free (recommended).
   * "everything" = every free share action.
   */
  emailGate: "downloads" as "downloads" | "everything",
  /** Fallback prices if the API can't be reached. The API (apps/api/src/config.ts) is the source of truth. */
  prices: { INR: "₹199", USD: "$2.99" } as Record<"INR" | "USD", string>,
  siteName: "SeasonalWishes",
  instagram: "https://instagram.com/",
  contactEmail: "hello@example.com",
};

export type Currency = "INR" | "USD";
