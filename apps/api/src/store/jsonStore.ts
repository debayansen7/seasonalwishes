import fs from "node:fs/promises";
import path from "node:path";

/**
 * Tiny JSON-file store for beta and local development.
 * Swap for Postgres/Supabase later by implementing the same methods.
 */
export class JsonStore<T extends { id: string }> {
  private cache: Map<string, T> | null = null;
  private writing: Promise<void> = Promise.resolve();

  constructor(private dir: string, private name: string) {}

  private get file() {
    return path.join(this.dir, `${this.name}.json`);
  }

  private async load(): Promise<Map<string, T>> {
    if (this.cache) return this.cache;
    try {
      const raw = await fs.readFile(this.file, "utf8");
      const rows = JSON.parse(raw) as T[];
      this.cache = new Map(rows.map((r) => [r.id, r]));
    } catch {
      this.cache = new Map();
    }
    return this.cache;
  }

  private async flush() {
    const rows = [...(await this.load()).values()];
    this.writing = this.writing.then(async () => {
      await fs.mkdir(this.dir, { recursive: true });
      const tmp = `${this.file}.tmp`;
      await fs.writeFile(tmp, JSON.stringify(rows, null, 2));
      await fs.rename(tmp, this.file);
    });
    await this.writing;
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
    (await this.load()).set(row.id, row);
    await this.flush();
    return row;
  }
}
