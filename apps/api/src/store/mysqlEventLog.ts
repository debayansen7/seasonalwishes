import fs from "node:fs/promises";
import path from "node:path";
import type mysql from "mysql2/promise";
import { parseJson } from "./db.js";

/** Minimum shape of a card event: ISO time, event name, card id. Other keys are stored as-is. */
export interface EventLike { t: string; e: string; c: string }

/**
 * Append-only card events in MySQL (`sw_events`, indexed by time and card). Same add()/all() as the file EventLog.
 * On first use an empty table imports DATA_DIR/events/*.ndjson; the files are left in place.
 */
export class MySqlEventLog<E extends EventLike> {
  private rows: Promise<E[]> | null = null;

  constructor(private pool: mysql.Pool, private dir: string) {}

  all(): Promise<E[]> {
    this.rows ??= this.init().catch((e) => {
      this.rows = null;
      throw e;
    });
    return this.rows;
  }

  private async init() {
    await this.pool.query(
      `CREATE TABLE IF NOT EXISTS sw_events (
        seq BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        t DATETIME(3) NOT NULL,
        e VARCHAR(64) NOT NULL,
        c VARCHAR(64) NOT NULL,
        data JSON NOT NULL,
        INDEX idx_t (t),
        INDEX idx_c_t (c, t)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
    );
    const [[{ n }]] = await this.pool.query<mysql.RowDataPacket[]>("SELECT COUNT(*) AS n FROM sw_events") as unknown as [[{ n: number }]];
    if (Number(n) === 0) await this.importFiles();
    const [rows] = await this.pool.query<mysql.RowDataPacket[]>("SELECT data FROM sw_events ORDER BY seq");
    return rows.map((r) => parseJson<E>(r.data));
  }

  private async importFiles() {
    let files: string[] = [];
    try { files = (await fs.readdir(this.dir)).filter((f) => f.endsWith(".ndjson")).sort(); } catch { return; }
    let count = 0;
    for (const f of files) {
      const text = await fs.readFile(path.join(this.dir, f), "utf8");
      for (const line of text.split("\n")) {
        if (!line) continue;
        try { await this.insert(JSON.parse(line)); count++; } catch { /* skip a torn line */ }
      }
    }
    if (count) console.log(`[store] imported ${count} events from ${this.dir}`);
  }

  private insert(ev: E) {
    return this.pool.query("INSERT INTO sw_events (t, e, c, data) VALUES (?, ?, ?, ?)", [new Date(ev.t), ev.e, ev.c, JSON.stringify(ev)]);
  }

  async add(ev: E) {
    const rows = await this.all();
    await this.insert(ev);
    rows.push(ev);
  }
}
