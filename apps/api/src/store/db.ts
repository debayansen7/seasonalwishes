import fs from "node:fs";
import path from "node:path";
import mysql from "mysql2/promise";
import { config } from "../config.js";

export interface DbConfig { host: string; port: number; user: string; password: string; database: string }

/** DB_HOST/DB_USER/DB_PASSWORD/DB_NAME (+DB_PORT) env, or DATA_DIR/db.json. Null means use JSON files. */
export function dbConfig(): DbConfig | null {
  const e = process.env;
  if (e.DB_HOST && e.DB_USER && e.DB_PASSWORD && e.DB_NAME) {
    return { host: e.DB_HOST, port: Number(e.DB_PORT || 3306), user: e.DB_USER, password: e.DB_PASSWORD, database: e.DB_NAME };
  }
  const file = path.join(config.dataDir, "db.json");
  if (fs.existsSync(file)) {
    const j = JSON.parse(fs.readFileSync(file, "utf8")) as Partial<DbConfig>;
    if (j.host && j.user && j.password && j.database) return { host: j.host, port: Number(j.port || 3306), user: j.user, password: j.password, database: j.database };
  }
  return null;
}

let pool: mysql.Pool | null | undefined;

export function dbPool(): mysql.Pool | null {
  if (pool !== undefined) return pool;
  const c = dbConfig();
  pool = c
    ? mysql.createPool({ ...c, connectionLimit: 5, waitForConnections: true, charset: "utf8mb4", timezone: "Z", dateStrings: true, enableKeepAlive: true })
    : null;
  return pool;
}

/** MariaDB returns JSON columns as text, MySQL as objects. */
export function parseJson<T>(v: unknown): T {
  return (typeof v === "string" ? JSON.parse(v) : v) as T;
}
