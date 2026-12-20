"use client";
import { useEffect, useRef } from "react";
import type { Season } from "@/lib/seasons";

/** Falling snow / petals / leaves or rising sun motes. Fills its positioned parent. */
export default function Fx({ kind, color, count }: { kind: Season["fx"]; color: string; count: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(2, devicePixelRatio || 1);
    let W = 0, H = 0, raf = 0, on = true;
    const size = () => {
      const r = cv.parentElement!.getBoundingClientRect();
      W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    const ro = new ResizeObserver(size); ro.observe(cv.parentElement!);
    const P = Array.from({ length: count }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random(), s: Math.random(), a: Math.random() * 6.28, t: Math.random() * 100 }));
    const pal = kind === "petals" ? ["#ff8fb1", "#f46d98", "#ffc2d4", "#e0507e", "#ffffff"] : ["#e8732c", "#c9442a", "#f2a541", "#8e2c1c", "#d9902f"];
    const step = () => {
      ctx.clearRect(0, 0, W, H);
      for (const p of P) {
        if (kind === "snow") {
          p.y += 0.4 + p.s * 1.1; p.x += Math.sin((p.t += 0.01) + p.a) * 0.4;
          if (p.y > H) { p.y = -5; p.x = Math.random() * W; }
          ctx.globalAlpha = 0.35 + p.r * 0.6; ctx.fillStyle = color;
          ctx.beginPath(); ctx.arc(p.x, p.y, 0.6 + p.r * 2.4, 0, 6.28); ctx.fill();
        } else if (kind === "motes") {
          p.y -= 0.12 + p.s * 0.35; p.x += Math.sin((p.t += 0.015) + p.a) * 0.5;
          if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
          const rad = 1 + p.r * 2.2, fl = 0.45 + Math.abs(Math.sin(p.t * 2 + p.a)) * 0.55;
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad * 3);
          g.addColorStop(0, color); g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.globalAlpha = fl * (0.4 + p.s * 0.6); ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(p.x, p.y, rad * 3, 0, 6.28); ctx.fill();
        } else {
          p.y += 0.35 + p.s * 0.9; p.a += 0.015 + p.r * 0.03; p.x += Math.sin((p.t += 0.012)) * 0.7 + 0.25;
          if (p.y > H + 10) { p.y = -10; p.x = Math.random() * W; }
          if (p.x > W + 10) p.x = -10;
          const w = kind === "petals" ? 3 + p.r * 5 : 5 + p.r * 8;
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.scale(1, Math.abs(Math.cos(p.a * 1.4)) * 0.8 + 0.2);
          ctx.globalAlpha = 0.65 + p.s * 0.35; ctx.fillStyle = pal[Math.floor(p.r * pal.length)];
          ctx.beginPath();
          if (kind === "petals") ctx.ellipse(0, 0, w, w * 0.6, 0, 0, 6.28);
          else { ctx.moveTo(-w, 0); ctx.quadraticCurveTo(0, -w * 0.7, w, 0); ctx.quadraticCurveTo(0, w * 0.7, -w, 0); }
          ctx.fill(); ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
    };
    for (let i = 0; i < 140; i++) step();
    const loop = () => { step(); if (on) raf = requestAnimationFrame(loop); };
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting && !reduce; cancelAnimationFrame(raf); if (on) loop(); });
    io.observe(cv);
    step();
    return () => { on = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, [kind, color, count]);
  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 z-[2] size-full" />;
}
