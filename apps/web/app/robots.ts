import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = (process.env.SITE_URL ?? "https://seasonalwishes.com").replace(/\/$/, "");
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/w/", "/order/", "/make"] },
    sitemap: `${base}/sitemap.xml`,
  };
}
