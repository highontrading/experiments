// SOUND FX minimal reel: solid black, white details, quick smooth easing. renderAt(t) on a 1080x1920 canvas.
// Data from build/timeline.json + build/meters.json, injected by render.js via window.init(TL, M).
"use strict";
const cv = document.getElementById("c");
const g = cv.getContext("2d");
const W = 1080, H = 1920, CX = 540, CY = 880;
const WHITE = "#ffffff", GREY = "#9a9a9a", DIM = "#3a3a3a";
const FONT = "InterV, sans-serif";
const LW = 3.5;          // main line weight
const F = 0.28;          // fade time
let TL = null, M = null;

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, u) => a + (b - a) * u;
const sine = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(u));
const eOut = (u) => 1 - Math.pow(1 - clamp(u), 3);
const eIn = (u) => Math.pow(clamp(u), 2.2);
const hash = (i, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };

function txt(s, x, y, size, color, weight = 400, align = "center", spacing = 0) {
  g.font = `${weight} ${size}px ${FONT}`; g.fillStyle = color; g.textAlign = align; g.textBaseline = "middle";
  g.letterSpacing = `${spacing}px`; g.fillText(s, x, y); g.letterSpacing = "0px";
}
function dot(x, y, r, a = 1, glow = 0) {
  if (a <= 0.002 || r <= 0.05) return;
  g.save(); g.globalAlpha *= a; g.fillStyle = WHITE;
  if (glow) { g.shadowColor = "rgba(255,255,255,0.95)"; g.shadowBlur = glow; }
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.restore();
}
function line(x0, y0, x1, y1, w = LW, a = 1) {
  if (a <= 0.002) return;
  g.save(); g.globalAlpha *= a; g.strokeStyle = WHITE; g.lineWidth = w; g.lineCap = "round";
  g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.restore();
}
function ring(x, y, r, w = LW, a = 1) {
  if (a <= 0.002) return;
  g.save(); g.globalAlpha *= a; g.strokeStyle = WHITE; g.lineWidth = w;
  g.beginPath(); g.arc(x, y, Math.max(0.01, r), 0, Math.PI * 2); g.stroke(); g.restore();
}

const frame = (t) => clamp(Math.round(t * TL.fps), 0, M.level.length - 1);
const packAt = (t) => TL.packs.find((p) => t >= p.t0 && t < p.t1) || null;
const packAlpha = (p, t) => sine((t - p.t0) / F) * sine((p.t1 - 0.06 - t) / F);

function prepare() {
  for (const e of TL.events) e.show = Math.min(e.start, e.hit) - 0.32;
  for (const e of TL.events) {
    const p = TL.packs.find((q) => q.key === e.pack);
    const next = TL.events.filter((x) => x.pack === e.pack && x.hit > e.hit).sort((a, b) => a.hit - b.hit)[0];
    e.end = next ? next.show + F : (p ? p.t1 - 0.06 : TL.dur);
    if (e.viz === "pop" && p) e.end = p.t1 - 0.06;   // stickers stay till the pack ends
    e.next = next || null;
  }
  for (const e of TL.events) {   // names hand over without overlapping: out first, then in
    const prev = TL.events.find((x) => x.next === e);
    e.n0 = prev ? prev.end - 0.14 : e.show; e.n1 = e.n0 + (prev ? 0.14 : F);
    e.n2 = e.next ? e.next.show : e.end - F; e.n3 = e.n2 + (e.next ? 0.13 : F);
  }
}
const life = (e, t) => sine((t - e.show) / F) * sine((e.end - t) / F);

// ---------------------------------------------------------------- pack backdrops (quiet, always there)
const GRID = [];
for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) GRID.push([i * 105, j * 105]);
const STARF = Array.from({ length: 36 }, (_, i) => [(hash(i, 11) - 0.5) * 860, (hash(i, 12) - 0.5) * 860]);
const BACK = {
  whoosh: () => { for (const y of [-150, 0, 150]) line(CX - 400, CY + y, CX + 400, CY + y, 1.2, 0.16); },
  impact: (t) => {
    const rings = TL.events.filter((e) => e.pack === "impact" && t >= e.hit && t - e.hit < 1.4);
    for (const [x, y] of GRID) {
      const d = Math.hypot(x, y);
      let boost = 0;
      for (const e of rings) {
        const u = t - e.hit, r = 6 + eOut(u / 0.9) * e.r;
        boost = Math.max(boost, Math.exp(-Math.pow((d - r) / 34, 2)) * (1 - clamp(u / 1.1)));
      }
      dot(CX + x, CY + y, 3 + 4 * boost, 0.28 + 0.72 * boost, 12 * boost);
    }
  },
  riser: () => line(CX - 380, CY + 300, CX + 380, CY + 300, 1.5, 0.3),
  glitch: () => { g.save(); g.globalAlpha *= 0.06; g.fillStyle = WHITE; for (let y = CY - 420; y < CY + 420; y += 14) g.fillRect(CX - 430, y, 860, 2); g.restore(); },
  magic: (t) => STARF.forEach(([x, y], i) => dot(CX + x, CY + y, 1.6, 0.18 + 0.12 * Math.sin(t * 2 + i))),
  meme: () => line(CX - 160, CY + 172, CX + 160, CY + 172, 2, 0.35),
};

