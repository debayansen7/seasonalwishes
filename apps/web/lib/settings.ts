/** Product switches. Change here, nothing else needs editing. */
export const SETTINGS = {
  /** Fallback price labels if the API can't be reached. The API (apps/api/src/config.ts) is the source of truth. */
  prices: { name: "₹99", photo: "₹199" } as Record<Tier, string>,
  siteName: "SeasonalWishes",
  instagram: "https://instagram.com/",
  contactEmail: "seasonalwishesadmin@gmail.com",
};

export type Tier = "name" | "photo";
