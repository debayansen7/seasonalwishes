"use client";
import { createContext, useContext, useEffect, useId, useState } from "react";
import { sceneSvg } from "@/lib/scenes";
import { ONLY_SEASON, SEASONS, SEASON_ORDER, seasonForDate, seasonVars, type SeasonId } from "@/lib/seasons";

interface Value { season: SeasonId; current: SeasonId; setSeason: (s: SeasonId) => void }
const Ctx = createContext<Value>({ season: "winter", current: "winter", setSeason: () => {} });
export const useSeason = () => useContext(Ctx);

/**
 * Picks the skin from the month; visitors can switch and their choice is remembered.
 * The boot script in <head> has already applied it before paint.
 */
export function SeasonProvider({ initial, children }: { initial: SeasonId; children: React.ReactNode }) {
  const [season, setS] = useState<SeasonId>(initial);
  const [current] = useState<SeasonId>(() => seasonForDate());
  useEffect(() => {
    const s = document.documentElement.dataset.season as SeasonId | undefined;
    if (s && SEASONS[s] && s !== season) setS(s);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const setSeason = (s: SeasonId) => {
    setS(s);
    const r = document.documentElement;
    r.dataset.season = s;
    r.setAttribute("style", seasonVars(s));
    try { localStorage.setItem("sw.season", s); } catch { /* private mode */ }
  };
  return <Ctx.Provider value={{ season, current, setSeason }}>{children}</Ctx.Provider>;
}

export function SeasonSwitch({ className = "" }: { className?: string }) {
  const { season, setSeason } = useSeason();
  if (ONLY_SEASON) return null; // locked to one season: hide the switcher
  return (
    <div role="group" aria-label="Season" className={`flex rounded-full bg-white p-1 shadow-[0_6px_20px_rgba(0,0,0,.06)] ${className}`}>
      {SEASON_ORDER.map((s) => (
        <button key={s} type="button" aria-pressed={season === s} onClick={() => setSeason(s)}
          className={`min-h-10 rounded-full px-3.5 text-sm font-bold transition-colors sm:px-4 ${season === s ? "bg-p text-white" : "text-ink hover:bg-bg2"}`}>
          {SEASONS[s].name}
        </button>
      ))}
    </div>
  );
}

/** Illustrated season scene, sized by its parent. */
export function Scene({ season, v = 0, title, sub, className = "" }: { season: SeasonId; v?: number; title?: string; sub?: string; className?: string }) {
  const uid = "s" + useId().replace(/[^a-zA-Z0-9]/g, "");
  return <div className={`size-full ${className}`} dangerouslySetInnerHTML={{ __html: sceneSvg(season, uid, v, title, sub) }} />;
}