// ---------------------------------------------------------------- one element per sound
const V = {};

V.hairline = (e, u) => {
  const d = e.dir || 1, y = CY + (e.y || 0);
  const pos = (v) => lerp(-400, 400, sine((v + 0.3) / 0.6)) * d;
  const head = pos(u), tail = pos(u - 0.2);
  if (Math.abs(head - tail) > 0.5) {
    const gr = g.createLinearGradient(CX + tail, 0, CX + head, 0);
    gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(1, "rgba(255,255,255,1)");
    g.save(); g.strokeStyle = gr; g.lineWidth = LW + 1; g.lineCap = "round";
    g.beginPath(); g.moveTo(CX + tail, y); g.lineTo(CX + head, y); g.stroke(); g.restore();
  }
  dot(CX + head, y, 6, 1, 18);
  for (let i = 0; i < 9; i++) {   // trailing particles
    const v = u - 0.04 - i * 0.035, x = pos(v), age = u - v;
    dot(CX + x, y + (hash(i, e.hit) - 0.5) * 50 * age * 3, 2.6 * (1 - age * 1.6), clamp(1 - age * 2.2));
  }
};

V.ring = (e, u) => {
  const dur = 0.9 + (e.rings || 1) * 0.15;
  dot(CX, CY, 8 + (u > 0 ? 8 * Math.exp(-u / 0.12) : 0), 1, u > 0 ? 30 * Math.exp(-u / 0.3) : 6);
  if (u < 0) return;
  for (let i = 0; i < (e.rings || 1); i++) {
    const v = u - i * 0.09; if (v < 0) continue;
    ring(CX, CY, 8 + eOut(v / dur) * e.r * (1 - i * 0.22), LW - i * 0.8, Math.pow(1 - clamp(v / dur), 1.4));
  }
};

V.climb = (e, u, t) => {
  const n = e.bars || 5, k = clamp((t - e.start) / (e.hit - e.start)), gap = 80;
  for (let i = 0; i < n; i++) {
    const x = CX + (i - (n - 1) / 2) * gap;
    const h = (0.35 + 0.65 * Math.sin(((i + 0.5) / n) * Math.PI)) * 520 * eIn(k);
    const fall = u > 0 ? sine((u - i * 0.02) / 0.45) : 0;
    const top = CY + 300 - h * (1 - fall);
    line(x, CY + 300, x, top, LW, 1);
    dot(x, top, u > 0 ? 6 : 4.5, 1, u > 0 ? 16 * (1 - fall) : 6);
  }
};

V.jitter = (e, u, t) => {
  const on = u >= 0 && u < 0.4, step = Math.floor(t / 0.05);
  for (const [r, yy] of [[0, -90], [1, 0], [2, 90]]) {
    [[-300, -100], [-100, 100], [100, 300]].forEach(([a, b], i) => {
      const s = i + r * 3;
      const dx = on ? (hash(s, step) - 0.5) * 46 : 0, dy = on ? (hash(s + 9, step) - 0.5) * 18 : 0;
      if (on && hash(s + 4, step) > 0.78) return;
      line(CX + a + dx, CY + yy + dy, CX + b + dx, CY + yy + dy, LW, r === 1 ? 1 : 0.55);
    });
  }
};

V.blips = (e, u, t) => {
  const n = 8, on = e.onsets;
  for (let i = 0; i < n; i++) {
    const x = CX + (i - 3.5) * 92;
    const hit = on[i] ?? (e.start + i * 0.06);
    const k = t >= hit ? Math.exp(-(t - hit) / 0.18) : 0;
    ring(x, CY, 18, 2.5, 0.6);
    dot(x, CY, 6 + 10 * k, 0.35 + 0.65 * k, 20 * k);
  }
};

