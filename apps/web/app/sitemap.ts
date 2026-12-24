import type { MetadataRoute } from "next";
import { CARDS } from "@/lib/catalog";
import { loadCatalog } from "@/lib/catalog.server";
import { WISH_PAGES } from "@/lib/wishes";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await loadCatalog();
  const base = (process.env.SITE_URL ?? "https://seasonalwishes.com").replace(/\/$/, "");
  const paths = ["/", "/cards", ...WISH_PAGES.map((p) => `/wishes/${p.slug}`), ...CARDS.map((c) => `/cards/${c.id}`), "/faq", "/contact", "/terms", "/privacy", "/refunds", "/shipping"];
  return paths.map((p) => ({ url: `${base}${p}` }));
}
