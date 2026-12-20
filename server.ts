/**
 * Production server: one Node process serves the website (Next.js) and the API (Express) on one port.
 * Hostinger (or any Node host): build with `npm run build`, start with `npm start`. Set env vars from .env.example.
 */
import "./apps/api/src/env.ts";
import express from "express";
import next from "next";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dev = process.argv.includes("--dev");
if (!dev) (process.env as Record<string, string>).NODE_ENV = "production";
const port = Number(process.env.PORT ?? 3000);
process.env.API_URL = `http://127.0.0.1:${port}`;

const root = path.dirname(fileURLToPath(import.meta.url));
const { createApi } = await import("./apps/api/src/app.ts");
const web = next({ dev, dir: path.join(root, "apps/web") });
const handle = web.getRequestHandler();
await web.prepare();

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use("/api", createApi());
// Cards added or replaced in admin > Products (files in DATA_DIR/cards) before the built-in ones.
const { playFiles } = await import("./apps/api/src/routes/products.ts");
app.use(playFiles());
app.all("/{*path}", (req, res) => handle(req, res));
app.listen(port, () => console.log(`SeasonalWishes on http://localhost:${port}${dev ? " (dev)" : ""}`));
