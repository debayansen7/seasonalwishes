import fs from "node:fs/promises";
import path from "node:path";
import { dbPool, parseJson } from "./db.js";

/**
 * Daily backups in DATA_DIR/backups:
 * - backups/YYYY-MM-DD/<table>.json: every sw_* table (or every *.json store file when there is no database),
 *   plus the events .ndjson files. Kept for KEEP_DAYS days.
 * - backups/photos/: a copy of every uploaded photo. Photos never change, so new ones are added and none are removed.
 * - backups/cards/: a copy of card files uploaded in admin (new or changed files are copied; none are removed).
 * Checks every hour and makes today's backup if it's missing, so a restart never skips a day.
 */
const KEEP_DAYS = 30;

export function startBackups(dataDir: string) {
  const g = globalThis as { swBackups?: boolean };
  if (g.swBackups || process.env.BACKUPS === "off") return;
  g.swBackups = true;
  const run = () => backupNow(dataDir).catch((e) => console.error("[backup] failed", e));
  setTimeout(run, 30_000).unref();
  setInterval(run, 60 * 60 * 1000).unref();
}

export async function backupNow(dataDir: string, force = false) {
  const root = path.join(dataDir, "backups");
  const day = new Date().toISOString().slice(0, 10);
  const dir = path.join(root, day);
  if (!force && (await exists(path.join(dir, "DONE")))) return null;
  const tmp = `${dir}.partial`;
  await fs.rm(tmp, { recursive: true, force: true });
  await fs.mkdir(tmp, { recursive: true });

  const counts: Record<string, number> = {};
  const pool = dbPool();
  if (pool) {
    const [tables] = await pool.query<import("mysql2/promise").RowDataPacket[]>("SHOW TABLES LIKE 'sw\\_%'");
    for (const t of tables) {
      const name = String(Object.values(t)[0]);
      const [rows] = await pool.query<import("mysql2/promise").RowDataPacket[]>(`SELECT * FROM \`${name}\``);
      const out = rows.map((r) => ({ ...r, data: parseJson(r.data) }));
      await fs.writeFile(path.join(tmp, `${name}.json`), JSON.stringify(out, null, 1));
      counts[name] = out.length;
    }
  } else {
    for (const f of await safeReaddir(dataDir)) {
      if (!f.endsWith(".json") || f === "db.json") continue;
      await fs.copyFile(path.join(dataDir, f), path.join(tmp, f));
      counts[f] = -1;
    }
  }
  // Event log files, if any (the file-based event log).
  const evDir = path.join(dataDir, "events");
  for (const f of await safeReaddir(evDir)) {
    if (!f.endsWith(".ndjson")) continue;
    await fs.mkdir(path.join(tmp, "events"), { recursive: true });
    await fs.copyFile(path.join(evDir, f), path.join(tmp, "events", f));
  }
  await fs.writeFile(path.join(tmp, "DONE"), JSON.stringify({ at: new Date().toISOString(), counts }, null, 1));
  await fs.rm(dir, { recursive: true, force: true });
  await fs.rename(tmp, dir);

  // Photos: add any not yet copied.
  const photos = path.join(dataDir, "photos");
  const photoBak = path.join(root, "photos");
  let copied = 0;
  for (const f of await safeReaddir(photos)) {
    const dst = path.join(photoBak, f);
    if (await exists(dst)) continue;
    await fs.mkdir(photoBak, { recursive: true });
    await fs.copyFile(path.join(photos, f), dst);
    copied++;
  }

  // Card files uploaded in admin (DATA_DIR/cards/<id>/...): mirror new or changed files.
  const cards = path.join(dataDir, "cards");
  const cardBak = path.join(root, "cards");
  for (const id of await safeReaddir(cards)) {
    for (const f of await safeReaddir(path.join(cards, id))) {
      const src = path.join(cards, id, f);
      const dst = path.join(cardBak, id, f);
      const [a, b] = await Promise.all([fs.stat(src).catch(() => null), fs.stat(dst).catch(() => null)]);
      if (!a?.isFile() || (b && b.size === a.size && b.mtimeMs >= a.mtimeMs)) continue;
      await fs.mkdir(path.dirname(dst), { recursive: true });
      await fs.copyFile(src, dst);
      copied++;
    }
  }

  // Drop dated folders older than KEEP_DAYS.
  const cutoff = new Date(Date.now() - KEEP_DAYS * 86400_000).toISOString().slice(0, 10);
  for (const f of await safeReaddir(root)) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(f) && f < cutoff) await fs.rm(path.join(root, f), { recursive: true, force: true });
  }
  console.log(`[backup] ${day}: ${JSON.stringify(counts)}, ${copied} new photo/card files`);
  return { day, counts, photosCopied: copied };
}

async function exists(p: string) {
  try { await fs.access(p); return true; } catch { return false; }
}

async function safeReaddir(p: string) {
  try { return await fs.readdir(p); } catch { return []; }
}