V.collapse = (e, u) => {
  const k = u < 0 ? 0 : eIn(u / 0.32);
  for (const [yy, a] of [[-90, 0.55], [0, 1], [90, 0.55]]) {
    const w = 300 * (1 - k), y = CY + yy * (1 - k);
    if (w > 0.5) line(CX - w, y, CX + w, y, LW, a);
  }
  const f = u < 0.3 ? 1 : 1 - sine((u - 0.3) / 0.35);
  dot(CX, CY, 7 * f, f, 18);
};

V.fill = (e, u) => {
  const press = u >= 0 ? Math.exp(-u / 0.1) : 0, r = 90 * (1 - 0.06 * press);
  ring(CX, CY, r, LW, 1);
  ring(CX, CY, r + 30 + eOut(Math.max(0, u) / 0.5) * 60, 2, u > 0 ? 0.6 * (1 - clamp(u / 0.5)) : 0);
  const a = u < 0 ? 0 : (u < 0.05 ? 1 : Math.exp(-(u - 0.05) / 0.3));
  if (a > 0.003) { g.save(); g.globalAlpha *= a; g.fillStyle = WHITE; g.beginPath(); g.arc(CX, CY, r, 0, 7); g.fill(); g.restore(); }
};

V.toggle = (e, u) => {
  const k = sine((u + 0.02) / 0.24);
  g.save(); g.strokeStyle = WHITE; g.lineWidth = LW; g.beginPath(); g.roundRect(CX - 150, CY - 75, 300, 150, 75); g.stroke();
  g.globalAlpha *= 0.2 * k; g.fillStyle = WHITE; g.fill(); g.restore();
  dot(CX + lerp(-75, 75, k), CY, 56, lerp(0.5, 1, k), 24 * k);
};

const POPS = [[-260, 0, 70], [0, 0, 70], [260, 0, 70]];
V.pop = (e, u, t) => {
  // all three outlines show from the first pop's arrival; each fills on its own hit
  const [x, y, r] = POPS[e.k];
  const s = u < 0 ? 0 : (u < 0.12 ? 1 + 0.25 * Math.sin(Math.PI * u / 0.12) : 1);
  const first = TL.events.find((q) => q.viz === "pop" && q.k === 0 && q.pack === e.pack);
  ring(CX + x, CY + y, r, 2.5, 0.6 * sine((t - first.show) / F));
  if (u >= 0) { g.save(); g.translate(CX + x, CY + y); g.scale(s, s); dot(0, 0, r - 8, 1, 14 * Math.exp(-u / 0.2)); g.restore(); }
};

function typedCount(e, t) {
  const on = e.onsets, n = e.text.length;
  return Math.min(n, Math.round(on.filter((o) => o <= t).length * n / Math.max(1, on.length)));
}
V.letters = (e, u, t) => {
  const send = TL.events.find((x) => x.viz === "send" && x.pack === e.pack);
  const s = e.text.slice(0, typedCount(e, t));
  g.font = `400 104px ${FONT}`;
  const full = g.measureText(e.text).width, x0 = CX - full / 2;
  const go = send && t > send.hit ? sine((t - send.hit) / 0.5) : 0;
  line(x0 - 30, CY + 90, x0 + full + 30, CY + 90, 2, 0.35 * (1 - go));
  g.save(); g.globalAlpha *= 1 - go;
  txt(s, x0, CY - 90 * go, 104, WHITE, 400, "left");
  g.font = `400 104px ${FONT}`;
  const w = g.measureText(s).width;
  const blink = 0.35 + 0.65 * (0.5 + 0.5 * Math.cos(t * Math.PI * 2 * 1.2));
  if (!go) line(x0 + w + 12, CY - 52, x0 + w + 12, CY + 52, LW, blink);
  g.restore();
};
V.send = (e, u) => {
  if (u < 0) return;
  const k = sine(u / 0.4);
  for (let i = 0; i < 3; i++) line(CX - 90 * k, CY + 140 + i * 22, CX + 90 * k, CY + 140 + i * 22, 2, (1 - sine((u - 0.4) / 0.4)) * (1 - i * 0.3));
};

