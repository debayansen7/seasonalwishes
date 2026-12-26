import { DEFAULT_HOME, type HomeLayout } from "./homeLayout";

/** Reads the homepage layout from the API in the same process (or API_URL in split dev). Falls back to the default. */
export async function loadHomeLayout(): Promise<HomeLayout> {
  try {
    const inProc = (globalThis as { swHome?: () => Promise<HomeLayout> }).swHome;
    const l = inProc
      ? await inProc()
      : process.env.API_URL
        ? ((await (await fetch(`${process.env.API_URL}/api/home`, { cache: "no-store", signal: AbortSignal.timeout(2000) })).json()) as HomeLayout)
        : null;
    return l?.sections?.length ? { sections: l.sections, hero: { ...DEFAULT_HOME.hero, ...l.hero } } : DEFAULT_HOME;
  } catch {
    return DEFAULT_HOME;
  }
}
