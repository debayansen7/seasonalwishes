"use client";
import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Export, Products, CardOrder, BulkUpload, TrackedLinks } from "./AdminBackoffice";
import { Logo } from "./Header";
import { HomepageEditor } from "./AdminHomepage";

interface Share { key: string; n: number; pct: number }
interface CardStats {
  id: string; name: string; views: number; viewsBy: Record<string, number>; viewers: number; openers: number; openRate: number;
  shares: number; shareMethods: Record<string, number>; sharers: number; notShared: number; shareRate: number;
  reached: number; maxHops: number; avgHops: number; perSharer: number; personalize: number; checkouts: number; purchases: number; freeNames?: number;
  rating: { avg: number; count: number; dist: number[] }; favourites: number; countries: Share[]; cities: Share[];
}
interface Stats {
  range: string; since: string; generatedAt: string; events: number; total: CardStats; cards: CardStats[];
  daily: { day: string; views: number; viewers: number; shares: number }[]; topSharers: { code: string; reached: number }[];
}

const RANGES = [["24h", "Last 24 hours"], ["7d", "7 days"], ["30d", "30 days"], ["all", "All time"]] as const;
const COLS: { key: string; label: string; title: string; get: (c: CardStats) => number; fmt?: (c: CardStats) => string }[] = [
  { key: "views", label: "Views", title: "Times the card was loaded (all places)", get: (c) => c.views, fmt: (c) => `${c.views}` },
  { key: "viewers", label: "Devices", title: "Unique devices that saw it", get: (c) => c.viewers },
  { key: "openRate", label: "Opened", title: "Devices that did the reveal, as % of devices that saw it", get: (c) => c.openRate, fmt: (c) => `${c.openRate}%` },
  { key: "sharers", label: "Shared", title: "Devices that shared it", get: (c) => c.sharers, fmt: (c) => `${c.sharers} (${c.shareRate}%)` },
  { key: "notShared", label: "Not shared", title: "Devices that saw it and did not share", get: (c) => c.notShared },
  { key: "shares", label: "Shares", title: "Share button presses (WhatsApp, apps, copy link)", get: (c) => c.shares },
  { key: "reached", label: "Reached", title: "New devices that opened a link someone shared", get: (c) => c.reached },
  { key: "perSharer", label: "Per sharer", title: "Reached ÷ sharers. Above 1 means it spreads on its own", get: (c) => c.perSharer },
  { key: "maxHops", label: "Max hops", title: "Longest chain: A sent to B, B sent to C = 2 hops", get: (c) => c.maxHops },
  { key: "personalize", label: "Personalise", title: "Clicks on Personalise", get: (c) => c.personalize },
  { key: "purchases", label: "Paid", title: "Completed payments", get: (c) => c.purchases },
  { key: "rating", label: "Rating", title: "Average stars from the /rate poll (all time)", get: (c) => c.rating.avg, fmt: (c) => (c.rating.count ? `${c.rating.avg.toFixed(1)}★ (${c.rating.count})` : "–") },
  { key: "favourites", label: "Fav votes", title: "Poll favourite votes (all time)", get: (c) => c.favourites },
];

const flag = (cc: string) => (/^[A-Z]{2}$/.test(cc) ? String.fromCodePoint(...[...cc].map((ch) => 0x1f1a5 + ch.charCodeAt(0))) : "");
const countryName = (cc: string) => {
  if (cc === "LOCAL") return "Local / test";
  if (!/^[A-Z]{2}$/.test(cc)) return cc;
  try { return new Intl.DisplayNames(["en"], { type: "region" }).of(cc) ?? cc; } catch { return cc; }
};

