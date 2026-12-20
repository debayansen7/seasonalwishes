const get = (k: string) => {
  try { return localStorage.getItem(k); } catch { return null; }
};
const set = (k: string, v: string | null) => {
  try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* private mode */ }
};

export const prefs = {
  email: () => get("sw.email"),
  setEmail: (v: string | null) => set("sw.email", v),
  sender: (): { name: string; phone: string } | null => { try { return JSON.parse(get("sw.sender") ?? "null"); } catch { return null; } },
  setSender: (v: { name: string; phone: string }) => set("sw.sender", JSON.stringify(v)),
  /** Paid order ids made on this device, newest first, so people can find their links again. */
  orders: (): string[] => { try { return JSON.parse(get("sw.orders") ?? "[]"); } catch { return []; } },
  addOrder: (id: string) => set("sw.orders", JSON.stringify([id, ...prefs.orders().filter((x) => x !== id)].slice(0, 20))),
};