V.disc = (e, u) => {
  ring(CX, CY, 120, LW, 1);
  ring(CX, CY, 92, 1.5, 0.5);
  if (u < 0) return;
  const a = -Math.PI / 2 + eOut(u / 0.7) * Math.PI * 2, f = 1 - clamp(u / 0.8);
  g.save(); g.globalAlpha *= f; g.strokeStyle = WHITE; g.lineWidth = 8; g.lineCap = "round";
  g.shadowColor = "#fff"; g.shadowBlur = 22; g.beginPath(); g.arc(CX, CY, 120, a - 0.6, a); g.stroke(); g.restore();
  for (const [dt, s, ox, oy] of [[0, 1, 64, -64], [0.055, 0.7, -50, 40]]) {
    const v = u - dt; if (v < 0) continue;
    const k = Math.sin(Math.PI * clamp(v / 0.4)) * s;
    g.save(); g.translate(CX + ox, CY + oy); g.globalAlpha *= k; g.fillStyle = WHITE; g.shadowColor = "#fff"; g.shadowBlur = 14;
    g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 6 : 34, an = (i / 8) * Math.PI * 2; i ? g.lineTo(Math.cos(an) * r, Math.sin(an) * r) : g.moveTo(Math.cos(an) * r, Math.sin(an) * r); }
    g.closePath(); g.fill(); g.restore();
  }
};
V.stairs = (e, u, t) => {
  const on = e.onsets.slice(0, 7), n = Math.max(6, on.length);
  const P = (i) => [CX - 300 + i * (600 / (n - 1)), CY + 220 - i * (440 / (n - 1))];
  for (let i = 0; i < n; i++) {
    const [x, y] = P(i);
    const hit = on[i] ?? (e.start + i * 0.055);
    const lit = t >= hit ? 1 : 0, k = lit ? Math.exp(-(t - hit) / 0.25) : 0;
    if (i) { const [px, py] = P(i - 1); line(px, py, x, y, 2, 0.25 + 0.6 * lit); }
    dot(x, y, 7 + 8 * k, 0.3 + 0.7 * lit, 22 * k);
  }
};

const STARS = Array.from({ length: 14 }, (_, i) => [Math.cos(i * 2.4 + 0.6) * (80 + hash(i, 1) * 300), Math.sin(i * 2.4 + 0.6) * (80 + hash(i, 2) * 300)]);
V.twinkle = (e, u) => {
  STARS.forEach(([x, y], i) => {
    const v = u - i * 0.035, k = v < 0 ? 0 : Math.sin(Math.PI * clamp(v / 0.6));
    dot(CX + x, CY + y, 2.5 + 6 * k, 0.3 + 0.7 * k, 20 * k);
  });
};
V.sparkle = (e, u, t) => {
  for (let i = 0; i < 40; i++) {
    const v = t - (e.start + hash(i, 21) * 0.8);
    const k = v < 0 ? 0 : Math.sin(Math.PI * clamp(v / 0.35));
    if (k <= 0) continue;
    const x = CX + (hash(i, 22) - 0.5) * 820, y = CY + (hash(i, 23) - 0.5) * 820;
    dot(x, y, 2 + 5 * k, k, 18 * k);
    line(x - 16 * k, y, x + 16 * k, y, 1.5, k * 0.8); line(x, y - 16 * k, x, y + 16 * k, 1.5, k * 0.8);
  }
};
V.ping = (e, u) => {
  const k = u < 0 ? 0 : Math.exp(-u / 0.6);
  dot(CX, CY, 6 + 6 * k, 1, 14 + 44 * k);
  for (let i = 0; i < 2; i++) { const v = u - i * 0.15; if (v > 0) ring(CX, CY, 12 + eOut(v / 1.0) * (190 - i * 60), 2, 0.85 * (1 - clamp(v / 1.0))); }
};

