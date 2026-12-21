/** Product switches. Change here, nothing else needs editing. */
export const SETTINGS = {
  /** Fallback price labels if the API can't be reached. The API (apps/api/src/config.ts) is the source of truth. */
  prices: { name: "₹99", photo: "₹199" } as Record<Tier, string>,
  siteName: "SeasonalWishes",
  instagram: "https://instagram.com/seasonalwishes.india",
  contactEmail: "seasonalwishesadmin@gmail.com",
  /** Google Analytics 4 measurement ID (public, not a secret). NEXT_PUBLIC_GA_ID overrides it. */
  gaId: "G-SL0X0B95JL",
  /** Paid personalisation (₹99 / ₹199). Off until Razorpay approves the account: hides every Personalise button and closes /make. */
  paidOpen: false,
  /** Shown on the legal and contact pages (needed for Razorpay). */
  operator: {
    name: "Debayan Sen",
    phone: "+91 90736 66374",
    phoneTel: "+919073666374",
    address: "AE302, Sector-1, Salt Lake, Kolkata 700064, West Bengal, India",
  },
};

export type Tier = "name" | "photo";
