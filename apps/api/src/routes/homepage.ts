import express, { Router, type Request, type Response, type NextFunction } from "express";
import { z } from "zod";
import { openStore } from "../store/store.js";
import { isAdmin, limit } from "./insights.js";

/**
 * Homepage layout (admin > Homepage): which sections show, in what order, and the hero text.
 * Saved in the "settings" store under id "home". Changes show on the next page load, no deploy needed.
 */
export const SECTION_IDS = ["hero", "photo", "cards", "steps", "pricing", "everyone", "faq", "next"] as const;
export type SectionId = (typeof SECTION_IDS)[number];

export interface HomeLayout {
  id: "home";
  sections: { id: SectionId; on: boolean }[];
  hero: { title: string; sub: string; line: string };
  updatedAt?: string;
}

export const DEFAULT_HOME: HomeLayout = {
  id: "home",
  sections: SECTION_IDS.map((id) => ({ id, on: true })),
  hero: {
    title: "Happy New Year",
    sub: "is coming.",
    line: "Beat the midnight rush. Send your loved ones a New Year card that plays on their phone, no app needed. Free on WhatsApp.",
  },
};

const schema = z.object({
  sections: z.array(z.object({ id: z.enum(SECTION_IDS), on: z.boolean() })).min(1).max(SECTION_IDS.length),
  hero: z.object({
    title: z.string().trim().min(1).max(40),
    sub: z.string().trim().max(40),
    line: z.string().trim().max(220),
  }),
});

/** Fills in sections that a saved layout doesn't name yet (new kinds added in later releases), switched on, at the end. */
function complete(l: HomeLayout): HomeLayout {
  const seen = new Set<string>();
  const sections = l.sections.filter((s) => SECTION_IDS.includes(s.id) && !seen.has(s.id) && seen.add(s.id));
  for (const id of SECTION_IDS) if (!seen.has(id)) sections.push({ id, on: true });
  return { ...DEFAULT_HOME, ...l, hero: { ...DEFAULT_HOME.hero, ...l.hero }, sections };
}

const wrap =
  (fn: (req: Request, res: Response) => Promise<unknown>) =>
  (req: Request, res: Response, next: NextFunction) =>
    fn(req, res).catch(next);

export function homepage() {
  const store = openStore<HomeLayout>("settings");
  const read = async () => complete((await store.get("home")) ?? DEFAULT_HOME);
  // Server-rendered pages in the same process read it without an HTTP call.
  (globalThis as { swHome?: () => Promise<HomeLayout> }).swHome = read;

  const r = Router();
  r.get("/home", wrap(async (_req, res) => {
    res.set("cache-control", "public, max-age=30");
    res.json(await read());
  }));
  r.get("/admin/home", wrap(async (req, res) => {
    if (!isAdmin(req)) return res.status(401).json({ error: "Sign in first." });
    res.set("cache-control", "no-store");
    res.json({ layout: await read(), defaults: DEFAULT_HOME });
  }));
  r.post("/admin/home", limit(30, 60_000), express.json(), wrap(async (req, res) => {
    if (!isAdmin(req)) return res.status(401).json({ error: "Sign in first." });
    const p = schema.safeParse(req.body);
    if (!p.success) return res.status(400).json({ error: "Check the fields: the headline is needed, the line under it is 220 characters at most." });
    const saved = await store.put(complete({ id: "home", ...p.data, updatedAt: new Date().toISOString() }));
    res.json({ ok: true, layout: saved });
  }));
  return r;
}