V.bounce = (e, u) => {
  let h = 0, sq = 0;
  if (u >= 0) {
    const k = u / 0.45;
    if (k < 1) h = 4 * k * (1 - k) * 300;
    else if (k < 1.35) { const j = (k - 1) / 0.35; h = 4 * j * (1 - j) * 60; }
    sq = Math.exp(-Math.abs(u - 0.45) / 0.035) * 0.28 + Math.exp(-u / 0.035) * 0.22;
  }
  g.save(); g.globalAlpha *= 0.25; g.fillStyle = WHITE; g.beginPath(); g.ellipse(CX, CY + 172, 34 * (1 - h / 500), 6, 0, 0, 7); g.fill(); g.restore();
  g.save(); g.translate(CX, CY + 140 - h); g.scale(1 + sq, 1 - sq); dot(0, 0, 28, 1, 10); g.restore();
};
V.bonk = (e, u) => {
  const sq = u >= 0 ? Math.exp(-u / 0.08) * 0.35 : 0;
  g.save(); g.translate(CX, CY + 140); g.scale(1 + sq, 1 - sq); dot(0, 0, 28, 1); g.restore();
  if (u < 0) return;
  const k = eOut(u / 0.3), f = 1 - clamp(u / 0.5);
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI + (i / 6) * Math.PI, r0 = 50 + 30 * k, r1 = r0 + 40 * k;
    line(CX + Math.cos(a) * r0, CY + 140 + Math.sin(a) * r0, CX + Math.cos(a) * r1, CY + 140 + Math.sin(a) * r1, LW, f);
  }
};
V.bloop = (e, u) => {
  const k = u < 0 ? 1 : 1 - eIn(u / 0.12);
  dot(CX, CY + 140, 28 * k, 1);
  for (let i = 0; i < 2; i++) { const v = u - i * 0.1; if (v > 0) ring(CX, CY + 140, 28 + eOut(v / 0.55) * (110 - i * 30), 2.5, 1 - clamp(v / 0.55)); }
};

V.shutter = (e, u) => {
  const close = u < 0 ? 0 : (u < 0.07 ? sine(u / 0.07) : 1 - sine((u - 0.07) / 0.3));
  ring(CX, CY, 210, LW, 1);
  const r = lerp(150, 14, close);
  g.save(); g.strokeStyle = WHITE; g.lineWidth = 2.5; g.globalAlpha *= 0.9;
  g.beginPath();
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + close * 0.8; i ? g.lineTo(CX + Math.cos(a) * r, CY + Math.sin(a) * r) : g.moveTo(CX + Math.cos(a) * r, CY + Math.sin(a) * r); }
  g.closePath(); g.stroke();
  for (let i = 0; i < 6; i++) {   // blade edges
    const a = (i / 6) * Math.PI * 2 + close * 0.8, b = a + Math.PI / 3;
    g.beginPath(); g.moveTo(CX + Math.cos(a) * r, CY + Math.sin(a) * r); g.lineTo(CX + Math.cos(b + 0.5) * 210, CY + Math.sin(b + 0.5) * 210); g.stroke();
  }
  g.restore();
  if (u > 0.05 && u < 0.3) { const f = 1 - sine((u - 0.05) / 0.25); g.save(); g.globalAlpha *= f * 0.5; g.fillStyle = WHITE; g.beginPath(); g.arc(CX, CY, 210, 0, 7); g.fill(); g.restore(); }
};
V.page = (e, u) => {
  g.save(); g.strokeStyle = WHITE; g.lineWidth = 2;
  g.globalAlpha *= 0.45; g.strokeRect(CX - 260, CY - 180, 260, 360); g.strokeRect(CX, CY - 180, 260, 360);
  for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(CX - 225, CY - 120 + i * 48); g.lineTo(CX - 40, CY - 120 + i * 48); g.stroke(); }
  g.restore();
  const k = sine((u + 0.18) / 0.4), a = Math.PI * k, w = 260 * Math.cos(a), sk = 18 * Math.sin(a);
  g.save(); g.strokeStyle = WHITE; g.lineWidth = LW;
  g.beginPath(); g.moveTo(CX, CY - 180); g.lineTo(CX + w, CY - 180 - sk); g.lineTo(CX + w, CY + 180 + sk * 0.4); g.lineTo(CX, CY + 180); g.closePath();
  g.fillStyle = "#000"; g.fill(); g.stroke(); g.restore();
};
V.rain = (e, u, t) => {
  const a = sine(u / 0.3);
  for (let i = 0; i < 70; i++) {
    const x = CX - 430 + hash(i, 1) * 860, len = 50 + hash(i, 2) * 60, sp = 900 + hash(i, 3) * 500;
    const y = CY - 470 + ((t * sp + hash(i, 4) * 940) % 940);
    line(x, y, x, y + len, 2, 0.5 * a);
  }
};