export default function AdminDashboard() {
  const [session, setSession] = useState<{ enabled: boolean; signedIn: boolean } | null>(null);
  const [range, setRange] = useState("30d");
  const [stats, setStats] = useState<Stats | null>(null);
  const [err, setErr] = useState("");
  const [sort, setSort] = useState("views");
  const [geoCard, setGeoCard] = useState("all");
  const [tab, setTab] = useState<"stats" | "orders" | "contacts" | "products" | "bulk" | "order" | "home" | "links" | "export">("stats");

  useEffect(() => { fetch("/api/admin/session").then((r) => r.json()).then(setSession).catch(() => setErr("Can't reach the server.")); }, []);

  const load = useCallback(async () => {
    setErr("");
    const r = await fetch(`/api/admin/stats?range=${range}`);
    if (r.status === 401) { setSession((s) => (s ? { ...s, signedIn: false } : s)); return; }
    if (!r.ok) { setErr("Couldn't load the numbers."); return; }
    setStats(await r.json());
  }, [range]);

  useEffect(() => { if (session?.signedIn && tab === "stats") load(); }, [session?.signedIn, load, tab]);

  const cards = useMemo(() => {
    if (!stats) return [];
    const col = COLS.find((c) => c.key === sort) ?? COLS[0];
    return [...stats.cards].sort((a, b) => col.get(b) - col.get(a));
  }, [stats, sort]);

  if (!session) return <Shell>{err ? <p className="text-s">{err}</p> : <p className="text-muted">Loading…</p>}</Shell>;
  if (!session.enabled) return <Shell><p className="panel p-6">Admin is switched off. Set <code>ADMIN_PASSWORD</code> in the server environment (Hostinger &gt; Node.js app &gt; Environment variables, or <code>.env.local</code> on your PC) and restart.</p></Shell>;
  if (!session.signedIn) return <Shell><Login onDone={() => setSession({ enabled: true, signedIn: true })} /></Shell>;

  const t = stats?.total;
  const geo = geoCard === "all" ? t : stats?.cards.find((c) => c.id === geoCard);

  const signOut = async () => { await fetch("/api/admin/logout", { method: "POST" }); setSession({ enabled: true, signedIn: false }); setStats(null); };
  const tabs = (
    <nav className="mb-6 flex gap-1 overflow-x-auto border-b-2 border-d/10" aria-label="Admin sections">
      {([["stats", "Card stats"], ["orders", "Orders"], ["contacts", "Customers"], ["products", "Products"], ["bulk", "Bulk upload"], ["order", "Card order"], ["home", "Homepage"], ["links", "Tracked links"], ["export", "Export"]] as const).map(([k, l]) => (
        <button key={k} onClick={() => setTab(k)} aria-current={tab === k ? "page" : undefined}
          className={`-mb-0.5 shrink-0 border-b-[3px] px-4 py-2.5 text-lg font-extrabold ${tab === k ? "border-p text-p" : "border-transparent text-muted hover:text-d"}`}>{l}</button>
      ))}
    </nav>
  );
  const onAuthLost = () => setSession({ enabled: true, signedIn: false });
  if (tab === "contacts") return <Shell wide onSignOut={signOut}>{tabs}<Contacts onAuthLost={onAuthLost} /></Shell>;
  if (tab === "orders") return <Shell wide onSignOut={signOut}>{tabs}<Orders onAuthLost={onAuthLost} /></Shell>;
  if (tab === "products") return <Shell wide onSignOut={signOut}>{tabs}<Products onAuthLost={onAuthLost} /></Shell>;
  if (tab === "bulk") return <Shell wide onSignOut={signOut}>{tabs}<BulkUpload onAuthLost={onAuthLost} /></Shell>;
  if (tab === "order") return <Shell wide onSignOut={signOut}>{tabs}<CardOrder onAuthLost={onAuthLost} /></Shell>;
  if (tab === "home") return <Shell wide onSignOut={signOut}>{tabs}<HomepageEditor onAuthLost={onAuthLost} /></Shell>;
  if (tab === "links") return <Shell wide onSignOut={signOut}>{tabs}<TrackedLinks onAuthLost={onAuthLost} /></Shell>;
  if (tab === "export") return <Shell wide onSignOut={signOut}>{tabs}<Export /></Shell>;

  return (
    <Shell wide onSignOut={signOut}>
      {tabs}
      <div className="flex flex-wrap items-center gap-2">
        {RANGES.map(([k, l]) => (
          <button key={k} onClick={() => setRange(k)} className={`chip ${range === k ? "chip-on" : ""}`} aria-pressed={range === k}>{l}</button>
        ))}
        <button onClick={load} className="chip">Refresh</button>
        <a href="/api/admin/events.csv" className="chip">Download all events (CSV)</a>
        {stats && <span className="ml-auto text-sm text-muted">{stats.events.toLocaleString()} events · updated {new Date(stats.generatedAt).toLocaleTimeString()}</span>}
      </div>
      {err && <p className="mt-4 text-s">{err}</p>}

      {t && stats && (
        <>
          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
            <Tile label="Card views" value={t.views} sub={`${t.viewsBy.direct ?? 0} on shared links · ${t.viewsBy.site ?? 0} on the site · ${t.viewsBy.paid ?? 0} paid links`} />
            <Tile label="Unique devices" value={t.viewers} sub={`${t.openRate}% opened the card`} />
            <Tile label="Shared it" value={t.sharers} sub={`${t.shareRate}% of devices · ${t.notShared} didn't share`} />
            <Tile label="Reached through shares" value={t.reached} sub={`${t.perSharer} per sharer · longest chain ${t.maxHops} hops`} />
            <Tile label="Personalise clicks" value={t.personalize} sub={`${t.checkouts} checkouts started`} />
            <Tile label="Paid cards" value={t.purchases} sub={`${t.freeNames ?? 0} free name cards`} />
            <Tile label="Poll rating" value={t.rating.count ? `${t.rating.avg.toFixed(1)}★` : "–"} sub={`${t.rating.count} ratings · ${t.favourites} favourite votes`} />
            <Tile label="Countries" value={t.countries.filter((c) => c.key !== "Unknown" && c.key !== "LOCAL").length} sub={t.countries[0] ? `Top: ${countryName(t.countries[0].key)} ${t.countries[0].pct}%` : ""} />
          </div>

          <section className="panel mt-6 p-5">
            <h2 className="text-2xl">Views per day</h2>
            <Daily rows={stats.daily} />
          </section>

          <section className="panel mt-6 overflow-x-auto p-5">
            <h2 className="text-2xl">Cards</h2>
            <p className="mt-1 text-sm text-muted">Click a column to sort. Hover a heading for what it means. Devices are counted by a random code each phone keeps, not by person.</p>
            <table className="mt-4 w-full min-w-[1100px] text-left text-[15px]">
              <thead>
                <tr className="border-b-2 border-d/10">
                  <th className="py-2 pr-3">Card</th>
                  {COLS.map((c) => (
                    <th key={c.key} title={c.title} className="py-2 pr-3 text-right">
                      <button onClick={() => setSort(c.key)} className={`font-extrabold ${sort === c.key ? "text-p" : ""}`}>{c.label}{sort === c.key ? " ↓" : ""}</button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {cards.map((c) => (
                  <tr key={c.id} className="border-b border-d/5 hover:bg-bg">
                    <td className="py-2 pr-3 font-bold"><a href={`/play/${c.id}.html`} target="_blank" className="hover:text-p">{c.name}</a></td>
                    {COLS.map((col) => <td key={col.key} className="py-2 pr-3 text-right tabular-nums">{col.fmt ? col.fmt(c) : col.get(c)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className="mt-6 grid gap-6 lg:grid-cols-2">
            <div className="panel p-5 lg:col-span-2">
              <label className="flex flex-wrap items-center gap-3 font-bold">Where viewers are, for
                <select value={geoCard} onChange={(e) => setGeoCard(e.target.value)} className="field w-auto py-2">
                  <option value="all">All cards</option>
                  {stats.cards.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </label>
              <p className="mt-1 text-sm text-muted">Share of unique devices, from their internet address (looked up on our server; addresses are not stored). City is approximate, and phones on mobile data often show the operator&apos;s city.</p>
            </div>
            <div className="panel p-5">
              <h2 className="text-2xl">Countries</h2>
              <Bars rows={(geo?.countries ?? []).map((r) => ({ ...r, label: `${flag(r.key)} ${countryName(r.key)}` }))} />
            </div>
            <div className="panel p-5">
              <h2 className="text-2xl">Cities</h2>
              <Bars rows={(geo?.cities ?? []).map((r) => ({ ...r, label: r.key.replace("(LOCAL)", "(local / test)") }))} />
            </div>
          </section>

          <section className="mt-6 grid gap-6 lg:grid-cols-2">
            <div className="panel p-5">
              <h2 className="text-2xl">How people share</h2>
              <Bars rows={Object.entries(t.shareMethods).sort((a, b) => b[1] - a[1]).map(([k, n]) => ({ key: k, n, pct: t.shares ? Math.round((n / t.shares) * 1000) / 10 : 0, label: ({ whatsapp: "WhatsApp", native: "Phone share menu", copy: "Copy link (site)", copy_personalized: "Copy link (card editor)", image: "Downloaded image" } as Record<string, string>)[k] ?? k }))} />
            </div>
            <div className="panel p-5">
              <h2 className="text-2xl">Best spreaders</h2>
              <p className="mt-1 text-sm text-muted">Devices whose links brought in the most new devices. The code is random; it shows one phone, not who it is.</p>
              {stats.topSharers.length ? (
                <ol className="mt-3 grid gap-1.5">
                  {stats.topSharers.map((s, i) => <li key={s.code} className="flex justify-between tabular-nums"><span>{i + 1}. <code>{s.code}</code></span><span className="font-bold">{s.reached} reached</span></li>)}
                </ol>
              ) : <p className="mt-3 text-muted">No shared links opened yet.</p>}
            </div>
          </section>
        </>
      )}
    </Shell>
  );
}

function Shell({ children, wide, onSignOut }: { children: React.ReactNode; wide?: boolean; onSignOut?: () => void }) {
  return (
    <div className={`sw-admin mx-auto w-full px-5 py-8 md:px-10 ${wide ? "max-w-[1400px]" : "max-w-md"}`}>
      <div className="mb-6 flex items-center gap-4">
        <Logo />
        <span className="rounded-full bg-d px-3 py-1 text-sm font-bold text-white">Admin</span>
        {onSignOut && <button onClick={onSignOut} className="ml-auto font-bold text-muted hover:text-d">Sign out</button>}
      </div>
      {children}
    </div>
  );
}

function Login({ onDone }: { onDone: () => void }) {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form className="panel grid gap-4 p-6" onSubmit={async (e) => {
      e.preventDefault(); setBusy(true); setErr("");
      const r = await fetch("/api/admin/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ password: pw }) });
      setBusy(false);
      if (r.ok) onDone(); else setErr((await r.json().catch(() => ({}))).error ?? "Couldn't sign in.");
    }}>
      <h1 className="text-3xl">Card stats</h1>
      <label className="grid gap-1.5 font-bold">Password
        <input type="password" autoComplete="current-password" className="field" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus required />
      </label>
      {err && <p className="text-s" role="alert">{err}</p>}
      <button className="btn-primary" disabled={busy || !pw}>{busy ? "Checking…" : "Sign in"}</button>
    </form>
  );
}

function Tile({ label, value, sub }: { label: string; value: number | string; sub?: string }) {
  return (
    <div className="panel p-4">
      <div className="text-sm font-bold text-muted">{label}</div>
      <div className="mt-1 font-display text-4xl font-extrabold tabular-nums">{typeof value === "number" ? value.toLocaleString() : value}</div>
      {sub && <div className="mt-1 text-sm text-muted">{sub}</div>}
    </div>
  );
}

function Bars({ rows }: { rows: { key: string; n: number; pct: number; label: string }[] }) {
  if (!rows.length) return <p className="mt-3 text-muted">No data yet.</p>;
  const max = Math.max(...rows.map((r) => r.pct), 1);
  return (
    <ul className="mt-3 grid gap-2">
      {rows.map((r) => (
        <li key={r.key} title={`${r.label}: ${r.n} (${r.pct}%)`} className="grid grid-cols-[minmax(0,12rem)_1fr_5.5rem] items-center gap-3 text-[15px]">
          <span className="truncate">{r.label}</span>
          <span className="h-3 rounded-r bg-bg2"><span className="block h-3 rounded-r bg-p" style={{ width: `${(r.pct / max) * 100}%` }} /></span>
          <span className="text-right tabular-nums">{r.pct}% <span className="text-muted">({r.n})</span></span>
        </li>
      ))}
    </ul>
  );
}

function Daily({ rows }: { rows: Stats["daily"] }) {
  if (!rows.length) return <p className="mt-3 text-muted">No views in this period yet.</p>;
  const max = Math.max(...rows.map((r) => r.views), 1);
  return (
    <div className="mt-4">
      <div className="flex h-40 items-end gap-[2px] border-b border-d/15">
        {rows.map((r) => (
          <div key={r.day} className="group relative flex h-full max-w-12 flex-1 items-end" title={`${r.day}: ${r.views} views, ${r.viewers} devices, ${r.shares} shares`}>
            <div className="w-full rounded-t-[4px] bg-p" style={{ height: `${Math.max(2, (r.views / max) * 100)}%` }} />
            <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 rounded-lg bg-d px-2 py-1 text-xs whitespace-nowrap text-white group-hover:block">
              {r.day}: {r.views} views · {r.viewers} devices · {r.shares} shares
            </div>
          </div>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-xs text-muted"><span>{rows[0].day}</span><span>peak {max} views/day</span><span>{rows[rows.length - 1].day}</span></div>
    </div>
  );
}

interface Contact { source: string; name: string; email: string; phone: string; optedIn: boolean; consentAt: string | null; card: string; country: string; date: string }
interface OrderRow { id: string; date: string; paidAt: string; status: string; card: string; tier: string; amountInr: number; buyerEmail: string; fromName: string; toName: string; recipientEmail: string; message: string; photo: string; paymentId: string; provider: string; failReason: string; refundAmountInr: number; refundStatus: string; refundId: string; refundedAt: string; cardLink: string }

function useAdminList<T>(url: string, key: string, onAuthLost: () => void) {
  const [rows, setRows] = useState<T[] | null>(null);
  const [err, setErr] = useState("");
  const lost = useRef(onAuthLost);
  lost.current = onAuthLost;
  const load = useCallback(async () => {
    setErr("");
    const r = await fetch(url);
    if (r.status === 401) return lost.current();
    if (!r.ok) return setErr("Couldn't load the list.");
    setRows((await r.json())[key]);
  }, [url, key]);
  useEffect(() => { load(); }, [load]);
  return { rows, err, load };
}

const when = (iso: string) => (iso ? new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "–");
const YesNo = ({ yes }: { yes: boolean }) => <span className={`rounded-full px-2 py-0.5 text-sm font-bold ${yes ? "bg-t/15 text-t" : "bg-d/5 text-muted"}`}>{yes ? "Yes" : "No"}</span>;

function Contacts({ onAuthLost }: { onAuthLost: () => void }) {
  const { rows, err, load } = useAdminList<Contact>("/api/admin/contacts", "contacts", onAuthLost);
  const [q, setQ] = useState("");
  const [only, setOnly] = useState(false);
  const list = (rows ?? []).filter((c) => (!only || c.optedIn) && (!q || `${c.name} ${c.email} ${c.phone} ${c.card}`.toLowerCase().includes(q.toLowerCase())));
  const opted = (rows ?? []).filter((c) => c.optedIn).length;
  return (
    <>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Tile label="Contacts" value={rows?.length ?? 0} />
        <Tile label="Opted in" value={opted} sub="OK to send offers / reminders" />
        <Tile label="Emails (free downloads)" value={(rows ?? []).filter((c) => c.email).length} />
        <Tile label="Phones (free sends)" value={(rows ?? []).filter((c) => c.phone).length} />
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <input className="field max-w-xs py-2" placeholder="Search name, email, phone, card" value={q} onChange={(e) => setQ(e.target.value)} />
        <label className="chip cursor-pointer gap-2"><input type="checkbox" checked={only} onChange={(e) => setOnly(e.target.checked)} /> Opted in only</label>
        <button onClick={load} className="chip">Refresh</button>
        <a href="/api/admin/contacts.csv?optin=1" className="chip chip-on">Download opted-in (CSV)</a>
        <a href="/api/admin/contacts.csv" className="chip">Download all (CSV)</a>
      </div>
      <p className="mt-3 text-sm text-muted">Only message people marked <b>Yes</b>. A <b>No</b> means they gave details to use the card, not to hear from you. Free downloads leave an email; free sends leave a name and phone.</p>
      {err && <p className="mt-3 text-s">{err}</p>}
      <div className="panel mt-4 overflow-x-auto p-5">
        {rows && !list.length ? <p className="text-muted">{rows.length ? "No matches." : "Nobody has left details yet."}</p> : (
          <table className="w-full min-w-[900px] text-left text-[15px]">
            <thead><tr className="border-b-2 border-d/10">{["Date", "Source", "Name", "Email", "Phone", "Opted in", "Card", "Country"].map((h) => <th key={h} className="py-2 pr-3">{h}</th>)}</tr></thead>
            <tbody>
              {list.map((c, i) => (
                <tr key={i} className="border-b border-d/5 hover:bg-bg">
                  <td className="py-2 pr-3 whitespace-nowrap">{when(c.date)}</td>
                  <td className="py-2 pr-3">{c.source}</td>
                  <td className="py-2 pr-3 font-bold">{c.name || "–"}</td>
                  <td className="py-2 pr-3">{c.email ? <a className="hover:text-p" href={`mailto:${c.email}`}>{c.email}</a> : "–"}</td>
                  <td className="py-2 pr-3 whitespace-nowrap">{c.phone ? <a className="hover:text-p" href={`https://wa.me/${c.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener">{c.phone}</a> : "–"}</td>
                  <td className="py-2 pr-3"><YesNo yes={c.optedIn} /></td>
                  <td className="py-2 pr-3">{c.card}</td>
                  <td className="py-2 pr-3">{c.country ? countryName(c.country) : "–"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}

function Orders({ onAuthLost }: { onAuthLost: () => void }) {
  const { rows, err, load } = useAdminList<OrderRow>("/api/admin/orders", "orders", onAuthLost);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("paid");
  const [open, setOpen] = useState<string | null>(null);
  const list = (rows ?? []).filter((o) => (status === "all" || o.status === status) && (!q || `${o.buyerEmail} ${o.fromName} ${o.toName} ${o.recipientEmail} ${o.card} ${o.id} ${o.paymentId}`.toLowerCase().includes(q.toLowerCase())));
  const paid = (rows ?? []).filter((o) => o.status === "paid");
  const refunded = (rows ?? []).filter((o) => o.status === "refunded");
  const count = (s: string) => (rows ?? []).filter((o) => s === "all" || o.status === s).length;
  return (
    <>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Tile label="Paid orders" value={paid.length} sub={`${paid.filter((o) => o.photo === "yes").length} with a photo`} />
        <Tile label="Revenue (after refunds)" value={`₹${(paid.reduce((a, o) => a + o.amountInr, 0) + refunded.reduce((a, o) => a + o.amountInr - o.refundAmountInr, 0)).toLocaleString("en-IN")}`} sub="Before Razorpay fees and GST" />
        <Tile label="Refunded" value={refunded.length} sub={`₹${refunded.reduce((a, o) => a + o.refundAmountInr, 0).toLocaleString("en-IN")} returned`} />
        <Tile label="Failed / not finished" value={count("failed") + count("pending")} sub={`${count("failed")} failed · ${count("pending")} never paid`} />
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {([["paid", "Paid"], ["refunded", "Refunded"], ["failed", "Failed"], ["pending", "Not paid"], ["all", "All"]] as const).map(([k, l]) => (
          <button key={k} onClick={() => setStatus(k)} className={`chip ${status === k ? "chip-on" : ""}`} aria-pressed={status === k}>{l} ({count(k)})</button>
        ))}
        <input className="field max-w-xs py-2" placeholder="Search email, name, card, order or payment id" value={q} onChange={(e) => setQ(e.target.value)} />
        <button onClick={load} className="chip">Refresh</button>
      </div>
      <p className="mt-3 text-sm text-muted">Click an order for its details, the card link and refunds. The buyer&apos;s email is your customer. The <b>recipient email</b> is only for delivering that one card: don&apos;t add it to any marketing list. Downloads are in the Export tab.</p>
      {err && <p className="mt-3 text-s">{err}</p>}
      <div className="panel mt-4 overflow-x-auto p-5">
        {rows && !list.length ? <p className="text-muted">{rows.length ? "No orders match." : "No orders yet."}</p> : (
          <table className="w-full min-w-[1000px] text-left text-[15px]">
            <thead><tr className="border-b-2 border-d/10">{["Date", "Status", "Card", "Tier", "Amount", "Buyer email", "From", "To", "Recipient email (delivery only)"].map((h) => <th key={h} className="py-2 pr-3">{h}</th>)}</tr></thead>
            <tbody>
              {list.map((o) => (
                <Fragment key={o.id}>
                  <tr className={`cursor-pointer border-b border-d/5 hover:bg-bg ${open === o.id ? "bg-bg" : ""}`} onClick={() => setOpen(open === o.id ? null : o.id)} aria-expanded={open === o.id}>
                    <td className="py-2 pr-3 whitespace-nowrap">{when(o.paidAt || o.date)}</td>
                    <td className="py-2 pr-3"><StatusChip s={o.status} /></td>
                    <td className="py-2 pr-3">{o.card}</td>
                    <td className="py-2 pr-3">{o.tier}</td>
                    <td className="py-2 pr-3 tabular-nums">₹{o.amountInr}</td>
                    <td className="py-2 pr-3">{o.buyerEmail}</td>
                    <td className="py-2 pr-3">{o.fromName || "–"}</td>
                    <td className="py-2 pr-3 font-bold">{o.toName || "–"}</td>
                    <td className="py-2 pr-3 text-muted">{o.recipientEmail || "–"}</td>
                  </tr>
                  {open === o.id && <tr><td colSpan={9} className="bg-bg px-4 pb-5 pt-2"><OrderDetail o={o} onChanged={load} /></td></tr>}
                </Fragment>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}

function StatusChip({ s }: { s: string }) {
  const c = s === "paid" ? "bg-t/15 text-t" : s === "refunded" ? "bg-a/25 text-d" : s === "failed" ? "bg-s/15 text-s" : "bg-d/5 text-muted";
  return <span className={`rounded-full px-2 py-0.5 text-sm font-bold ${c}`}>{s === "pending" ? "not paid" : s}</span>;
}

function OrderDetail({ o, onChanged }: { o: OrderRow; onChanged: () => void }) {
  const [amount, setAmount] = useState(String(o.amountInr));
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  async function refund() {
    setBusy(true); setMsg("");
    const r = await fetch(`/api/admin/orders/${encodeURIComponent(o.id)}/refund`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ amountInr: Number(amount) }) });
    const b = await r.json().catch(() => ({}));
    setBusy(false); setConfirm(false);
    if (!r.ok) return setMsg(b.error ?? "Refund failed.");
    setMsg(`Refund started (${b.refund?.id}). Razorpay usually returns the money in 5-7 working days.`);
    onChanged();
  }
  const row = (k: string, v: React.ReactNode) => <div className="grid grid-cols-[10rem_1fr] gap-3 py-1"><dt className="text-muted">{k}</dt><dd className="min-w-0 break-words">{v || "–"}</dd></div>;
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <dl className="text-[15px]">
        {row("Order id", <code>{o.id}</code>)}
        {row("Created", when(o.date))}
        {row("Paid", o.paidAt ? when(o.paidAt) : "")}
        {row("Payment", o.paymentId ? <span><code>{o.paymentId}</code> via {o.provider}</span> : o.provider)}
        {o.failReason && row("Why it failed", <span className="text-s">{o.failReason}</span>)}
        {o.refundId && row("Refund", `₹${o.refundAmountInr} · ${o.refundStatus} · ${when(o.refundedAt)} · ${o.refundId}`)}
        {row("Message", o.message ? `“${o.message}”` : "")}
        {row("Photo", o.photo)}
      </dl>
      <div className="grid content-start gap-3">
        {o.cardLink && <a className="btn-ghost min-h-10 justify-self-start px-5 text-[15px]" href={o.cardLink} target="_blank" rel="noopener">Open the delivered card ↗</a>}
        <a className="text-sm font-bold text-p hover:underline" href={`/order/${o.id}`} target="_blank">Buyer&apos;s order page ↗</a>
        {o.status === "paid" && (
          <div className="panel grid gap-2 p-4">
            <b>Refund</b>
            <label className="flex items-center gap-2 text-[15px]">₹<input type="number" min={1} max={o.amountInr} step={1} className="field w-28 py-1.5" value={amount} onChange={(e) => { setAmount(e.target.value); setConfirm(false); }} /> of ₹{o.amountInr}</label>
            {!confirm ? (
              <button className="btn-ghost min-h-10 justify-self-start px-5 text-[15px]" onClick={() => setConfirm(true)} disabled={busy}>Refund ₹{amount || 0}…</button>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold">Send ₹{amount} back to {o.buyerEmail}? This can&apos;t be undone.</span>
                <button className="btn-primary min-h-10 px-5 text-[15px]" onClick={refund} disabled={busy}>{busy ? "Refunding…" : "Yes, refund"}</button>
                <button className="chip" onClick={() => setConfirm(false)}>Cancel</button>
              </div>
            )}
            <p className="text-xs text-muted">The card link keeps working after a refund.</p>
          </div>
        )}
        {msg && <p className="text-sm font-bold" role="status">{msg}</p>}
      </div>
    </div>
  );
}
