import { burst, grad, rnd, shrink, snow, stars, tree } from "./draw";
import { H, W, type CardDef } from "./types";

/**
 * Beta placeholder designs. Replace or add cards here: each card is data
 * plus a draw() function, so the pages never need to change.
 */
export const CARDS: CardDef[] = [
  {
    id: "silent-pine", name: "Silent pine", occasion: "christmas", style: "snowy-night", placeholder: true,
    head: "Merry Christmas", defaultMessage: "Peace, warmth and quiet snowy nights",
    ink: "#ffffff", accent: "#f2b632", textY: 540, face: { x: 540, y: 220, r: 110 },
    draw(c, t) {
      grad(c, "#0b1f3d", "#1f3a66");
      stars(c, t, 40);
      shrink(c, () => {
        c.fillStyle = "#eef3fa";
        c.beginPath(); c.ellipse(540, 1330, 820, 260, 0, 0, 7); c.fill();
        tree(c, 230, 1110, 300, "#0e4a35"); tree(c, 850, 1120, 260, "#0e4a35"); tree(c, 540, 1080, 460, "#13603f");
        for (let i = 0; i < 9; i++) {
          const a = 0.5 + 0.5 * Math.sin(t * 3 + i);
          c.fillStyle = i % 2 ? `rgba(242,182,50,${a})` : `rgba(215,38,61,${a})`;
          c.beginPath(); c.arc(440 + rnd(i) * 200, 820 + rnd(i + 9) * 240, 14, 0, 7); c.fill();
        }
      });
      snow(c, t, 90);
    },
  },
  {
    id: "red-bauble", name: "Your face bauble", occasion: "christmas", style: "starring-you", placeholder: true,
    head: "Merry Christmas", defaultMessage: "May your days be merry and bright",
    ink: "#ffffff", accent: "#f2b632", textY: 1000, face: { x: 540, y: 560, r: 200 },
    draw(c, t) {
      grad(c, "#a3122a", "#d7263d");
      c.save(); c.translate(540, 0); c.rotate(Math.sin(t * 1.4) * 0.06);
      c.strokeStyle = "#f2b632"; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 320); c.stroke();
      c.fillStyle = "#f2b632"; c.fillRect(-45, 320, 90, 50);
      const g = c.createRadialGradient(-70, 480, 30, 0, 560, 250);
      g.addColorStop(0, "#2fa36f"); g.addColorStop(1, "#0f3d2e");
      c.fillStyle = g; c.beginPath(); c.arc(0, 560, 240, 0, 7); c.fill();
      c.strokeStyle = "rgba(242,182,50,.8)"; c.lineWidth = 8; c.beginPath(); c.ellipse(0, 560, 240, 60, 0, 0, 7); c.stroke();
      c.restore();
      snow(c, t, 70);
    },
  },
  {
    id: "snowy-wreath", name: "Snowy wreath", occasion: "christmas", style: "hand-drawn", placeholder: true,
    head: "Season’s Greetings", defaultMessage: "Wishing you joy at your door all season",
    ink: "#0f3d2e", accent: "#d7263d", textY: 1010, face: { x: 540, y: 560, r: 180 },
    draw(c, t) {
      grad(c, "#f7f4ee", "#e2ece6");
      for (let i = 0; i < 46; i++) {
        const a = (i / 46) * Math.PI * 2, r = 270 + Math.sin(i * 2.3) * 14;
        c.fillStyle = i % 3 ? "#165a43" : "#0f3d2e";
        c.beginPath(); c.ellipse(540 + Math.cos(a) * r, 560 + Math.sin(a) * r, 58, 30, a + 1, 0, 7); c.fill();
      }
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2 + 0.2, p = 0.85 + 0.15 * Math.sin(t * 2 + i);
        c.fillStyle = "#d7263d"; c.beginPath(); c.arc(540 + Math.cos(a) * 285, 560 + Math.sin(a) * 285, 14 * p, 0, 7); c.fill();
      }
      c.fillStyle = "#d7263d";
      c.beginPath(); c.moveTo(540, 850); c.lineTo(430, 800); c.lineTo(430, 900); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(540, 850); c.lineTo(650, 800); c.lineTo(650, 900); c.closePath(); c.fill();
      c.beginPath(); c.arc(540, 850, 26, 0, 7); c.fill();
      snow(c, t, 60, "rgba(160,190,175,.7)");
    },
  },
  {
    id: "snowman-night", name: "Snowman you", occasion: "christmas", style: "starring-you", placeholder: true,
    head: "Merry Christmas", defaultMessage: "Stay warm, stay silly, stay together",
    ink: "#ffffff", accent: "#f2b632", textY: 420, face: { x: 540, y: 870, r: 80 },
    draw(c, t) {
      grad(c, "#0d2240", "#1f4f7a");
      stars(c, t, 50);
      shrink(c, () => {
        c.fillStyle = "#f3f6fa";
        c.beginPath(); c.ellipse(540, 1320, 900, 280, 0, 0, 7); c.fill();
        c.beginPath(); c.arc(540, 960, 230, 0, 7); c.fill();
        c.beginPath(); c.arc(540, 740, 170, 0, 7); c.fill();
        c.beginPath(); c.arc(540, 560, 130, 0, 7); c.fill();
        c.fillStyle = "#d7263d"; c.fillRect(420, 650, 240, 46); c.fillRect(600, 650, 46, 150);
        c.fillStyle = "#14221c";
        for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(540, 720 + i * 60, 13, 0, 7); c.fill(); }
        const w = Math.sin(t * 3) * 0.3;
        c.strokeStyle = "#5a3a22"; c.lineWidth = 12;
        c.beginPath(); c.moveTo(380, 760); c.lineTo(240, 660 + w * 80); c.stroke();
        c.beginPath(); c.moveTo(700, 760); c.lineTo(840, 700); c.stroke();
      });
      snow(c, t, 100);
    },
  },
  {
    id: "window-candle", name: "Window candle", occasion: "christmas", style: "retro", placeholder: true,
    head: "Silent Night", defaultMessage: "A little light for you this Christmas",
    ink: "#fff2d6", accent: "#f2b632", textY: 420, face: { x: 540, y: 790, r: 105 },
    draw(c, t) {
      grad(c, "#1a1410", "#2c1d12");
      shrink(c, () => {
        const f = 1 + 0.06 * Math.sin(t * 9) + 0.04 * Math.sin(t * 13);
        const g = c.createRadialGradient(540, 760, 10, 540, 760, 520 * f);
        g.addColorStop(0, "rgba(255,196,90,.55)"); g.addColorStop(1, "rgba(255,196,90,0)");
        c.fillStyle = g; c.fillRect(-400, -400, W + 800, H + 800);
        c.fillStyle = "#f6ecd8"; c.fillRect(480, 800, 120, 330);
        c.fillStyle = "#ffcc55"; c.beginPath(); c.ellipse(540, 740, 26 * f, 66 * f, Math.sin(t * 4) * 0.08, 0, 7); c.fill();
        c.fillStyle = "#fff6d8"; c.beginPath(); c.ellipse(540, 758, 10, 28, 0, 0, 7); c.fill();
        c.fillStyle = "#0f3d2e";
        for (let i = 0; i < 18; i++) { c.beginPath(); c.ellipse(340 + i * 24, 1140 + Math.sin(i) * 10, 40, 18, i, 0, 7); c.fill(); }
        c.fillStyle = "#d7263d";
        for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(380 + i * 80, 1130, 12, 0, 7); c.fill(); }
      });
      snow(c, t, 40, "rgba(255,240,220,.5)", 4);
    },
  },
  {
    id: "midnight-fireworks", name: "Midnight fireworks", occasion: "newyear", style: "black-gold", placeholder: true,
    head: "Happy New Year", defaultMessage: "Here’s to a bright, bold 2027",
    ink: "#ffffff", accent: "#f2b632", year: true, textY: 1000, face: { x: 540, y: 430, r: 150 },
    draw(c, t) {
      grad(c, "#060b1f", "#14224a");
      stars(c, t, 60);
      const B: [number, number, number, number][] = [[260, 330, 0, 40], [820, 280, 1.1, 350], [540, 520, 0.55, 10], [200, 620, 1.7, 200], [880, 640, 0.3, 130]];
      for (const [x, y, o, h] of B) { const p = ((t * 0.45 + o) % 1.6) / 1.6; burst(c, x, y, Math.min(p * 1.3, 1), 210, h, 28); }
      c.fillStyle = "#0a1330"; c.fillRect(0, 1180, W, 170);
      for (let i = 0; i < 14; i++) {
        const h = 60 + rnd(i) * 120;
        c.fillStyle = "#0a1330"; c.fillRect(i * 80, 1180 - h, 70, h);
        if (rnd(i + 2) > 0.4) { c.fillStyle = "rgba(242,182,50,.7)"; c.fillRect(i * 80 + 20, 1180 - h + 20, 14, 14); }
      }
    },
  },
  {
    id: "golden-countdown", name: "Golden countdown", occasion: "newyear", style: "black-gold", placeholder: true,
    head: "Happy New Year", defaultMessage: "New year, new chapters, same old love",
    ink: "#2a1d00", accent: "#a3122a", year: true, textY: 800, face: { x: 540, y: 360, r: 170 },
    draw(c, t) {
      grad(c, "#ffd36a", "#f2b632");
      const cols = ["#a3122a", "#0f3d2e", "#ffffff", "#14224a"];
      for (let i = 0; i < 70; i++) {
        const y = ((rnd(i) * H + t * (80 + rnd(i + 1) * 120)) % (H + 40)) - 20;
        const x = rnd(i + 5) * W + Math.sin(t + i) * 20;
        c.save(); c.translate(x, y); c.rotate(t * 2 + i); c.fillStyle = cols[i % 4]; c.fillRect(-9, -4, 18, 8); c.restore();
      }
    },
  },
  {
    id: "midnight-toast", name: "Midnight toast", occasion: "newyear", style: "retro", placeholder: true,
    head: "Cheers to 2027", defaultMessage: "Clink! To health, luck and long talks",
    ink: "#ffffff", accent: "#f2b632", textY: 300, face: { x: 540, y: 1200, r: 110 },
    draw(c, t) {
      grad(c, "#0b3b3a", "#06201f");
      const k = Math.max(0, Math.sin(t * 1.6)) * 0.12;
      const glass = (x: number, a: number) => {
        c.save(); c.translate(x, 1050); c.rotate(a);
        c.fillStyle = "rgba(255,255,255,.18)";
        c.beginPath(); c.moveTo(-90, -430); c.lineTo(90, -430); c.lineTo(40, -170); c.lineTo(-40, -170); c.closePath(); c.fill();
        c.fillStyle = "rgba(242,182,50,.85)";
        c.beginPath(); c.moveTo(-76, -360); c.lineTo(76, -360); c.lineTo(40, -180); c.lineTo(-40, -180); c.closePath(); c.fill();
        c.fillStyle = "rgba(255,255,255,.4)"; c.fillRect(-6, -170, 12, 170); c.fillRect(-60, -6, 120, 12);
        for (let i = 0; i < 8; i++) {
          const y = -180 - ((t * 90 + i * 40) % 180);
          c.fillStyle = "rgba(255,255,255,.8)"; c.beginPath(); c.arc(-30 + rnd(i) * 60, y, 4, 0, 7); c.fill();
        }
        c.restore();
      };
      glass(410, 0.22 - k); glass(670, -0.22 + k);
      if (k > 0.1) for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        c.fillStyle = "#f2b632"; c.beginPath(); c.arc(540 + Math.cos(a) * 70, 640 + Math.sin(a) * 70, 6, 0, 7); c.fill();
      }
      snow(c, t, 40, "rgba(242,182,50,.5)", 4);
    },
  },
];

export const getCard = (id: string) => CARDS.find((c) => c.id === id) ?? null;
export const DEFAULT_CARD_ID = "red-bauble";