// ---------------------------------------------------------------- outro
V.drop = (e, u) => {
  if (u < 0) { const k = eIn((u + 0.4) / 0.4); dot(CX, lerp(CY - 600, CY - 60, k), 8, clamp((u + 0.4) / 0.15), 12); return; }
  for (let i = 0; i < 3; i++) { const v = u - i * 0.14; if (v > 0) ring(CX, CY - 60, eOut(v / 1.1) * (260 - i * 60), 2.5, (1 - clamp(v / 1.1)) * (1 - i * 0.25)); }
  g.save(); g.globalAlpha *= sine((u - 0.15) / 0.6); txt("SOUND FX", CX + 11, CY - 60, 104, WHITE, 500, "center", 22); g.restore();
};
V.stats = (e, u) => {
  if (u < 0) return;
  g.save(); g.globalAlpha *= sine(u / 0.5); txt(`${TL.total_sounds} sounds  ·  10 packs`, CX, CY + 60, 46, GREY, 400); g.restore();
};
V.cta = (e, u) => {
  if (u < 0) return;
  g.save(); g.globalAlpha *= sine(u / 0.5); txt(e.text, CX, CY + 260, 52, WHITE, 400); g.restore();
  const k = sine((u - 0.1) / 0.6);
  line(CX - 130 * k, CY + 306, CX + 130 * k, CY + 306, 2.5, k);
};

// ---------------------------------------------------------------- chrome
function chrome(t) {
  const p = packAt(t);
  if (p) {
    const a = packAlpha(p, t);
    g.save(); g.globalAlpha = a;
    g.font = `500 42px ${FONT}`;
    const n = p.number + "   ", w1 = g.measureText(n).width, w2 = g.measureText(p.title).width, x0 = CX - (w1 + w2) / 2;
    txt(n, x0, 340, 42, GREY, 500, "left");
    txt(p.title, x0 + w1, 340, 42, WHITE, 500, "left");
    const s = M.scope[frame(t)], lv = M.level[frame(t)];
    g.globalAlpha = a * (0.35 + 0.55 * lv); g.strokeStyle = WHITE; g.lineWidth = 2.5; g.beginPath();
    s.forEach((v, i) => { const x = CX - 360 + (i / (s.length - 1)) * 720, y = 1320 + (v / 100) * 34; i ? g.lineTo(x, y) : g.moveTo(x, y); });
    g.stroke();
    g.globalAlpha = a;
    for (let i = 0; i < 10; i++) { g.fillStyle = i === p.i ? WHITE : DIM; g.beginPath(); g.arc(CX - 135 + i * 30, 1580, i === p.i ? 6 : 4.5, 0, 7); g.fill(); }
    g.restore();
    const B = BACK[p.key]; if (B) { g.save(); g.globalAlpha = a; B(t); g.restore(); }
  }
  for (const e of TL.events) {
    if (e.pack === "outro") continue;
    const ain = sine((t - e.n0) / (e.n1 - e.n0)), aout = 1 - sine((t - e.n2) / (e.n3 - e.n2));
    const a = ain * aout; if (a <= 0.002) continue;
    const rise = (1 - ain) * 14 - (1 - aout) * 14;
    g.save(); g.globalAlpha = a;
    txt(e.label, CX, 1440 + rise, 58, WHITE, 400);
    txt(`${e.secs.toFixed(1)} s`, CX, 1508 + rise, 32, GREY, 400);
    g.restore();
  }
}

function renderAt(t) {
  if (!TL) return;
  g.globalAlpha = 1; g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
  const t0 = TL.packs[0].t0;
  if (t < t0 + 0.1) {   // hook: visible from the first frame
    const a = 1 - sine((t - (t0 - 0.4)) / 0.35);
    g.save(); g.globalAlpha = a; txt("sound on", CX, CY, 64, WHITE, 400, "center", 3);
    for (let i = 0; i < 3; i++) dot(CX - 30 + i * 30, CY + 100, 5, 0.3 + 0.7 * (0.5 + 0.5 * Math.cos(t * Math.PI * 2.4 - i * 0.9)), 10);
    g.restore();
  }
  chrome(t);
  for (const e of TL.events) {
    const f = V[e.viz]; if (!f) continue;
    const a = e.pack === "outro" ? (t >= e.show ? 1 : 0) : life(e, t);
    if (a <= 0.002) continue;
    g.save(); g.globalAlpha = a; f(e, t - e.hit, t); g.restore();
  }
  const end = sine((TL.dur - t) / 0.6);
  if (end < 1) { g.globalAlpha = 1 - end; g.fillStyle = "#000"; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
}

window.init = (tl, m) => { TL = tl; M = m; prepare(); };
window.renderAt = renderAt;
window.stageReady = document.fonts.load(`400 40px InterV`).then(() => document.fonts.ready);
