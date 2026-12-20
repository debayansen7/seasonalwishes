import type { NextConfig } from "next";
import fs from "node:fs";
import path from "node:path";

// One .env.local at the repo root serves both the website and the API.
for (const f of [".env.local", ".env"]) {
  const p = path.resolve(__dirname, "../..", f);
  if (fs.existsSync(p)) try { process.loadEnvFile(p); } catch { /* ignore */ }
}

const API_URL = process.env.API_URL ?? "http://localhost:4000";

const nextConfig: NextConfig = {
  // Shared hosting (Hostinger) blocks the loopback sockets Turbopack uses for PostCSS workers.
  // Shared hosting: keep the build to 2 worker processes so it stays inside the plan's CPU/process limits.
  experimental: { turbopackPluginRuntimeStrategy: "workerThreads", cpus: 2 },
  // In development the API runs separately on :4000. In production server.ts serves /api itself.
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API_URL}/api/:path*` }];
  },
  async headers() {
    return [{ source: "/play/:file*.html", headers: [{ key: "cache-control", value: "public, max-age=600" }] }];
  },
};

export default nextConfig;
