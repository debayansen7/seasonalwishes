"use client";
import { useEffect, useRef } from "react";

const COLORS = ["#ffd76a", "#f5c451", "#fff1c1", "#e9e9f2", "#c9ccd6", "#ffffff", "#d4a537"];

/**
 * Gold and silver fireworks drawn on a canvas behind the hero.
 * `level` 0 = a burst now and then, 1 = busier (last minute), 2 = full show (midnight).
 * Nothing moves for visitors who ask for reduced motion.
 */
export default function Fireworks({ level = 0 }: { level?: 0 | 1 | 2 }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const lv = useRef(level);
  lv.current = level;

  useEffect(() => {
    const cv = ref.current;
    if (!cv || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = cv.getContext("2d")!;
    let w = 0, h = 0, raf = 0, last = performance.now(), next = 300;
    type P = { x: number; y: number; vx: number; vy: number; life: number; max: number; c: string; r: number; rocket?: boolean; ty?: number };
    let ps: P[] = [];
    const size = () => {
      const d = Math.min(devicePixelRatio || 1, 2);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * d; cv.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    size();
    const ro = new ResizeObserver(size); ro.observe(cv);
    const launch = () => {
      const x = w * (0.15 + Math.random() * 0.7);
      ps.push({ x, y: h, vx: (Math.random() - 0.5) * 0.6, vy: -(h * 0.011 + Math.random() * h * 0.004), life: 0, max: 999, c: "#fff1c1", r: 2, rocket: true, ty: h * (0.12 + Math.random() * 0.35) });
    };
    const burst = (x: number, y: number) => {
      const c = COLORS[(Math.random() * COLORS.length) | 0], c2 = COLORS[(Math.random() * COLORS.length) | 0];
      const n = 46 + ((Math.random() * 30) | 0), sp = 1.6 + Math.random() * 1.8;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2, s = sp * (0.6 + Math.random() * 0.5);
        ps.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0, max: 55 + Math.random() * 35, c: i % 3 ? c : c2, r: 1.4 + Math.random() * 1.2 });
      }
    };
    const tick = (t: number) => {
      const dt = Math.min(48, t - last); last = t;
      next -= dt;
      if (next <= 0) {
        launch();
        if (lv.current === 2) launch();
        next = lv.current === 2 ? 220 + Math.random() * 200 : lv.current === 1 ? 600 + Math.random() * 400 : 1400 + Math.random() * 1400;
      }
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0,0,0,.22)"; ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      const keep: P[] = [];
      for (const p of ps) {
        if (p.rocket) {
          p.x += p.vx; p.y += p.vy; p.vy *= 0.985;
          if (p.y <= p.ty! || p.vy > -1) { burst(p.x, p.y); continue; }
        } else {
          p.x += p.vx; p.y += p.vy; p.vx *= 0.975; p.vy = p.vy * 0.975 + 0.035; p.life++;
          if (p.life > p.max) continue;
        }
        const al = (p.rocket ? 1 : 1 - p.life / p.max) * (lv.current === 0 ? 0.7 : 1);
        ctx.globalAlpha = al; ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
        keep.push(p);
      }
      ctx.globalAlpha = 1;
      ps = keep;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const vis = () => { if (document.hidden) cancelAnimationFrame(raf); else { last = performance.now(); raf = requestAnimationFrame(tick); } };
    document.addEventListener("visibilitychange", vis);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); document.removeEventListener("visibilitychange", vis); };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 size-full" />;
}
