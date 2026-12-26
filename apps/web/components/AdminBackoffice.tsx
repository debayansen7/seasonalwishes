"use client";
import { useCallback, useEffect, useRef, useState } from "react";

/** admin > Products and admin > Export. */

interface Product {
  id: string; name: string; occasion: string; reveal: string; message: string; photo: boolean;
  prices: { name?: number; photo?: number }; status: "live" | "hidden" | "draft"; sort: number;
  createdAt: string; updatedAt: string; files: { html: boolean; thumb: boolean; download: boolean };
}

const FESTIVALS = ["christmas", "newyear", "diwali", "holi", "valentines", "birthday", "rakhi", "eid", "mothersday", "fathersday", "anniversary"];
const STATUS_TEXT = { live: "Live", hidden: "Hidden", draft: "Draft" } as const;
const FILE_SLOTS = [
  { kind: "html", label: "Card file (HTML)", accept: ".html,text/html", hint: "The interactive card itself." },
  { kind: "thumb", label: "Thumbnail (JPG)", accept: ".jpg,.jpeg,image/jpeg", hint: "540 × 960, shown on the site." },
  { kind: "download", label: "Download image (PNG)", accept: ".png,image/png", hint: "1080 × 1920, the free download." },
] as const;

export function Products({ onAuthLost }: { onAuthLost: () => void }) {
  const [rows, setRows] = useState<Product[] | null>(null);
  const [err, setErr] = useState("");
  const [edit, setEdit] = useState<Product | "new" | null>(null);
  const lost = useRef(onAuthLost);
  lost.current = onAuthLost;
  const load = useCallback(async (): Promise<Product[]> => {
    const r = await fetch("/api/admin/products");
    if (r.status === 401) { lost.current(); return []; }
    if (!r.ok) { setErr("Couldn't load products."); return []; }
    const list: Product[] = (await r.json()).products;
    setRows(list);
    return list;
  }, []);
  useEffect(() => { load(); }, [load]);

  if (edit) return <ProductForm key={edit === "new" ? "new" : edit.id} p={edit === "new" ? null : edit} onDone={() => setEdit(null)} onSaved={async (id) => { const l = await load(); setEdit(l.find((x) => x.id === id) ?? null); }} />;

  const live = (rows ?? []).filter((p) => p.status === "live").length;
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-muted">{rows ? `${live} live · ${rows.length - live} hidden or draft` : "Loading…"}</p>
        <button className="btn-primary ml-auto min-h-11 px-6 text-base" onClick={() => setEdit("new")}>+ Add a card</button>
      </div>
      {err && <p className="mt-3 text-s">{err}</p>}
      <p className="mt-3 text-sm text-muted">Hidden cards disappear from the site, but links people already sent (and paid cards) keep working. Prices left blank use the site price (₹99 name, ₹199 photo).</p>
      <div className="panel mt-4 overflow-x-auto p-5">
        <table className="w-full min-w-[900px] text-left text-[15px]">
          <thead><tr className="border-b-2 border-d/10">{["", "Card", "Festival", "Status", "Photo slot", "Prices", "Files", ""].map((h, i) => <th key={i} className="py-2 pr-3">{h}</th>)}</tr></thead>
          <tbody>
            {(rows ?? []).map((p) => (
              <tr key={p.id} className="border-b border-d/5 hover:bg-bg">
                <td className="w-14 py-2 pr-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {p.files.thumb ? <img src={`/play/thumbs/${p.id}.jpg?v=${p.updatedAt}`} alt="" className="h-16 w-9 rounded object-cover" /> : <div className="h-16 w-9 rounded bg-bg2" />}
                </td>
                <td className="py-2 pr-3"><b>{p.name}</b><div className="font-mono text-xs text-muted">{p.id}</div></td>
                <td className="py-2 pr-3">{p.occasion}</td>
                <td className="py-2 pr-3"><span className={`rounded-full px-2 py-0.5 text-sm font-bold ${p.status === "live" ? "bg-t/15 text-t" : "bg-d/5 text-muted"}`}>{STATUS_TEXT[p.status]}</span></td>
                <td className="py-2 pr-3">{p.photo ? "Yes" : "No"}</td>
                <td className="py-2 pr-3 tabular-nums">{p.prices.name ? `₹${p.prices.name / 100}` : "₹99*"}{p.photo ? ` / ${p.prices.photo ? `₹${p.prices.photo / 100}` : "₹199*"}` : ""}</td>
                <td className="py-2 pr-3 text-sm">{FILE_SLOTS.map((f) => <span key={f.kind} className={`mr-1 ${p.files[f.kind] ? "text-t" : "text-s"}`} title={f.label}>{p.files[f.kind] ? "✓" : "✗"} {f.kind}</span>)}</td>
                <td className="py-2 pr-3 text-right"><button className="chip" onClick={() => setEdit(p)}>Edit</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-2 text-xs text-muted">* site price</p>
      </div>
    </>
  );
}

function ProductForm({ p, onDone, onSaved }: { p: Product | null; onDone: () => void; onSaved: (id: string) => Promise<void> }) {
  const isNew = !p;
  const [f, setF] = useState({
    id: p?.id ?? "", name: p?.name ?? "", occasion: p?.occasion ?? "christmas", reveal: p?.reveal ?? "", message: p?.message ?? "",
    photo: p?.photo ?? false, priceName: p?.prices.name ? String(p.prices.name / 100) : "", pricePhoto: p?.prices.photo ? String(p.prices.photo / 100) : "",
    status: p?.status ?? "draft", sort: String(p?.sort ?? 1000),
  });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setF({ ...f, [k]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value });

  async function save(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMsg("");
    const body = {
      name: f.name, occasion: f.occasion, reveal: f.reveal, message: f.message, photo: f.photo, status: f.status, sort: Number(f.sort) || 1000,
      priceName: f.priceName ? Number(f.priceName) : null, pricePhoto: f.pricePhoto ? Number(f.pricePhoto) : null,
    };
    const r = await fetch(`/api/admin/products/${encodeURIComponent(f.id)}${isNew ? "?create=1" : ""}`, { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const b = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) return setMsg(b.issues?.[0] ?? b.error ?? "Couldn't save.");
    setMsg(isNew ? "Saved as a draft. Now upload its files below, then set it Live." : "Saved.");
    await onSaved(f.id);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <form className="panel grid gap-4 p-6" onSubmit={save}>
        <div className="flex items-center gap-3">
          <button type="button" className="chip" onClick={() => onDone()}>← All cards</button>
          <h2 className="text-3xl">{isNew ? "Add a card" : f.name}</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <L label="Card id (in the link, can't change later)">
            <input className="field font-mono" value={f.id} onChange={set("id")} disabled={!isNew} required pattern="[a-z0-9][a-z0-9-]{1,39}" placeholder="diwali-diyas" />
          </L>
          <L label="Name"><input className="field" value={f.name} onChange={set("name")} required maxLength={60} placeholder="Festival of Lights" /></L>
          <L label="Festival">
            <input className="field" list="festivals" value={f.occasion} onChange={set("occasion")} required pattern="[a-z0-9-]{2,30}" />
            <datalist id="festivals">{FESTIVALS.map((x) => <option key={x} value={x} />)}</datalist>
          </L>
          <L label="Status">
            <select className="field" value={f.status} onChange={set("status")}>
              <option value="draft">Draft (not on the site)</option>
              <option value="live">Live (on the site, on sale)</option>
              <option value="hidden">Hidden (off the site, old links work)</option>
            </select>
          </L>
          <L label="How it opens (shown on the site)" wide><input className="field" value={f.reveal} onChange={set("reveal")} maxLength={80} placeholder="Drag the flame across the diyas" /></L>
          <L label="Default message" wide><textarea className="field min-h-20" value={f.message} onChange={set("message")} maxLength={240} /></L>
          <label className="flex items-center gap-2 font-bold sm:col-span-2"><input type="checkbox" className="size-5 accent-p" checked={f.photo} onChange={set("photo")} /> This card has a photo slot (offers the photo price)</label>
          <L label="Price, name + message (₹, blank = ₹99)"><input className="field" type="number" min={1} step={1} value={f.priceName} onChange={set("priceName")} placeholder="99" /></L>
          <L label="Price with photo (₹, blank = ₹199)"><input className="field" type="number" min={1} step={1} value={f.pricePhoto} onChange={set("pricePhoto")} placeholder="199" disabled={!f.photo} /></L>
          <L label="Order on the site (lower = first)"><input className="field" type="number" min={0} value={f.sort} onChange={set("sort")} /></L>
        </div>
        {msg && <p className="font-bold" role="status">{msg}</p>}
        <button className="btn-primary justify-self-start" disabled={busy}>{busy ? "Saving…" : isNew ? "Save draft" : "Save changes"}</button>
      </form>

      <div className="grid content-start gap-4">
        {p ? (
          <>
            {FILE_SLOTS.map((s) => <Upload key={s.kind} id={p.id} slot={s} has={p.files[s.kind]} onDone={() => onSaved(p.id)} />)}
            {p.files.html && <a className="btn-ghost" href={`/play/${p.id}.html?v=${p.updatedAt}`} target="_blank">Preview the card ↗</a>}
            <p className="text-sm text-muted">Uploading replaces the file straight away, also for a live card. Card files from the card generator already include tracking and the Send button.</p>
          </>
        ) : <p className="panel p-5 text-muted">Save the card first, then upload its card file and images here.</p>}
      </div>
    </div>
  );
}

function L({ label, wide, children }: { label: string; wide?: boolean; children: React.ReactNode }) {
  return <label className={`grid gap-1.5 text-[15px] font-bold ${wide ? "sm:col-span-2" : ""}`}>{label}{children}</label>;
}

function Upload({ id, slot, has, onDone }: { id: string; slot: (typeof FILE_SLOTS)[number]; has: boolean; onDone: () => void }) {
  const [state, setState] = useState("");
  async function send(file: File) {
    setState("Uploading…");
    const r = await fetch(`/api/admin/products/${encodeURIComponent(id)}/files/${slot.kind}`, { method: "POST", headers: { "content-type": "application/octet-stream" }, body: file });
    const b = await r.json().catch(() => ({}));
    setState(r.ok ? "Uploaded ✓" : b.error ?? "Upload failed.");
    if (r.ok) onDone();
  }
  return (
    <div className="panel p-4">
      <div className="flex items-center justify-between gap-2">
        <b>{slot.label}</b>
        <span className={`text-sm font-bold ${has ? "text-t" : "text-s"}`}>{has ? "✓ in place" : "missing"}</span>
      </div>
      <p className="text-sm text-muted">{slot.hint}</p>
      <input type="file" accept={slot.accept} className="mt-2 block w-full text-sm" onChange={(e) => { const file = e.target.files?.[0]; if (file) send(file); e.target.value = ""; }} />
      {state && <p className="mt-1 text-sm font-bold" role="status">{state}</p>}
    </div>
  );
}

const SETS = [
  { id: "orders", label: "Orders and sales" },
  { id: "contacts", label: "Customers (emails, phones, opt-ins)" },
  { id: "summary", label: "Card summary (views, shares, sales per card)" },
  { id: "products", label: "Products" },
  { id: "ratings", label: "Poll votes" },
  { id: "events", label: "Every card event (large)" },
] as const;

const ymd = (d: Date) => new Date(d.getTime() + 5.5 * 3600e3).toISOString().slice(0, 10);

export function Export() {
  const today = new Date();
  const [from, setFrom] = useState(ymd(new Date(today.getFullYear(), today.getMonth(), 1)));
  const [to, setTo] = useState(ymd(today));
  const [sets, setSets] = useState<string[]>(["orders", "contacts", "summary", "products", "ratings"]);
  const qs = new URLSearchParams({ ...(from ? { from } : {}), ...(to ? { to } : {}) });
  const presets: [string, string, string][] = [
    ["This month", ymd(new Date(today.getFullYear(), today.getMonth(), 1)), ymd(today)],
    ["Last month", ymd(new Date(today.getFullYear(), today.getMonth() - 1, 1)), ymd(new Date(today.getFullYear(), today.getMonth(), 0))],
    ["Last 7 days", ymd(new Date(today.getTime() - 6 * 864e5)), ymd(today)],
    ["Everything", "", ""],
  ];
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="panel grid content-start gap-4 p-6">
        <h2 className="text-3xl">Download your data</h2>
        <p className="text-muted">Pick dates (India time, both days included), then download one Excel file with a sheet for each, or any single table as CSV. Keep a copy every month on your computer.</p>
        <div className="flex flex-wrap gap-2">
          {presets.map(([l, a, b]) => <button key={l} className={`chip ${from === a && to === b ? "chip-on" : ""}`} onClick={() => { setFrom(a); setTo(b); }}>{l}</button>)}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <label className="grid gap-1.5 font-bold">From<input type="date" className="field" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
          <label className="grid gap-1.5 font-bold">To<input type="date" className="field" value={to} onChange={(e) => setTo(e.target.value)} /></label>
        </div>
        <fieldset className="grid gap-2">
          <legend className="mb-1 font-bold">In the Excel file</legend>
          {SETS.map((s) => (
            <label key={s.id} className="flex items-center gap-2">
              <input type="checkbox" className="size-5 accent-p" checked={sets.includes(s.id)} onChange={(e) => setSets(e.target.checked ? [...sets, s.id] : sets.filter((x) => x !== s.id))} />
              {s.label}
            </label>
          ))}
        </fieldset>
        <a className={`btn-primary justify-self-start ${sets.length ? "" : "pointer-events-none opacity-50"}`} href={`/api/admin/export?format=xlsx&sets=${SETS.filter((s) => sets.includes(s.id)).map((s) => s.id).join(",")}&${qs}`}>Download Excel (.xlsx)</a>
      </div>
      <div className="panel grid content-start gap-3 p-6">
        <h2 className="text-2xl">Single tables as CSV</h2>
        <p className="text-sm text-muted">Same dates. CSV opens in Excel, Google Sheets or Numbers.</p>
        {SETS.map((s) => <a key={s.id} className="chip justify-self-start" href={`/api/admin/export?format=csv&set=${s.id}&${qs}`}>{s.label} (CSV)</a>)}
        <p className="mt-2 text-sm text-muted">Recipient emails in Orders are for delivering that card only. Only message customers marked opted-in.</p>
      </div>
    </div>
  );
}

/** Card order: the order visitors see on the home page, All cards and each festival. Top = first. */
export function CardOrder({ onAuthLost }: { onAuthLost: () => void }) {
  const [rows, setRows] = useState<Product[] | null>(null);
  const [dirty, setDirty] = useState(false);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const lost = useRef(onAuthLost);
  lost.current = onAuthLost;
  const load = useCallback(async () => {
    const r = await fetch("/api/admin/products");
    if (r.status === 401) { lost.current(); return; }
    if (!r.ok) { setMsg("Couldn't load cards."); return; }
    setRows((await r.json()).products); setDirty(false);
  }, []);
  useEffect(() => { load(); }, [load]);
  if (!rows) return <p className="text-muted">{msg || "Loading…"}</p>;
  const festivals = [...new Set(rows.map((p) => p.occasion))];
  const move = (i: number, d: number) => {
    const j = i + d; if (j < 0 || j >= rows.length) return;
    const n = [...rows]; [n[i], n[j]] = [n[j], n[i]]; setRows(n); setDirty(true); setMsg("");
  };
  const toTop = (i: number) => { const n = [...rows]; const [x] = n.splice(i, 1); setRows([x, ...n]); setDirty(true); setMsg(""); };
  const festivalFirst = (f: string) => { setRows([...rows.filter((p) => p.occasion === f), ...rows.filter((p) => p.occasion !== f)]); setDirty(true); setMsg(""); };
  async function save() {
    setBusy(true); setMsg("");
    const r = await fetch("/api/admin/products/order", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ids: rows!.map((p) => p.id) }) });
    setBusy(false);
    if (r.status === 401) { lost.current(); return; }
    if (!r.ok) { setMsg("Couldn't save the order. Try again."); return; }
    await load(); setMsg("Saved. The site shows this order now.");
  }
  let liveN = 0;
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-bold">Put a festival first:</span>
        {festivals.map((f) => <button key={f} className="btn-ghost min-h-10 px-4 text-sm" onClick={() => festivalFirst(f)}>{f === "newyear" ? "New Year" : f === "christmas" ? "Christmas" : f}</button>)}
        <button className="btn-primary ml-auto min-h-11 px-6 text-base disabled:opacity-50" disabled={!dirty || busy} onClick={save}>{busy ? "Saving…" : "Save order"}</button>
      </div>
      {msg && <p className="mt-3 font-bold text-t">{msg}</p>}
      <p className="mt-3 text-sm text-muted">Top of the list shows first. The first 3 live cards are the ones on the home page. Hidden cards keep their place but don&apos;t show. Nothing changes on the site until you press Save order.</p>
      <ol className="panel mt-4 divide-y divide-d/5 p-2">
        {rows.map((p, i) => {
          const live = p.status === "live"; if (live) liveN++;
          return (
            <li key={p.id} className={`flex items-center gap-3 px-2 py-2 ${live ? "" : "opacity-50"}`}>
              <span className="w-7 text-right font-mono text-sm text-muted">{i + 1}</span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {p.files.thumb ? <img src={`/play/thumbs/${p.id}.jpg?v=${p.updatedAt}`} alt="" className="h-12 w-7 rounded object-cover" /> : <div className="h-12 w-7 rounded bg-bg2" />}
              <div className="min-w-0 flex-1"><b>{p.name}</b>
                <div className="text-xs text-muted">{p.occasion === "newyear" ? "New Year" : p.occasion === "christmas" ? "Christmas" : p.occasion} · {live ? (liveN <= 3 ? "Live · on home page" : "Live") : STATUS_TEXT[p.status]}</div></div>
              <button aria-label={`Move ${p.name} to the top`} className="btn-ghost min-h-9 px-3 text-sm" onClick={() => toTop(i)} disabled={i === 0}>Top</button>
              <button aria-label={`Move ${p.name} up`} className="btn-ghost min-h-9 w-10 px-0 text-lg" onClick={() => move(i, -1)} disabled={i === 0}>↑</button>
              <button aria-label={`Move ${p.name} down`} className="btn-ghost min-h-9 w-10 px-0 text-lg" onClick={() => move(i, 1)} disabled={i === rows.length - 1}>↓</button>
            </li>
          );
        })}
      </ol>
    </>
  );
}

