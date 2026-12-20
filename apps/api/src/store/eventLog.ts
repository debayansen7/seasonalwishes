import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";

/** One card event. Short keys keep the log small. No IP, no email: the device id is a random code the card made. */
export interface CardEvent {
  t: string;        // ISO time
  e: string;        // event name: card_view, card_open, card_share, ...
  c: string;        // card id
  s: string;        // device id (share code)
  p: string;        // parent device id from ?ref= (who shared the link this device opened)
  d: number;        // share hops from the first sender (?d=)
  x: string;        // where it was seen: direct | site | paid
  m?: string;       // share method or other detail
  dev?: string;     // mobile | desktop
  cc?: string | null;   // country code
  rg?: string | null;   // region / state
  ci?: string | null;   // city
}

/** What the admin needs from an event log: the file one below, or MySqlEventLog when a database is set. */
export interface EventStore { all(): Promise<CardEvent[]>; add(ev: CardEvent): Promise<void> }

/**
 * Append-only event log: one NDJSON file per month in DATA_DIR/events. Kept in memory for the admin page.
 * Fine into the hundreds of thousands of events; move to a database past that.
 */
export class EventLog {
  private rows: Promise<CardEvent[]> | null = null;
  private writing: Promise<void> = Promise.resolve();
  constructor(private dir: string) {}

  all(): Promise<CardEvent[]> {
    this.rows ??= this.read();
    return this.rows;
  }

  private async read(): Promise<CardEvent[]> {
    const rows: CardEvent[] = [];
    let files: string[] = [];
    try { files = (await fsp.readdir(this.dir)).filter((f) => f.endsWith(".ndjson")).sort(); } catch { /* none yet */ }
    for (const f of files) {
      const text = await fsp.readFile(path.join(this.dir, f), "utf8");
      for (const line of text.split("\n")) {
        if (!line) continue;
        try { rows.push(JSON.parse(line)); } catch { /* skip a torn line */ }
      }
    }
    return rows;
  }

  async add(ev: CardEvent) {
    (await this.all()).push(ev);
    const file = path.join(this.dir, `${ev.t.slice(0, 7)}.ndjson`);
    this.writing = this.writing.then(async () => {
      if (!fs.existsSync(this.dir)) await fsp.mkdir(this.dir, { recursive: true });
      await fsp.appendFile(file, JSON.stringify(ev) + "\n");
    }).catch((e) => console.error("[events] write failed", e));
    await this.writing;
  }
}
