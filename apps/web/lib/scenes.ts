import type { SeasonId } from "./seasons";

/** Illustrated season scenes (SVG strings), ported from the Snow Globe design files. */

function prng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const uni = (r: () => number, a: number, b: number) => a + (b - a) * r();
const pick = <T,>(r: () => number, a: T[]) => a[Math.floor(r() * a.length)];

const SKIES: Record<SeasonId, string[][]> = {
  winter: [["#4b5cf0", "#b28cff", "#ffc2dc"], ["#2b3aa8", "#7a6cf0", "#ffb3c8"], ["#1f6fd1", "#7fc4ff", "#e8f4ff"]],
  spring: [["#f6b8cc", "#fbdcd6", "#fff2df"], ["#c9b6ee", "#f3cde0", "#fff0dc"], ["#a9d8ee", "#dff0e8", "#fff6e0"]],
  summer: [["#3b2a6b", "#c9567a", "#ff9a5a", "#ffd27a"], ["#1d3f6e", "#4f8fc0", "#f7b267", "#ffe0a0"], ["#5a1f4f", "#e0546a", "#ff8f4a", "#ffc56a"]],
  autumn: [["#26122c", "#7e3328", "#e07a34"], ["#1a1430", "#5b2d4a", "#d0663a"], ["#2b1410", "#8a4a1a", "#f0a040"]],
  newyear: [["#07061c", "#1c1660", "#4a2fd6"], ["#050414", "#231a5e", "#6b3fd8"], ["#0a0820", "#2a1a6a", "#8a3fc8"]],
};
const INK: Record<SeasonId, string> = { winter: "#ffffff", spring: "#8a3a55", summer: "#fff3dc", autumn: "#ffe2b0", newyear: "#ffe7a3" };

const grad = (id: string, cols: string[]) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${cols.map((c, k) => `<stop offset="${(k / (cols.length - 1)).toFixed(2)}" stop-color="${c}"/>`).join("")}</linearGradient>`;

function blobs(cx: number, cy: number, rx: number, ry: number, n: number, cols: string[], rmin: number, rmax: number, seed: number) {
  const r = prng(seed); let out = "";
  for (let k = 0; k < n; k++) {
    const x = cx + uni(r, -rx, rx), y = cy + uni(r, -ry, ry);
    if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 > 1) continue;
    out += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${uni(r, rmin, rmax).toFixed(0)}" fill="${pick(r, cols)}" opacity="${uni(r, 0.75, 1).toFixed(2)}"/>`;
  }
  return out;
}

