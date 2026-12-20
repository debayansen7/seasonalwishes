import maxmind, { type Reader } from "maxmind";
import { createRequire } from "node:module";
import net from "node:net";
import path from "node:path";

/**
 * Where a visitor is, from their IP, looked up on this server (no third-party call, the IP is never stored).
 * Data: GeoLite2 City by MaxMind via @ip-location-db/geolite2-city-mmdb (update the package now and then).
 * A CDN country header (Cloudflare cf-ipcountry and similar) wins for the country when present.
 */
export interface Geo { country: string | null; region: string | null; city: string | null }

interface Rec { country_code?: string; state1?: string; city?: string; [k: string]: unknown }

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let readers: Promise<{ v4: Reader<any>; v6: Reader<any> } | null> | null = null;

function load() {
  if (process.env.GEOIP_DISABLE === "1") return Promise.resolve(null);
  readers ??= (async () => {
    try {
      const require = createRequire(import.meta.url);
      const dir = path.dirname(require.resolve("@ip-location-db/geolite2-city-mmdb/package.json"));
      const [v4, v6] = await Promise.all([
        maxmind.open<any>(path.join(dir, "geolite2-city-ipv4.mmdb")),
        maxmind.open<any>(path.join(dir, "geolite2-city-ipv6.mmdb")),
      ]);
      return { v4, v6 };
    } catch (e) {
      console.warn("[geo] lookup off:", (e as Error).message);
      return null;
    }
  })();
  return readers;
}

const cache = new Map<string, Geo>();
const isPrivate = (ip: string) => /^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|::1$|fc|fd|fe80)/i.test(ip);

export async function lookup(rawIp: string | undefined, headerCountry?: string | null): Promise<Geo> {
  const ip = (rawIp ?? "").replace(/^::ffff:/, "");
  const hc = headerCountry && /^[A-Z]{2}$/i.test(headerCountry) && headerCountry.toUpperCase() !== "XX" ? headerCountry.toUpperCase() : null;
  if (!ip || !net.isIP(ip)) return { country: hc, region: null, city: null };
  if (isPrivate(ip)) return { country: hc ?? "LOCAL", region: null, city: null };
  const hit = cache.get(ip);
  if (hit) return hit;
  const r = await load();
  const rec = (r ? (net.isIPv4(ip) ? r.v4 : r.v6).get(ip) : null) as Rec | null;
  const g: Geo = { country: hc ?? rec?.country_code ?? null, region: rec?.state1 || null, city: rec?.city || null };
  if (cache.size > 5000) cache.clear();
  cache.set(ip, g);
  return g;
}
