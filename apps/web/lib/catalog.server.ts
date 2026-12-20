import { setCatalog, type Card } from "./catalog";

/**
 * Loads the live catalog from the API. In production the API runs in the same process (server.ts sets
 * globalThis.swCatalog); in split dev mode it's fetched. Falls back to the built-in list on any error.
 */
export async function loadCatalog(): Promise<Card[] | null> {
  try {
    const inProc = (globalThis as { swCatalog?: () => Promise<Card[]> }).swCatalog;
    const list = inProc
      ? await inProc()
      : process.env.API_URL
        ? ((await (await fetch(`${process.env.API_URL}/api/products`, { cache: "no-store", signal: AbortSignal.timeout(2000) })).json()) as { products: Card[] }).products
        : null;
    setCatalog(list);
    return list;
  } catch {
    return null;
  }
}