function winter(v: number, i: string) {
  const s = SKIES.winter[v];
  const trees = ([[40, 392, 1.1, "#0f9d8a"], [84, 404, 0.8, "#12b39c"], [330, 390, 1.2, "#0f9d8a"], [370, 404, 0.85, "#12b39c"]] as const)
    .map(([x, y, k, c]) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 -70 L22 -30 H12 L30 0 H-30 L-12 -30 H-22Z" fill="${c}"/><path d="M0 -70 L10 -52 L-10 -52Z" fill="#fff"/><rect x="-4" y="0" width="8" height="10" fill="#6a3a2a"/></g>`).join("");
  const cols = ["#ff4f8b", "#ffd23f", "#3ee0c8", "#ff8a00"];
  let lights = "";
  for (let x = 150, k = 0; x < 262; x += 12, k++) lights += `<circle cx="${x}" cy="${(352 + ((x - 150) / 60) ** 2 * 6).toFixed(0)}" r="3" fill="${cols[k % 4]}"/>`;
  return `<defs>${grad(i + "k", s)}<radialGradient id="${i}g"><stop offset="0" stop-color="#fff3c4" stop-opacity=".9"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient></defs>
<rect width="400" height="500" fill="url(#${i}k)"/><circle cx="300" cy="120" r="70" fill="url(#${i}g)"/><circle cx="300" cy="120" r="26" fill="#fff8e0"/>
<path d="M0 330 Q100 290 200 320 T400 300 V500 H0Z" fill="#dfe7ff"/><path d="M0 380 Q130 340 240 372 T400 360 V500 H0Z" fill="#f4f7ff"/>${trees}
<g transform="translate(150 352)"><rect width="112" height="70" fill="#e8364f"/><path d="M-14 4 L56 -40 L126 4Z" fill="#fff"/><path d="M-10 4 L56 -34 L122 4Z" fill="#8b1d3a" transform="translate(0 6)"/><rect x="14" y="22" width="22" height="20" fill="#ffd23f"/><rect x="76" y="22" width="22" height="20" fill="#ffd23f"/><rect x="46" y="34" width="20" height="36" fill="#5a1022"/></g>
<g transform="translate(-12 0)">${lights}</g>
<g transform="translate(310 430)"><circle r="24" fill="#fff"/><circle cy="-34" r="16" fill="#fff"/><circle cx="-5" cy="-37" r="2" fill="#222"/><circle cx="5" cy="-37" r="2" fill="#222"/><path d="M0 -33 l10 3 l-10 2z" fill="#ff8a00"/><rect x="-16" y="-24" width="32" height="6" rx="3" fill="#ff4f8b"/></g>
<path d="M0 450 Q140 430 260 446 T400 440 V500 H0Z" fill="#ffffff"/>`;
}

function spring(v: number, i: string) {
  const s = SKIES.spring[v];
  const flowers = ([[40, 470, "#e8475c"], [62, 478, "#ffcf4a"], [88, 468, "#f27aa0"], [300, 474, "#e8475c"], [326, 466, "#ffcf4a"], [352, 478, "#f27aa0"], [376, 470, "#e8475c"]] as const)
    .map(([x, y, c]) => `<g transform="translate(${x} ${y})"><path d="M0 0 V-22" stroke="#4f8a45" stroke-width="2.5"/><ellipse cx="0" cy="-26" rx="6" ry="9" fill="${c}"/></g>`).join("");
  return `<defs>${grad(i + "k", s)}<radialGradient id="${i}g"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
<rect width="400" height="500" fill="url(#${i}k)"/><circle cx="292" cy="150" r="110" fill="url(#${i}g)"/><circle cx="292" cy="150" r="38" fill="#fffaf0"/>
<path d="M0 330 Q90 280 190 318 T400 300 V500 H0Z" fill="#c4dcb0"/><path d="M0 370 Q120 330 230 362 T400 350 V500 H0Z" fill="#9cc48a"/>
<g transform="translate(262 352)"><rect x="0" y="0" width="70" height="46" fill="#fffaf2"/><path d="M-8 2 L35 -30 L78 2Z" fill="#c9667a"/><rect x="12" y="14" width="14" height="14" fill="#ffd98a"/><rect x="42" y="18" width="14" height="28" fill="#a4545f"/></g>
<path d="M0 410 Q140 380 260 404 T400 396 V500 H0Z" fill="#74ad62"/>
<path d="M132 430 C138 380 132 330 150 280 M146 320 C120 300 104 288 92 262 M150 296 C176 276 196 262 214 236 M150 280 C150 256 156 236 164 214" stroke="#5a3a2e" stroke-width="9" fill="none" stroke-linecap="round"/>
${blobs(150, 232, 96, 70, 150, ["#f7a8c0", "#f9c3d3", "#f28fb0", "#ffe1ea", "#ee7fa3"], 10, 22, 7)}${flowers}`;
}

function summer(v: number, i: string) {
  const s = SKIES.summer[v];
  const shimmer = ([[346, 140, 0.8], [360, 110, 0.6], [376, 86, 0.5], [394, 60, 0.4], [414, 40, 0.3], [436, 24, 0.25]] as const)
    .map(([y, w, o]) => `<rect x="${(210 - w / 2).toFixed(0)}" y="${y}" width="${w}" height="3" rx="1.5" fill="#ffe6a6" opacity="${o}"/>`).join("");
  return `<defs>${grad(i + "k", s)}${grad(i + "w", ["#ff9a6a", "#7a3a6a", "#1f1d45"])}<radialGradient id="${i}g"><stop offset="0" stop-color="#ffe8b0" stop-opacity=".9"/><stop offset="1" stop-color="#ffb070" stop-opacity="0"/></radialGradient><clipPath id="${i}c"><rect width="400" height="336"/></clipPath></defs>
<rect width="400" height="500" fill="url(#${i}k)"/><circle cx="210" cy="330" r="190" fill="url(#${i}g)"/><circle cx="210" cy="336" r="72" fill="#ffe6a6" clip-path="url(#${i}c)"/>
<rect y="336" width="400" height="164" fill="url(#${i}w)"/>${shimmer}
<path d="M300 104 L326 136 L300 172 L274 136Z" fill="#e94e3c"/><path d="M300 104 L300 172 M274 136 L326 136" stroke="#ffd9a0" stroke-width="1.5"/><path d="M300 172 C292 200 312 214 298 240 C288 258 304 270 296 290" stroke="#fff1d6" stroke-width="1.5" fill="none" opacity=".8"/>
<g fill="#1f1530"><path d="M62 500 C70 430 82 360 104 300 L112 302 C92 362 82 430 78 500Z"/>
<path d="M108 300 C70 270 40 280 12 300 C46 282 76 286 106 306Z"/><path d="M108 300 C90 258 60 246 30 246 C66 256 88 274 104 306Z"/><path d="M108 300 C120 256 150 240 182 244 C150 254 126 274 112 306Z"/><path d="M108 300 C146 278 180 286 206 312 C176 294 144 292 112 306Z"/><path d="M108 302 C104 262 112 232 128 212 C118 240 116 270 114 304Z"/></g>
<path d="M0 470 Q120 452 240 466 T400 458 V500 H0Z" fill="#1f1530" opacity=".85"/>`;
}

function autumn(v: number, i: string) {
  const s = SKIES.autumn[v];
  let lights = "";
  for (let x = 40; x < 290; x += 18) {
    const y = (300 + 0.004 * (x - 160) ** 2 - 40).toFixed(0);
    lights += `<circle cx="${x}" cy="${y}" r="3.2" fill="#ffd56b"/><circle cx="${x}" cy="${y}" r="9" fill="#ffb84a" opacity=".25"/>`;
  }
  const diyas = [60, 130, 200, 270, 340].map((x) => `<g transform="translate(${x} 456)"><circle cx="0" cy="-12" r="22" fill="url(#${i}d)"/><path d="M-13 0 Q0 14 13 0Z" fill="#b5562a"/><path d="M0 -2 Q-5 -10 0 -20 Q5 -10 0 -2Z" fill="#ffd36b"/></g>`).join("");
  return `<defs>${grad(i + "k", s)}<radialGradient id="${i}d"><stop offset="0" stop-color="#ffd36b" stop-opacity=".7"/><stop offset="1" stop-color="#ffb84a" stop-opacity="0"/></radialGradient><radialGradient id="${i}g"><stop offset="0" stop-color="#ffc96b" stop-opacity=".55"/><stop offset="1" stop-color="#ffc96b" stop-opacity="0"/></radialGradient></defs>
<rect width="400" height="500" fill="url(#${i}k)"/><mask id="${i}m"><rect width="400" height="500" fill="#fff"/><circle cx="313" cy="100" r="28" fill="#000"/></mask><circle cx="300" cy="110" r="30" fill="#ffe9c2" mask="url(#${i}m)"/>
<path d="M0 360 Q100 320 200 350 T400 330 V500 H0Z" fill="#4a2018"/><circle cx="120" cy="330" r="120" fill="url(#${i}g)"/>
<g transform="translate(66 300)"><rect width="110" height="76" fill="#3a1a14"/><path d="M-12 2 L55 -44 L122 2Z" fill="#2a120e"/><rect x="14" y="20" width="22" height="22" fill="#ffc96b"/><rect x="72" y="20" width="22" height="22" fill="#ffc96b"/><rect x="44" y="40" width="20" height="36" fill="#ffb84a"/></g>
${lights}
<path d="M318 430 C314 380 318 330 306 290 M310 340 C334 320 350 302 362 280 M312 320 C290 302 278 288 270 266" stroke="#2a120c" stroke-width="10" fill="none" stroke-linecap="round"/>
${blobs(316, 262, 82, 70, 130, ["#e8732c", "#c9442a", "#f2a541", "#8e2c1c", "#d9902f"], 10, 20, 11)}
<path d="M0 420 Q140 400 260 418 T400 410 V500 H0Z" fill="#2a120c"/>${diyas}`;
}

function newyear(v: number, i: string) {
  const s = SKIES.newyear[v];
  const r = prng(27 + v);
  let stars = "";
  for (let k = 0; k < 60; k++) stars += `<circle cx="${uni(r, 0, 400).toFixed(0)}" cy="${uni(r, 0, 300).toFixed(0)}" r="${uni(r, 0.6, 1.8).toFixed(1)}" fill="#fff" opacity="${uni(r, 0.4, 0.95).toFixed(2)}"/>`;
  const burst = (cx: number, cy: number, rad: number, col: string, n: number) => {
    let o = "";
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2, x1 = cx + Math.cos(a) * rad * 0.25, y1 = cy + Math.sin(a) * rad * 0.25, x2 = cx + Math.cos(a) * rad, y2 = cy + Math.sin(a) * rad;
      o += `<line x1="${x1.toFixed(0)}" y1="${y1.toFixed(0)}" x2="${x2.toFixed(0)}" y2="${y2.toFixed(0)}" stroke="${col}" stroke-width="2.4" stroke-linecap="round"/><circle cx="${x2.toFixed(0)}" cy="${y2.toFixed(0)}" r="2.6" fill="${col}"/>`;
    }
    return `<g opacity=".95">${o}</g>`;
  };
  let city = "";
  const rr = prng(5);
  for (let x = -10; x < 410; ) {
    const w = uni(rr, 26, 54), h = uni(rr, 60, 170);
    city += `<rect x="${x.toFixed(0)}" y="${(430 - h).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="#0b0928"/>`;
    for (let wy = 430 - h + 10; wy < 420; wy += 14) for (let wx = x + 6; wx < x + w - 8; wx += 11) if (rr() > 0.55) city += `<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="5" height="7" fill="#ffd76a" opacity="${uni(rr, 0.5, 1).toFixed(2)}"/>`;
    x += w + 2;
  }
  return `<defs>${grad(i + "k", s)}<radialGradient id="${i}g"><stop offset="0" stop-color="#ffd76a" stop-opacity=".45"/><stop offset="1" stop-color="#ffd76a" stop-opacity="0"/></radialGradient></defs>
<rect width="400" height="500" fill="url(#${i}k)"/>${stars}
${burst(110, 150, 62, "#ffc93c", 18)}${burst(290, 110, 50, "#ff5fa2", 16)}${burst(250, 230, 38, "#7fe3ff", 14)}
<circle cx="200" cy="320" r="150" fill="url(#${i}g)"/>
<text x="200" y="345" text-anchor="middle" font-family="var(--font-display), serif" font-weight="800" font-size="110" fill="#ffd76a" opacity=".95">2027</text>
${city}<rect y="428" width="400" height="72" fill="#07061c"/>
<path d="M0 470 Q140 452 260 466 T400 458 V500 H0Z" fill="#ffd76a" opacity=".12"/>`;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Full SVG markup for a season scene, with an optional script title and small caps subtitle. */
export function sceneSvg(season: SeasonId, uid: string, v = 0, title?: string, sub?: string): string {
  const body = { winter, spring, summer, autumn, newyear }[season](v, uid);
  const ink = INK[season];
  let t = "";
  if (title?.includes("Holi")) {
    const r = prng(3), cols = ["#ff2d7a", "#ffcc00", "#18c37e", "#2f7bff", "#ff7a1a", "#a63cff"];
    for (let k = 0; k < 26; k++) t += `<circle cx="${uni(r, 20, 380).toFixed(0)}" cy="${uni(r, 130, 300).toFixed(0)}" r="${uni(r, 10, 34).toFixed(0)}" fill="${pick(r, cols)}" opacity="${uni(r, 0.35, 0.7).toFixed(2)}"/>`;
  }
  if (title) t += `<text x="200" y="78" text-anchor="middle" font-family="var(--font-script), cursive" font-size="${title.length > 18 ? 34 : 50}" fill="${ink}">${esc(title)}</text>`;
  if (sub) t += `<text x="200" y="114" text-anchor="middle" font-family="var(--font-sans), sans-serif" font-weight="700" font-size="11" letter-spacing="3" fill="${ink}" opacity=".85">${esc(sub)}</text>`;
  return `<svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%;display:block" aria-hidden="true">${body}${t}</svg>`;
}
