"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { SECTION_LABELS, type HomeLayout } from "@/lib/homeLayout";

/** admin > Homepage: turn sections on or off, change their order, edit the hero text. Saved changes show on the next page load. */
export function HomepageEditor({ onAuthLost }: { onAuthLost: () => void }) {
  const [l, setL] = useState<HomeLayout | null>(null);
  const [defaults, setDefaults] = useState<HomeLayout | null>(null);
  const [dirty, setDirty] = useState(false);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const lost = useRef(onAuthLost);
  lost.current = onAuthLost;
  const load = useCallback(async () => {
    const r = await fetch("/api/admin/home");
    if (r.status === 401) { lost.current(); return; }
    if (!r.ok) { setMsg("Couldn't load the homepage settings."); return; }
    const j = await r.json(); setL(j.layout); setDefaults(j.defaults); setDirty(false);
  }, []);
  useEffect(() => { load(); }, [load]);
  if (!l) return <p className="text-muted">{msg || "Loading…"}</p>;
  const change = (n: HomeLayout) => { setL(n); setDirty(true); setMsg(""); };
  const move = (i: number, d: number) => {
    const j = i + d; if (j < 0 || j >= l.sections.length) return;
    const s = [...l.sections]; [s[i], s[j]] = [s[j], s[i]]; change({ ...l, sections: s });
  };
  const toggle = (i: number) => change({ ...l, sections: l.sections.map((s, k) => (k === i ? { ...s, on: !s.on } : s)) });
  const hero = (k: keyof HomeLayout["hero"], v: string) => change({ ...l, hero: { ...l.hero, [k]: v } });
  async function save() {
    setBusy(true); setMsg("");
    const r = await fetch("/api/admin/home", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ sections: l!.sections, hero: l!.hero }) });
    setBusy(false);
    if (r.status === 401) { lost.current(); return; }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { setMsg(j.error || "Couldn't save. Try again."); return; }
    setL(j.layout); setDirty(false); setMsg("Saved. Reload the homepage to see it.");
  }
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <a href="/" target="_blank" className="font-bold text-p hover:underline">Open the homepage ↗</a>
        {defaults && <button className="btn-ghost min-h-10 px-4 text-sm" onClick={() => change({ ...defaults })}>Back to the default</button>}
        <button className="btn-primary ml-auto min-h-11 px-6 text-base disabled:opacity-50" disabled={!dirty || busy} onClick={save}>{busy ? "Saving…" : "Save homepage"}</button>
      </div>
      {msg && <p className="mt-3 font-bold text-t">{msg}</p>}
      <p className="mt-3 text-sm text-muted">This sets the New Year homepage. Top of the list shows first. Switched-off sections are hidden, not deleted. Nothing changes on the site until you press Save homepage. No deploy, no downtime.</p>
      <div className="mt-4 grid gap-6 lg:grid-cols-2">
        <section>
          <h2 className="text-xl font-extrabold">Sections</h2>
          <ol className="panel mt-2 divide-y divide-d/5 p-2">
            {l.sections.map((s, i) => (
              <li key={s.id} className={`flex items-center gap-3 px-2 py-2 ${s.on ? "" : "opacity-50"}`}>
                <span className="w-6 text-right font-mono text-sm text-muted">{i + 1}</span>
                <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2">
                  <input type="checkbox" checked={s.on} onChange={() => toggle(i)} className="size-5" />
                  <b>{SECTION_LABELS[s.id] ?? s.id}</b>
                </label>
                <button aria-label={`Move ${SECTION_LABELS[s.id]} up`} className="btn-ghost min-h-9 w-10 px-0 text-lg" onClick={() => move(i, -1)} disabled={i === 0}>↑</button>
                <button aria-label={`Move ${SECTION_LABELS[s.id]} down`} className="btn-ghost min-h-9 w-10 px-0 text-lg" onClick={() => move(i, 1)} disabled={i === l.sections.length - 1}>↓</button>
              </li>
            ))}
          </ol>
          <p className="mt-2 text-xs text-muted">Photo card shows only while paid cards are on and a New Year photo card is live.</p>
        </section>
        <section>
          <h2 className="text-xl font-extrabold">Hero text</h2>
          <div className="panel mt-2 grid gap-3 p-4">
            <label className="grid gap-1"><span className="text-sm font-bold">Headline (gold)</span>
              <input className="field" maxLength={40} value={l.hero.title} onChange={(e) => hero("title", e.target.value)} /></label>
            <label className="grid gap-1"><span className="text-sm font-bold">Second line (silver, can be empty)</span>
              <input className="field" maxLength={40} value={l.hero.sub} onChange={(e) => hero("sub", e.target.value)} /></label>
            <label className="grid gap-1"><span className="text-sm font-bold">Line under it ({l.hero.line.length}/220)</span>
              <textarea className="field min-h-24" maxLength={220} value={l.hero.line} onChange={(e) => hero("line", e.target.value)} /></label>
            <p className="text-xs text-muted">At midnight on 1 January the second line changes to &quot;2027!&quot; by itself.</p>
          </div>
        </section>
      </div>
    </>
  );
}
