const get = (k: string) => {
  try { return localStorage.getItem(k); } catch { return null; }
};
const set = (k: string, v: string | null) => {
  try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* private mode */ }
};

export const prefs = {
  email: () => get("sw.email"),
  setEmail: (v: string | null) => set("sw.email", v),
  currency: () => get("sw.currency") as "INR" | "USD" | null,
  setCurrency: (v: "INR" | "USD") => set("sw.currency", v),
  /** Small JPEG of the buyer's face, kept on this device only, keyed by order. */
  face: (orderId: string) => get(`sw.face.${orderId}`),
  setFace: (orderId: string, dataUrl: string) => set(`sw.face.${orderId}`, dataUrl),
};
