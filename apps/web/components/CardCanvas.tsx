"use client";
import { useEffect, useRef } from "react";
import { canvasFonts } from "@/app/fonts";
import { renderCard } from "@/lib/cards/render";
import { H, W, type CardDef, type RenderOptions, type Spark } from "@/lib/cards/types";

interface Props {
  card: CardDef;
  options?: RenderOptions;
  /** Starts inside a sealed envelope; first tap opens it. */
  sealed?: boolean;
  /** Change this value to seal the envelope again. */
  resealKey?: number;
  /** Canvas pixel width. 540 for big players, 300 for tiles. */
  resolution?: number;
  className?: string;
  label: string;
  interactive?: boolean;
}

/** Live animated card. Pauses when off screen; still frame for reduced motion. */
export default function CardCanvas({ card, options, sealed = false, resealKey = 0, resolution = 540, className = "", label, interactive = true }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const opts = useRef(options);
  const cardRef = useRef(card);
  const sparks = useRef<Spark[]>([]);
  const openAt = useRef<number | null>(sealed ? null : -1);
  const t0 = useRef(0);
  const draw = useRef<() => void>(() => {});
  opts.current = options;
  cardRef.current = card;

  useEffect(() => {
    openAt.current = sealed ? null : -1;
    draw.current();
  }, [sealed, resealKey]);

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    t0.current = performance.now();
    let raf = 0;
    let visible = true;
    const now = () => (performance.now() - t0.current) / 1000;
    const frame = () => {
      const t = reduce ? 2 : now();
      const s = cv.width / W;
      ctx.setTransform(s, 0, 0, s, 0, 0);
      const env = openAt.current === -1 ? null : openAt.current == null ? 0 : Math.min(1, (now() - openAt.current) / 0.9);
      renderCard(ctx, cardRef.current, t, { ...opts.current, sparks: sparks.current, envelope: env }, canvasFonts);
    };
    const loop = () => {
      frame();
      if (!reduce && visible) raf = requestAnimationFrame(loop);
    };
    draw.current = () => { if (reduce || !visible) frame(); };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) loop();
    });
    io.observe(cv);
    document.fonts?.ready.then(() => frame());
    loop();
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, []);

  // Redraw still frames when options change under reduced motion.
  useEffect(() => { draw.current(); }, [options, card]);

  const onPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!interactive) return;
    const now = (performance.now() - t0.current) / 1000;
    if (openAt.current === null) { openAt.current = now; draw.current(); return; }
    const r = e.currentTarget.getBoundingClientRect();
    sparks.current = [...sparks.current.slice(-5), {
      x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H, t0: now, hue: Math.floor(Math.random() * 360),
    }];
  };

  return (
    <canvas
      ref={ref}
      width={resolution}
      height={Math.round((resolution * H) / W)}
      onPointerDown={onPointer}
      role="img"
      aria-label={label}
      className={`block aspect-[4/5] w-full touch-manipulation select-none ${interactive ? "cursor-pointer" : ""} ${className}`}
    />
  );
}
