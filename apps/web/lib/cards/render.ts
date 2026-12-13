import { burst } from "./draw";
import { H, W, type CardDef, type RenderOptions } from "./types";

export interface Fonts { display: string; sans: string; script: string }

function wrapText(c: CanvasRenderingContext2D, s: string, x: number, y: number, max: number, lh: number) {
  const words = s.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (c.measureText(test).width > max && line) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  lines.slice(0, 3).forEach((l, i) => c.fillText(l, x, y + i * lh));
}

/** Draws one frame of a card into a context already scaled to 1080 x 1350 units. */
export function renderCard(c: CanvasRenderingContext2D, card: CardDef, t: number, o: RenderOptions, f: Fonts) {
  c.save();
  card.draw(c, t);
  c.restore();

  const slot = card.face;
  if (slot && o.face) {
    c.save();
    c.beginPath(); c.arc(slot.x, slot.y, slot.r, 0, 7); c.clip();
    const s = Math.max((slot.r * 2) / o.face.width, (slot.r * 2) / o.face.height) * (o.zoom ?? 1.2);
    const w = o.face.width * s, h = o.face.height * s;
    c.drawImage(o.face.image, slot.x - w / 2 + (o.px ?? 0) * slot.r, slot.y - h / 2 + (o.py ?? 0) * slot.r, w, h);
    c.restore();
    c.strokeStyle = card.accent; c.lineWidth = 12;
    c.beginPath(); c.arc(slot.x, slot.y, slot.r, 0, 7); c.stroke();
  }

  c.save();
  c.textAlign = "center";
  c.fillStyle = card.ink;
  c.shadowColor = "rgba(0,0,0,.25)";
  c.shadowBlur = card.ink === "#ffffff" ? 12 : 0;
  let y = card.textY;
  if (o.to) { c.font = `400 72px ${f.script}`; c.fillText(`Dear ${o.to}`, 540, y - 110); }
  c.font = `400 96px ${f.display}`;
  c.fillText(card.head, 540, y);
  if (card.year) {
    c.fillStyle = card.accent; c.font = `400 120px ${f.display}`;
    c.fillText("2027", 540, y + 120);
    c.fillStyle = card.ink; y += 110;
  }
  c.font = `500 40px ${f.sans}`;
  wrapText(c, o.message || card.defaultMessage, 540, y + 80, 860, 52);
  if (o.from) { c.font = `400 64px ${f.script}`; c.fillText(`— ${o.from}`, 540, Math.min(y + 250, 1290)); }
  c.shadowBlur = 0;
  if (o.watermark) {
    c.globalAlpha = 0.75; c.font = `700 26px ${f.sans}`; c.textAlign = "right";
    c.fillText("seasonalwishes · free card", 1050, 1325);
    c.globalAlpha = 1;
  }
  c.restore();

  if (o.sparks) for (const s of o.sparks) {
    const p = (t - s.t0) / 1.1;
    if (p >= 0 && p < 1) burst(c, s.x, s.y, p, 220, s.hue, 26);
  }

  if (o.envelope != null && o.envelope < 1) drawEnvelope(c, o.envelope, t, o.envelopeLabel ?? "Tap to open", o.to, o.from, f);
}

function drawEnvelope(c: CanvasRenderingContext2D, p: number, t: number, label: string, to: string | undefined, from: string | undefined, f: Fonts) {
  const e = p * p * (3 - 2 * p);
  c.save();
  c.globalAlpha = 1 - e * 0.6;
  c.translate(0, e * H * 1.05);
  c.fillStyle = "#f7f8fb"; c.fillRect(0, 0, W, H);
  c.fillStyle = "#e6ebf4";
  c.beginPath(); c.moveTo(0, H); c.lineTo(W / 2, H * 0.52); c.lineTo(W, H); c.closePath(); c.fill();
  c.save(); c.scale(1, Math.max(0.02, 1 - e * 2));
  c.fillStyle = "#d6deec";
  c.beginPath(); c.moveTo(0, 0); c.lineTo(W / 2, H * 0.5); c.lineTo(W, 0); c.closePath(); c.fill();
  c.restore();
  c.strokeStyle = "#d7263d"; c.lineWidth = 18; c.setLineDash([60, 40]); c.strokeRect(20, 20, W - 40, H - 40); c.setLineDash([]);
  const pulse = 1 + (p ? 0 : 0.05 * Math.sin(t * 4));
  c.fillStyle = "#a3122a"; c.beginPath(); c.arc(W / 2, H * 0.5, 92 * pulse, 0, 7); c.fill();
  c.fillStyle = "#f2b632"; c.font = `400 80px ${f.display}`; c.textAlign = "center"; c.textBaseline = "middle";
  c.fillText("SW", W / 2, H * 0.5 + 4);
  c.textBaseline = "alphabetic";
  c.fillStyle = "#0e1b33";
  if (to) { c.font = `400 84px ${f.script}`; c.fillText(`For ${to}`, W / 2, H * 0.28); }
  if (from) { c.font = `500 40px ${f.sans}`; c.fillText(`from ${from}`, W / 2, H * 0.34); }
  c.font = `700 44px ${f.sans}`; c.fillText(label, W / 2, H * 0.74);
  c.restore();
}
