import { config } from "../config.js";
import { JsonStore } from "./jsonStore.js";
import { dbPool } from "./db.js";
import { MySqlStore } from "./mysqlStore.js";

/** One table of records keyed by id. JsonStore (local dev) and MySqlStore (live) both implement it. */
export interface Store<T extends { id: string }> {
  get(id: string): Promise<T | null>;
  find(pred: (row: T) => boolean): Promise<T | null>;
  list(): Promise<T[]>;
  put(row: T): Promise<T>;
}

const opened = new Map<string, Store<{ id: string }>>();

/**
 * Open a named table. Uses MySQL when a database is configured (DB_* env or DATA_DIR/db.json),
 * otherwise a JSON file in DATA_DIR. The same name always returns the same store.
 */
export function openStore<T extends { id: string }>(name: string): Store<T> {
  if (!/^[a-z][a-z0-9_]{0,40}$/.test(name)) throw new Error(`Bad store name: ${name}`);
  let s = opened.get(name);
  if (!s) {
    const pool = dbPool();
    s = pool ? new MySqlStore<{ id: string }>(pool, name, config.dataDir) : new JsonStore<{ id: string }>(config.dataDir, name);
    opened.set(name, s);
  }
  return s as unknown as Store<T>;
}

export function storageKind() {
  return dbPool() ? "mysql" : "json";
}
