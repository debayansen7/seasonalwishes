"use client";
import { useEffect, useRef } from "react";
import type { FaceImage } from "@/lib/cards/types";

export interface Crop { zoom: number; px: number; py: number }

/** Circle crop: drag to move, pinch or slider to zoom. Values match the card's face slot maths. */
export default function FaceCropper({ face, crop, onChange }: { face: FaceImage; crop: Crop; onChange: (c: Crop) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const last = useRef<{ crop: Crop; dist: number } | null>(null);
  const SIZE = 320, R = 150;

  useEffect(() => {
    const c = ref.current!.getContext("2d")!;
    c.clearRect(0, 0, SIZE, SIZE);
    c.fillStyle = "#162a4d"; c.fillRect(0, 0, SIZE, SIZE);
    const s = Math.max((R * 2) / face.width, (R * 2) / face.height) * crop.zoom;
    const w = face.width * s, h = face.height * s;
    c.save(); c.globalAlpha = 0.35;
    c.drawImage(face.image, SIZE / 2 - w / 2 + crop.px * R, SIZE / 2 - h / 2 + crop.py * R, w, h);
    c.restore();
    c.save(); c.beginPath(); c.arc(SIZE / 2, SIZE / 2, R, 0, 7); c.clip();
    c.drawImage(face.image, SIZE / 2 - w / 2 + crop.px * R, SIZE / 2 - h / 2 + crop.py * R, w, h);
    c.restore();
    c.strokeStyle = "#f2b632"; c.lineWidth = 4; c.beginPath(); c.arc(SIZE / 2, SIZE / 2, R, 0, 7); c.stroke();
  }, [face, crop]);

  const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
  const onDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    last.current = { crop, dist: dist() };
  };
  const dist = () => {
    const p = [...pointers.current.values()];
    return p.length > 1 ? Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) : 0;
  };
  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev || !last.current) return;
    const scale = SIZE / e.currentTarget.getBoundingClientRect().width;
    if (pointers.current.size > 1) {
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const d = dist();
      if (last.current.dist) onChange({ ...crop, zoom: clamp((last.current.crop.zoom * d) / last.current.dist, 1, 4) });
      return;
    }
    const dx = ((e.clientX - prev.x) * scale) / R, dy = ((e.clientY - prev.y) * scale) / R;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    onChange({ ...crop, px: clamp(crop.px + dx, -2, 2), py: clamp(crop.py + dy, -2, 2) });
  };
  const onUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    last.current = pointers.current.size ? { crop, dist: dist() } : null;
  };

  return (
    <div>
      <canvas ref={ref} width={SIZE} height={SIZE} className="mx-auto block w-full max-w-[300px] cursor-grab touch-none rounded-2xl"
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
        role="img" aria-label="Your photo in the crop circle. Drag to move, pinch to zoom." />
      <label htmlFor="zoom" className="mt-4 block text-sm font-bold">Zoom</label>
      <input id="zoom" type="range" min={1} max={4} step={0.01} value={crop.zoom}
        onChange={(e) => onChange({ ...crop, zoom: +e.target.value })} className="h-10 w-full accent-berry" />
      <p className="text-sm text-muted">Drag the photo to move it. Pinch to zoom on a phone.</p>
    </div>
  );
}