/* ---------- Bulk upload: one CSV plus the cards' files, all in one go ---------- */

const CSV_HEAD = ["id", "name", "festival", "how_it_opens", "message", "photo", "price_name", "price_photo", "status", "sort"] as const;
type BulkRow = Record<(typeof CSV_HEAD)[number], string>;

/** Small CSV reader: commas, quoted fields with "" escapes, CRLF or LF. */
function parseCsv(text: string): string[][] {
  const out: string[][] = [];
  let row: string[] = [], cell = "", q = false;
  const t = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) {
      if (c === '"' && t[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && t[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      if (row.some((x) => x.trim())) out.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some((x) => x.trim())) out.push(row);
  return out;
}

const yes = (s: string) => /^(y|yes|true|1|on)$/i.test(s.trim());
const KIND_NAMES = { html: ["card.html"], thumb: ["thumb.jpg", "thumb.jpeg"], download: ["download.png"] } as const;
const KIND_EXT = { html: [".html"], thumb: [".jpg", ".jpeg"], download: [".png"] } as const;

/** Finds a card's file in the picked files: <id>/card.html, <id>/thumb.jpg, <id>/download.png, or flat <id>.html / <id>.jpg / <id>.png. */
function findFile(files: File[], id: string, kind: keyof typeof KIND_NAMES): File | undefined {
  const path = (f: File) => ((f as File & { webkitRelativePath?: string }).webkitRelativePath || f.name).toLowerCase().split("/");
  return files.find((f) => { const p = path(f); return p.length >= 2 && p[p.length - 2] === id && (KIND_NAMES[kind] as readonly string[]).includes(p[p.length - 1]); })
    ?? files.find((f) => { const n = path(f).pop()!; return (KIND_EXT[kind] as readonly string[]).some((e) => n === id + e); });
}

export function BulkUpload({ onAuthLost }: { onAuthLost: () => void }) {
  const [files, setFiles] = useState<File[]>([]);
  const [plan, setPlan] = useState<{ row: BulkRow; isNew: boolean; html?: File; thumb?: File; download?: File; problems: string[] }[] | null>(null);
  const [log, setLog] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function check(picked: File[]) {
    setFiles(picked); setPlan(null); setLog([]); setErr("");
    const csv = picked.find((f) => f.name.toLowerCase().endsWith(".csv"));
    if (!csv) return setErr("No .csv file in what you picked. Put cards.csv in the folder with the card files.");
    const rows = parseCsv(await csv.text());
    const head = (rows.shift() ?? []).map((h) => h.trim().toLowerCase().replace(/\s+/g, "_"));
    const missing = ["id", "name", "festival"].filter((h) => !head.includes(h));
    if (missing.length) return setErr(`The CSV header is missing: ${missing.join(", ")}. First row should be: ${CSV_HEAD.join(",")}`);
    const r = await fetch("/api/admin/products");
    if (r.status === 401) return onAuthLost();
    const existing: Product[] = r.ok ? (await r.json()).products : [];
    const seen = new Set<string>();
    setPlan(rows.map((cells) => {
      const row = Object.fromEntries(CSV_HEAD.map((h) => [h, (cells[head.indexOf(h)] ?? "").trim()])) as BulkRow;
      row.id = row.id.toLowerCase();
      row.status = (row.status || "live").toLowerCase();
      const old = existing.find((p) => p.id === row.id);
      const html = findFile(picked, row.id, "html"), thumb = findFile(picked, row.id, "thumb"), download = findFile(picked, row.id, "download");
      const problems: string[] = [];
      if (!/^[a-z0-9][a-z0-9-]{1,39}$/.test(row.id)) problems.push("bad id (lowercase letters, numbers, dashes)");
      if (seen.has(row.id)) problems.push("id appears twice in the CSV");
      seen.add(row.id);
      if (row.name.length < 2) problems.push("name missing");
      if (!/^[a-z0-9-]{2,30}$/i.test(row.festival)) problems.push("festival missing (e.g. newyear)");
      if (!["live", "hidden", "draft"].includes(row.status)) problems.push("status must be live, hidden or draft");
      if (row.message.length > 240) problems.push("message over 240 characters");
      if (row.status === "live" && !html && !old?.files.html) problems.push("no card .html file");
      if (row.status === "live" && !thumb && !old?.files.thumb) problems.push("no thumbnail .jpg");
      if (row.sort && !/^\d+$/.test(row.sort)) problems.push("sort must be a number");
      return { row, isNew: !old, html, thumb, download, problems };
    }));
  }

  async function run() {
    if (!plan || plan.some((p) => p.problems.length)) return;
    setBusy(true);
    const out: string[] = [];
    const say = (s: string) => { out.push(s); setLog([...out]); };
    for (const p of plan) {
      const { row } = p;
      const body = (status: string) => ({
        name: row.name, occasion: row.festival.toLowerCase(), reveal: row.how_it_opens, message: row.message, photo: yes(row.photo), status,
        sort: row.sort ? Number(row.sort) : 1000,
        priceName: row.price_name ? Number(row.price_name) : null, pricePhoto: row.price_photo ? Number(row.price_photo) : null,
      });
      const put = async (status: string, create: boolean) => {
        const r = await fetch(`/api/admin/products/${encodeURIComponent(row.id)}${create ? "?create=1" : ""}`, { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify(body(status)) });
        if (r.status === 401) { onAuthLost(); throw new Error("signed out"); }
        if (!r.ok) { const b = await r.json().catch(() => ({})); throw new Error(b.issues?.[0] ?? b.error ?? `save failed (${r.status})`); }
      };
      try {
        if (p.isNew) await put("draft", true);
        for (const kind of ["html", "thumb", "download"] as const) {
          const f = p[kind];
          if (!f) continue;
          const r = await fetch(`/api/admin/products/${encodeURIComponent(row.id)}/files/${kind}`, { method: "POST", headers: { "content-type": "application/octet-stream" }, body: f });
          if (!r.ok) { const b = await r.json().catch(() => ({})); throw new Error(`${kind}: ${b.error ?? r.status}`); }
        }
        await put(row.status, false);
        say(`✓ ${row.name} (${row.id}) ${p.isNew ? "added" : "updated"}, ${row.status}`);
      } catch (e) {
        say(`✗ ${row.name} (${row.id}): ${(e as Error).message}`);
      }
    }
    setBusy(false);
  }

  const bad = plan?.filter((p) => p.problems.length).length ?? 0;
  return (
    <>
      <p className="text-muted">Add or update many cards at once. Pick a folder that holds <b>cards.csv</b> and the card files: either a folder per card (<code>&lt;id&gt;/card.html</code>, <code>thumb.jpg</code>, <code>download.png</code>) or files named <code>&lt;id&gt;.html</code>, <code>&lt;id&gt;.jpg</code>, <code>&lt;id&gt;.png</code>.</p>
      <p className="mt-2 text-sm text-muted">CSV columns: <code>{CSV_HEAD.join(",")}</code>. Photo is yes or no, prices in rupees (blank = site price), status live, hidden or draft. A card whose id already exists is updated.</p>
      <div className="panel mt-4 flex flex-wrap items-center gap-3 p-5">
        <label className="btn-primary min-h-11 cursor-pointer px-6 text-base">
          Pick folder
          <input type="file" className="hidden" multiple {...({ webkitdirectory: "", directory: "" } as Record<string, string>)} onChange={(e) => check([...(e.target.files ?? [])])} />
        </label>
        <label className="chip cursor-pointer">
          or pick files
          <input type="file" className="hidden" multiple accept=".csv,.html,.jpg,.jpeg,.png" onChange={(e) => check([...(e.target.files ?? [])])} />
        </label>
        {files.length > 0 && <span className="text-sm text-muted">{files.length} files picked</span>}
      </div>
      {err && <p className="mt-3 text-s">{err}</p>}
      {plan && (
        <div className="panel mt-4 overflow-x-auto p-5">
          <p className="font-bold">{plan.length} cards in the CSV{bad ? `, ${bad} with problems. Fix them and pick again; nothing has been saved.` : ". All checks passed."}</p>
          <table className="mt-3 w-full min-w-[760px] text-left text-[15px]">
            <thead><tr className="border-b-2 border-d/10">{["Card", "Festival", "Status", "Sort", "Files", ""].map((h, i) => <th key={i} className="py-2 pr-3">{h}</th>)}</tr></thead>
            <tbody>
              {plan.map((p) => (
                <tr key={p.row.id + p.row.name} className="border-b border-d/5">
                  <td className="py-2 pr-3"><b>{p.row.name}</b><div className="font-mono text-xs text-muted">{p.row.id} · {p.isNew ? "new" : "update"}</div></td>
                  <td className="py-2 pr-3">{p.row.festival}</td>
                  <td className="py-2 pr-3">{p.row.status}</td>
                  <td className="py-2 pr-3 tabular-nums">{p.row.sort || "1000"}</td>
                  <td className="py-2 pr-3 text-sm">{(["html", "thumb", "download"] as const).map((k) => <span key={k} className={`mr-1 ${p[k] ? "text-t" : "text-muted"}`}>{p[k] ? "✓" : "–"} {k}</span>)}</td>
                  <td className="py-2 pr-3 text-sm text-s">{p.problems.join("; ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <button className="btn-primary mt-4 min-h-11 px-6 text-base disabled:opacity-50" disabled={busy || bad > 0 || !plan.length} onClick={run}>{busy ? "Uploading…" : `Upload ${plan.length} cards`}</button>
        </div>
      )}
      {log.length > 0 && <div className="panel mt-4 p-5 text-[15px]">{log.map((l, i) => <p key={i} className={l.startsWith("✗") ? "text-s" : ""}>{l}</p>)}{!busy && <p className="mt-2 font-bold">Done. Check the order in Card order.</p>}</div>}
    </>
  );
}

type LinkRow = { code: string; card: string; imported: boolean; firstOpen: string; lastOpen: string; opens: number; devices: number; played: boolean };
type LinkData = { total: number; imported: number; opened: number; played: number; forwarded: number; unknown: number; rows: LinkRow[] };

/** Tracked links: one code per person in the send list (?c= on the card link). Shows who opened and played their card. */
export function TrackedLinks({ onAuthLost }: { onAuthLost: () => void }) {
  const [data, setData] = useState<LinkData | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [q, setQ] = useState("");

  const load = useCallback(async () => {
    const r = await fetch("/api/admin/links");
    if (r.status === 401) return onAuthLost();
    setData(r.ok ? await r.json() : null);
  }, [onAuthLost]);
  useEffect(() => { load(); }, [load]);

  async function importCsv(f: File | undefined) {
    if (!f) return;
    setBusy(true); setMsg("");
    const r = await fetch("/api/admin/links/import", { method: "POST", headers: { "content-type": "text/csv" }, body: await f.text() });
    setBusy(false);
    if (r.status === 401) return onAuthLost();
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return setMsg(j.error ?? "Import failed.");
    setMsg(`Imported: ${j.added} new codes, ${j.kept} already here.${j.badCount ? ` Skipped ${j.badCount} rows with a bad code or unknown card (rows ${j.badRows.join(", ")}${j.badCount > j.badRows.length ? ", …" : ""}).` : ""}`);
    load();
  }

  const rows = (data?.rows ?? []).filter((x) => !q || x.code.includes(q.toLowerCase()) || x.card.includes(q.toLowerCase()));
  return (
    <section className="mt-6">
      <p className="max-w-[760px] text-muted">Each person in your send list gets their own link, like <code>/play/letter-from-home.html?c=k7m2qx9p</code>. An open counts when the card loads on their phone (WhatsApp&apos;s link preview doesn&apos;t count). <b>Played</b> means they did the card&apos;s gesture and it opened. <b>Phones</b> above 1 means the link was forwarded or opened on another phone. Only the code is stored here, no names or numbers.</p>
      {data && (
        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-5">
          {([["Codes", data.total], ["Opened", data.opened], ["Played", data.played], ["On 2+ phones", data.forwarded], ["Not in your list", data.unknown]] as const).map(([l, v]) => (
            <div key={l} className="panel p-4"><div className="text-3xl font-extrabold">{v}</div><div className="text-sm text-muted">{l}</div></div>
          ))}
        </div>
      )}
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <a href="/api/admin/links.csv" className="btn-primary min-h-11 px-5 text-[15px]">Download CSV</a>
        <label className={`btn-ghost min-h-11 cursor-pointer px-5 text-[15px] ${busy ? "opacity-60" : ""}`}>
          Import codes CSV (code,card)
          <input type="file" accept=".csv,text/csv" className="hidden" disabled={busy} onChange={(e) => { importCsv(e.target.files?.[0]); e.target.value = ""; }} />
        </label>
        <button className="btn-ghost min-h-11 px-5 text-[15px]" onClick={load}>Refresh</button>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a code or card" className="min-h-11 rounded-xl border border-black/15 px-3" />
      </div>
      {msg && <p className="mt-3 font-semibold">{msg}</p>}
      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-[15px]">
          <thead><tr className="border-b text-muted">{["Code", "Card", "First opened (IST)", "Last opened", "Opens", "Phones", "Played", ""].map((h) => <th key={h} className="px-2 py-2 font-bold">{h}</th>)}</tr></thead>
          <tbody>
            {rows.map((x) => (
              <tr key={x.code} className="border-b border-black/5">
                <td className="px-2 py-2 font-mono">{x.code}</td><td className="px-2 py-2">{x.card}</td>
                <td className="px-2 py-2">{x.firstOpen || "Not yet"}</td><td className="px-2 py-2">{x.lastOpen}</td>
                <td className="px-2 py-2">{x.opens}</td><td className="px-2 py-2">{x.devices}</td>
                <td className="px-2 py-2">{x.played ? "Yes" : "No"}</td><td className="px-2 py-2 text-sm text-muted">{x.imported ? "" : "not in your list"}</td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={8} className="px-2 py-6 text-muted">{data ? "No codes yet. Import your codes CSV, or wait for the first open." : "Loading…"}</td></tr>}
          </tbody>
        </table>
        {data && data.total > data.rows.length && <p className="mt-2 text-sm text-muted">Showing the latest {data.rows.length} of {data.total}. The CSV has all of them.</p>}
      </div>
    </section>
  );
}
