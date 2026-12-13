import { H, W } from "./types";

export const rnd = (i: number) => {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

export function snow(c: CanvasRenderingContext2D, t: number, n: number, col = "rgba(255,255,255,.85)", size = 5) {
  c.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const s = size * (0.4 + rnd(i + 3));
    const sp = 40 + 90 * rnd(i + 7);
    const y = ((rnd(i) * H + t * sp) % (H + 40)) - 20;
    const x = (rnd(i + 11) * W + Math.sin(t * 0.8 + i) * 30 + W) % W;
    c.beginPath();
    c.arc(x, y, s, 0, 7);
    c.fill();
  }
}

export function stars(c: CanvasRenderingContext2D, t: number, n: number) {
  for (let i = 0; i < n; i++) {
    const a = 0.3 + 0.7 * Math.abs(Math.sin(t * 1.5 + i * 1.7));
    c.fillStyle = `rgba(255,240,200,${a})`;
    c.beginPath();
    c.arc(rnd(i + 20) * W, rnd(i + 40) * H * 0.55, 1.5 + 2.5 * rnd(i + 5), 0, 7);
    c.fill();
  }
}

export function grad(c: CanvasRenderingContext2D, a: string, b: string) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, a);
  g.addColorStop(1, b);
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
}

export function burst(c: CanvasRenderingContext2D, x: number, y: number, p: number, r: number, hue: number, n: number) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const d = r * p;
    c.fillStyle = `hsla(${hue + i * 3},95%,65%,${1 - p})`;
    c.beginPath();
    c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d + p * p * 60, 6 * (1 - p) + 2, 0, 7);
    c.fill();
  }
}

export function tree(c: CanvasRenderingContext2D, x: number, y: number, s: number, col: string) {
  c.fillStyle = col;
  for (let k = 0; k < 3; k++) {
    const w = (1 - k * 0.25) * s;
    const ty = y - k * s * 0.45;
    c.beginPath();
    c.moveTo(x - w / 2, ty);
    c.lineTo(x + w / 2, ty);
    c.lineTo(x, ty - s * 0.7);
    c.closePath();
    c.fill();
  }
  c.fillStyle = "#5a3a22";
  c.fillRect(x - s * 0.06, y, s * 0.12, s * 0.15);
}

/** Scale everything drawn inside fn down to 60% around the bottom centre. */
export function shrink(c: CanvasRenderingContext2D, fn: () => void) {
  c.save();
  c.translate(540, 1330);
  c.scale(0.6, 0.6);
  c.translate(-540, -1330);
  fn();
  c.restore();
}
