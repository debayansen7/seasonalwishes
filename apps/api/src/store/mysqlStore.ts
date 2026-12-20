import fs from "node:fs/promises";
import path from "node:path";
import type mysql from "mysql2/promise";
import { parseJson } from "./db.js";

/**
 * A table in MySQL: `sw_<name>` (id, data JSON, created_at, updated_at). The whole record lives in `data`,
 * so new fields need no migration. Rows are cached in memory after the first load (one app process).
 * On first use, an empty table imports DATA_DIR/<name>.json and renames that file to <name>.json.migrated.
 */
export class MySqlStore<T extends { id: string }> {
  private ready: Promise<Map<string, T>> | null = null;
  readonly table: string;

  constructor(private pool: mysql.Pool, private name: string, private dataDir: string) {
    this.table = `sw_${name}`;
  }

  private load() {
    this.ready ??= this.init().catch((e) => {
      this.ready = null; // retry on the next call
      throw e;
    });
    return this.ready;
  }

  private async init() {
    await this.pool.query(
      `CREATE TABLE IF NOT EXISTS \`${this.table}\` (
        id VARCHAR(64) NOT NULL PRIMARY KEY,
        data JSON NOT NULL,
        created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
    );
    await this.migrateJson();
    const [rows] = await this.pool.query<mysql.RowDataPacket[]>(`SELECT data FROM \`${this.table}\``);
    return new Map(rows.map((r) => { const d = parseJson<T>(r.data); return [d.id, d] as [string, T]; }));
  }

  private async migrateJson() {
    const file = path.join(this.dataDir, `${this.name}.json`);
    let raw: string;
    try { raw = await fs.readFile(file, "utf8"); } catch { return; }
    const [[{ n }]] = await this.pool.query<mysql.RowDataPacket[]>(`SELECT COUNT(*) AS n FROM \`${this.table}\``) as unknown as [[{ n: number }]];
    if (Number(n) > 0) return;
    const rows = JSON.parse(raw) as T[];
    if (rows.length) {
      const conn = await this.pool.getConnection();
      try {
        await conn.beginTransaction();
        for (const r of rows) {
          const created = (r as { createdAt?: string }).createdAt;
          await conn.query(
            `INSERT INTO \`${this.table}\` (id, data, created_at) VALUES (?, ?, COALESCE(?, CURRENT_TIMESTAMP(3)))`,
            [r.id, JSON.stringify(r), created ? new Date(created) : null],
          );
        }
        await conn.commit();
      } catch (e) {
        await conn.rollback();
        throw e;
      } finally {
        conn.release();
      }
    }
    await fs.rename(file, `${file}.migrated`);
    console.log(`[store] imported ${rows.length} ${this.name} from ${file} into ${this.table}`);
  }

  async get(id: string) {
    return (await this.load()).get(id) ?? null;
  }

  async find(pred: (row: T) => boolean) {
    for (const row of (await this.load()).values()) if (pred(row)) return row;
    return null;
  }

  async list() {
    return [...(await this.load()).values()];
  }

  async put(row: T) {
    const cache = await this.load();
    await this.pool.query(
      `INSERT INTO \`${this.table}\` (id, data) VALUES (?, ?) ON DUPLICATE KEY UPDATE data = VALUES(data)`,
      [row.id, JSON.stringify(row)],
    );
    cache.set(row.id, row);
    return row;
  }
}
