// Load .env / .env.local from the repo root if present (Node 20.12+ has process.loadEnvFile).
import fs from "node:fs";
import path from "node:path";
for (const dir of [process.cwd(), path.resolve(process.cwd(), "../..")]) {
  for (const f of [".env.local", ".env"]) {
    const p = path.join(dir, f);
    if (fs.existsSync(p)) try { process.loadEnvFile(p); } catch { /* ignore bad file */ }
  }
}
