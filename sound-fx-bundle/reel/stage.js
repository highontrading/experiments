// SOUND FX showcase reel: the whole picture as renderAt(t) on one 1080x1920 canvas.
// Data comes from build/timeline.json (events, packs) and build/meters.json (spectrum + scope of the real mix),
// injected by render.js through window.init(TL, METERS).
"use strict";
const cv = document.getElementById("c");
const g = cv.getContext("2d");
const W = 1080, H = 1920;
const C = { bg: "#dcdbd6", ink: "#121212", soft: "#5f5e5a", line: "#c6c5bf", scr: "#121212", sink: "#f3f2ee",
  acc: "#ff5a1f", acc2: "#2448e8", dim: "#2a2a28" };
const SCR = { x: 60, y: 450, w: 960, h: 900, r: 44 };
const HEAD = "Archivo, sans-serif", BODY = "InterR, sans-serif";
let TL = null, M = null;

// ---------------------------------------------------------------- utils
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, u) => a + (b - a) * u;
const eOut = (u) => 1 - Math.pow(1 - clamp(u), 3);
const eIn = (u) => Math.pow(clamp(u), 3);
const eIO = (u) => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
const eBack = (u, s = 1.9) => { u = clamp(u) - 1; return 1 + (s + 1) * u * u * u + s * u * u; };
const smooth = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const hash = (i, s = 0) => { let x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
const win = (u, a, b) => u >= a && u <= b;

function rr(x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function text(s, x, y, size, color, font = HEAD, align = "center", base = "middle") {
  g.font = `${font === HEAD ? 800 : 700} ${size}px ${font}`; g.fillStyle = color; g.textAlign = align; g.textBaseline = base;
  g.fillText(s, x, y);
}
function fitText(s, maxW, size, font = HEAD) {
  g.font = `${font === HEAD ? 800 : 700} ${size}px ${font}`;
  const w = g.measureText(s).width; return w > maxW ? size * maxW / w : size;
}

// ---------------------------------------------------------------- data access
const frameOf = (t) => clamp(Math.round(t * TL.fps), 0, M.spec.length - 1);
const level = (t) => { const s = M.spec[frameOf(t)]; let a = 0; for (const v of s) a += v; return a / s.length / 100; };
const evs = (viz) => TL.events.filter((e) => e.viz === viz);
function packAt(t) { return TL.packs.find((p) => t >= p.t0 && t < p.t1) || null; }

// global camera shake from the heavy hits
const SHAKE = { punch: 16, slam: 26, boom: 44, fall: 30, logo: 36, title: 22, enter: 6, glitch: 10, scratch: 8, shutter: 6 };
function shake(t) {
  let x = 0, y = 0;
  for (const e of TL.events) {
    const a = SHAKE[e.viz]; if (!a) continue;
    const u = t - e.hit; if (u < 0 || u > 0.6) continue;
    const k = a * Math.exp(-u / 0.11);
    x += k * Math.sin(u * 93 + e.hit * 7); y += k * Math.cos(u * 77 + e.hit * 3);
  }
  return [x, y];
}

// ---------------------------------------------------------------- screen geometry (intro/finale go full-bleed)
function screenRect(t) {
  const full = { x: 0, y: 0, w: W, h: H, r: 0 };
  const a = eIO((t - 2.6) / 0.35);               // intro: full -> device
  const b = eIO((t - (TL.finale - 0.32)) / 0.32); // finale: device -> full
  const mixR = (A, B, u) => ({ x: lerp(A.x, B.x, u), y: lerp(A.y, B.y, u), w: lerp(A.w, B.w, u), h: lerp(A.h, B.h, u), r: lerp(A.r, B.r, u) });
  if (t < TL.finale - 0.32) return mixR(full, SCR, a);
  return mixR(SCR, full, b);
}

// ---------------------------------------------------------------- chrome (outside the screen)
function chrome(t) {
  g.fillStyle = C.bg; g.fillRect(0, 0, W, H);
  const p = packAt(t);
  if (p) {
    const u = t - p.t0, out = p.t1 - t;
    const k = eOut(u / 0.3), o = clamp(out / 0.18) * clamp((t - 2.95) / 0.1);
    g.save(); g.globalAlpha = o; g.translate((1 - k) * 80, 0);
    text(p.number, 60, 300, 46, C.acc, HEAD, "left", "alphabetic");
    text("/ 10", 128, 300, 46, C.soft, HEAD, "left", "alphabetic");
    const size = fitText(p.title, 960, 92);
    text(p.title, 60, 395, size, C.ink, HEAD, "left", "alphabetic");
    text(`${p.count} sounds in this pack`, 1020, 300, 30, C.soft, BODY, "right", "alphabetic");
    g.restore();
  }
  // spectrum of the real mix
  const s = M.spec[frameOf(t)], n = s.length, bw = 960 / n;
  const show = clamp((t - 2.9) / 0.3) * clamp((TL.finale - 0.1 - t) / 0.2);
  if (show > 0) {
    g.save(); g.globalAlpha = show;
    for (let i = 0; i < n; i++) {
      const h = 6 + (s[i] / 100) * 92;
      g.fillStyle = s[i] > 78 ? C.acc : C.ink;
      rr(60 + i * bw + 3, 1468 - h, bw - 6, h, 5); g.fill();
    }
    g.restore();
  }
  // now-playing label
  const e = current(t);
  if (e && show > 0) {
    const u = t - Math.min(e.start, e.hit - 0.25);
    const k = eBack(u / 0.28, 1.4);
    g.save(); g.globalAlpha = show * clamp(u / 0.12);
    g.translate(60, 1550); g.scale(1, k);
    const lv = level(t);
    g.fillStyle = C.acc; rr(0, -44, 34 + lv * 10, 34 + lv * 10, 8); g.fill();
    const size = fitText(e.label, 760, 70);
    text(e.label, 58, -26, size, C.ink, HEAD, "left");
    g.restore();
    text("WAV 48k / 24-bit", 1020, 1528, 28, C.soft, BODY, "right");
  }
  // pack progress dots
  if (show > 0) {
    g.save(); g.globalAlpha = show;
    const idx = p ? p.i : (t >= TL.finale ? 10 : -1);
    for (let i = 0; i < 10; i++) {
      g.fillStyle = i === idx ? C.acc : (i < idx ? C.ink : C.line);
      rr(60 + i * 46, 1610, i === idx ? 36 : 22, 10, 5); g.fill();
    }
    text("SOUND FX", 1020, 1616, 30, C.ink, HEAD, "right");
    g.restore();
  }
}

function current(t) {
  let best = null;
  for (const e of TL.events) {
    if (e.pack === "intro" || e.pack === "outro") continue;
    const show = Math.min(e.start, e.hit - 0.25);
    if (t >= show && (!best || show >= Math.min(best.start, best.hit - 0.25))) best = e;
  }
  const p = packAt(t);
  if (best && p && best.pack !== p.key) return null;
  return best;
}

// ---------------------------------------------------------------- screen contents
const VIZ = {};

function scope(t, R) {
  const s = M.scope[frameOf(t)], n = s.length;
  const y0 = R.h / 2 - 70, x0 = -R.w / 2 + 40, w = R.w - 80;
  g.save(); g.lineWidth = 3; g.strokeStyle = level(t) > 0.55 ? C.acc : "#5f5e5a"; g.globalAlpha = 0.9;
  g.beginPath();
  for (let i = 0; i < n; i++) { const x = x0 + (i / (n - 1)) * w, y = y0 + (s[i] / 100) * 46; i ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.stroke(); g.restore();
}

VIZ.title = (e, u, t) => {
  // hook frame: "Sound on." from frame 0, a streak flies in, SOUND FX slams on the hit
  if (u < 0.05) {
    g.globalAlpha = clamp(-u / 0.12 + 0.4);
    text("Sound on.", 0, -40, 92, C.sink, HEAD);
    speaker(0, 80, 1, t);
    g.globalAlpha = 1;
  }
  if (u < 0.08) {
    const x = lerp(-900, 120, eIn((u + 0.58) / 0.6));
    streak(x, 0, 1.4, 1);
  }
  if (u >= 0) {
    const k = eBack(u / 0.32, 2.2), f = clamp(1 - u / 0.22);
    g.save(); g.scale(k, k);
    text("SOUND", 0, -150, 230, C.sink, HEAD);
    text("FX", 0, 80, 300, C.acc, HEAD);
    g.restore();
    if (f > 0) { g.globalAlpha = f * 0.8; g.fillStyle = "#fff"; g.fillRect(-W, -H, 2 * W, 2 * H); g.globalAlpha = 1; }
  }
};

function speaker(x, y, s, t) {
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = C.acc;
  g.beginPath(); g.moveTo(-60, -22); g.lineTo(-30, -22); g.lineTo(6, -54); g.lineTo(6, 54); g.lineTo(-30, 22); g.lineTo(-60, 22); g.closePath(); g.fill();
  g.strokeStyle = C.acc; g.lineWidth = 10; g.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    const a = 0.5 + 0.5 * Math.sin(t * 9 - i * 1.3);
    g.globalAlpha = 0.35 + 0.65 * a;
    g.beginPath(); g.arc(10, 0, 30 + i * 24, -0.75, 0.75); g.stroke();
  }
  g.restore();
}

VIZ["intro-word"] = (e, u) => {
  if (u < 0) return;
  const k = eBack(u / 0.25, 2.0);
  const y = e.text.startsWith("212") ? 300 : 390;
  g.save(); g.translate(0, y); g.scale(k, k);
  text(e.text, 0, 0, 72, e.text.startsWith("212") ? C.sink : "#a9a8a2", HEAD);
  g.restore();
};

function streak(x, y, scale, alpha) {
  g.save(); g.translate(x, y); g.scale(scale, scale); g.globalAlpha = alpha;
  const gr = g.createLinearGradient(-620, 0, 40, 0);
  gr.addColorStop(0, "rgba(255,90,31,0)"); gr.addColorStop(1, C.acc);
  g.fillStyle = gr; rr(-620, -16, 660, 32, 16); g.fill();
  g.fillStyle = "#fff"; rr(-10, -16, 50, 32, 16); g.fill();
  for (let i = 0; i < 6; i++) {
    const yy = (i - 2.5) * 36, len = 160 + hash(i, 3) * 260;
    g.globalAlpha = alpha * 0.45; g.fillStyle = C.sink; rr(-len - 60 - hash(i, 9) * 200, yy, len, 4, 2); g.fill();
  }
  g.restore();
}

VIZ.streak = (e, u) => {
  if (!win(u, -0.5, 0.6)) return;
  const x = lerp(-820, 900, smooth((u + 0.5) / 1.05));
  streak(x, Math.sin(u * 3) * 30, 1.2, clamp(1 - Math.abs(u) / 0.6 + 0.4));
};

function card(x, y, rot, fill, ink, alpha = 1) {
  g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = alpha;
  g.fillStyle = fill; rr(-200, -270, 400, 540, 34); g.fill();
  g.fillStyle = ink; rr(-150, -210, 300, 200, 20); g.fill();
  g.globalAlpha = alpha * 0.6; rr(-150, 30, 260, 26, 13); g.fill(); rr(-150, 80, 190, 26, 13); g.fill(); rr(-150, 130, 230, 26, 13); g.fill();
  g.restore();
}
VIZ.card = (e, u) => {
  if (!win(u, -0.5, 0.75)) return;
  card(0, 20, 0.05, C.acc, "#121212", clamp((u + 0.5) / 0.2));
  const k = eIO((u + 0.12) / 0.42);
  const x = lerp(0, 980, k);
  for (let j = 3; j >= 0; j--) card(x - j * 40 * k, 0, -0.04 + k * 0.25, C.sink, "#cfcdc6", j ? 0.12 : 1);
};

VIZ.zoom = (e, u) => {
  if (!win(u, -0.62, 0.48)) return;
  const k = u < 0 ? eIn((u + 0.62) / 0.62) : 1;
  const s = 1 + k * 0.9 + (u > 0 ? eOut(u / 0.3) * 0.2 : 0);
  g.save(); g.scale(s, s);
  for (let i = 4; i >= 1; i--) {
    g.strokeStyle = i === 1 ? C.acc : C.sink; g.globalAlpha = 0.25 + 0.18 * (5 - i); g.lineWidth = 6;
    g.beginPath(); g.arc(0, 0, i * 70, 0, Math.PI * 2); g.stroke();
  }
  g.fillStyle = C.acc; g.globalAlpha = 1; g.beginPath(); g.arc(0, 0, 24, 0, Math.PI * 2); g.fill();
  g.restore();
  g.save(); g.strokeStyle = C.sink; g.lineWidth = 4;
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2, r0 = 260 + k * 160, r1 = r0 + 60 + k * 260;
    g.globalAlpha = 0.5 * k; g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); g.stroke();
  }
  g.restore();
};

function burst(r, spikes, fill, rot = 0) {
  g.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const a = rot + (i / (spikes * 2)) * Math.PI * 2, rad = i % 2 ? r * 0.58 : r;
    i ? g.lineTo(Math.cos(a) * rad, Math.sin(a) * rad) : g.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  g.closePath(); g.fillStyle = fill; g.fill();
}
VIZ.punch = (e, u) => {
  if (!win(u, -0.12, 0.8)) return;
  if (u < 0) { const k = eIn((u + 0.12) / 0.12); g.fillStyle = C.sink; g.beginPath(); g.arc(0, 0, 40 + 40 * k, 0, 7); g.fill(); return; }
  const k = eBack(u / 0.18, 2.4), f = clamp(1 - (u - 0.35) / 0.45);
  g.globalAlpha = f;
  burst(330 * k, 12, C.acc, u * 0.6);
  burst(200 * k, 12, C.sink, -u * 0.8 + 0.2);
  text("POW", 0, 6, 120 * k, C.ink, HEAD);
  g.globalAlpha = 1;
};

VIZ.slam = (e, u) => {
  if (!win(u, -0.25, 0.85)) return;
  const word = e.word || "SLAM";
  let y, sx = 1, sy = 1;
  if (u < 0) { y = lerp(-900, 0, eIn((u + 0.25) / 0.25)); sy = 1.25; sx = 0.85; }
  else { y = 0; const w = Math.exp(-u / 0.12) * Math.cos(u * 40); sy = 1 - 0.28 * w; sx = 1 + 0.2 * w; }
  const f = clamp(1 - (u - 0.6) / 0.25);
  g.save(); g.globalAlpha = f; g.translate(0, y + 120); g.scale(sx, sy);
  text(word, 0, -120, 290, C.sink, HEAD);
  g.restore();
  if (u >= 0) {
    for (let i = 0; i < 14; i++) {
      const d = eOut(u / 0.5), a = Math.PI + (i / 13) * Math.PI;
      g.globalAlpha = f * clamp(1 - u / 0.5); g.fillStyle = i % 3 ? "#8a8984" : C.acc;
      g.beginPath(); g.arc(Math.cos(a) * (180 + 320 * d) * (i % 2 ? 1 : 0.7), 150 + Math.sin(a) * 90 * d - 10, 10 - 6 * d, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
  }
};

VIZ.boom = (e, u) => {
  if (!win(u, -0.3, 0.5)) return;   // ends at the next pack (risers start at 9.0)
  if (u < 0) { const k = eIn((u + 0.3) / 0.3); g.fillStyle = C.acc; g.beginPath(); g.arc(0, 0, 18 + 30 * k, 0, 7); g.fill(); return; }
  for (let i = 0; i < 3; i++) {
    const uu = u - i * 0.07; if (uu < 0) continue;
    const r = eOut(uu / 0.55) * (700 - i * 120);
    g.strokeStyle = i ? C.sink : C.acc; g.lineWidth = 46 * clamp(1 - uu / 0.55) + 2; g.globalAlpha = clamp(1 - uu / 0.6);
    g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke();
  }
  g.globalAlpha = clamp(1 - u / 0.4); text("BOOM", 0, 0, 210 * (1 + u), C.acc, HEAD);
  const f = clamp(1 - u / 0.18); g.globalAlpha = f; g.fillStyle = "#fff"; g.fillRect(-W, -H, 2 * W, 2 * H);
  g.globalAlpha = 1;
};

const BARS = 22;
VIZ.rise = (e, u, t) => {
  if (!win(u, -2.05, 0.02)) return;
  const k = clamp((u + 2.0) / 2.0);
  const bw = 760 / BARS;
  for (let i = 0; i < BARS; i++) {
    const jit = 0.75 + 0.25 * Math.sin(t * 31 + i * 1.7);
    const h = 30 + Math.pow(k, 1.8) * 620 * jit * (0.6 + 0.4 * Math.sin(i / (BARS - 1) * Math.PI));
    g.fillStyle = i % 2 ? C.acc : "#ff8a5c"; g.globalAlpha = 0.35 + 0.65 * k;
    rr(-380 + i * bw + 4, 330 - h, bw - 8, h, 8); g.fill();
  }
  g.globalAlpha = 1;
  for (let i = 0; i < 40; i++) {
    const sp = (hash(i, 1) * 0.6 + 0.4) * (1 + k * 4);
    const y = 400 - ((t * 260 * sp + hash(i, 2) * 900) % 900);
    g.fillStyle = C.sink; g.globalAlpha = 0.25 + 0.5 * k;
    g.fillRect(-440 + hash(i, 4) * 880, y, 3, 18 + 50 * k);
  }
  g.globalAlpha = 1;
  text(`${Math.ceil((1 - k) * 2 + 0.001)}`, 0, -230, 150 + 60 * k, C.sink, HEAD);
};
VIZ.fall = (e, u) => {
  if (!win(u, 0, 1.0)) return;
  const bw = 760 / BARS;
  for (let i = 0; i < BARS; i++) {
    const d = eIn((u - hash(i, 5) * 0.15) / 0.55);
    const h = 650 * (0.6 + 0.4 * Math.sin(i / (BARS - 1) * Math.PI)) * (1 - d);
    g.fillStyle = i % 2 ? C.acc : "#ff8a5c"; g.globalAlpha = 1 - d * 0.6;
    rr(-380 + i * bw + 4, 330 - h + d * 380, bw - 8, Math.max(8, h), 8); g.fill();
  }
  const r = eOut(u / 0.6) * 640; g.strokeStyle = C.sink; g.lineWidth = 30 * clamp(1 - u / 0.6) + 1; g.globalAlpha = clamp(1 - u / 0.6);
  g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke();
  const f = clamp(1 - u / 0.15); g.globalAlpha = f; g.fillStyle = "#fff"; g.fillRect(-W, -H, 2 * W, 2 * H); g.globalAlpha = 1;
};

const off = document.createElement("canvas"); off.width = 960; off.height = 360;
const og = off.getContext("2d");
VIZ.glitch = (e, u, t) => {
  if (!win(u, -0.25, 0.75)) return;
  og.clearRect(0, 0, 960, 360);
  og.font = `800 230px ${HEAD}`; og.textAlign = "center"; og.textBaseline = "middle";
  const f = Math.floor(t * 30), on = u >= -0.05 && u < 0.45;
  const amt = on ? 1 : 0.15;
  for (const [col, dx] of [["#ff2a2a", -22 * amt * hash(f, 1)], ["#2a6bff", 22 * amt * hash(f, 2)], [C.sink, 0]]) {
    og.globalCompositeOperation = col === C.sink ? "source-over" : "lighter";
    og.fillStyle = col; og.fillText(e.word || "GLITCH", 480 + dx, 185);
  }
  og.globalCompositeOperation = "source-over";
  const slices = 14;
  for (let i = 0; i < slices; i++) {
    const sh = 360 / slices, dx = on && hash(i, f) > 0.55 ? (hash(i, f + 9) - 0.5) * 220 : 0;
    g.drawImage(off, 0, i * sh, 960, sh, -480 + dx, -180 + i * sh, 960, sh);
  }
  if (on) for (let i = 0; i < 6; i++) {
    g.fillStyle = hash(i, f + 3) > 0.5 ? C.acc : C.sink; g.globalAlpha = 0.85;
    g.fillRect(-460 + hash(i, f) * 900, -400 + hash(i, f + 1) * 800, 40 + hash(i, f + 2) * 200, 6 + hash(i, f + 4) * 24);
  }
  g.globalAlpha = 1;
};

VIZ.stutter = (e, u, t) => {
  if (!win(u, -0.1, 0.75)) return;
  const step = 0.045, q = Math.floor(clamp(u + 0.1, 0, 0.42) / step) * step;   // frozen, repeating frames
  const ang = u < 0.35 ? (q * 7) % 0.6 : u * 2;
  const n = 5;
  for (let i = n; i >= 0; i--) {
    g.save(); g.translate((i - n / 2) * 34 * (u < 0.35 ? 1 : 0.2), 0); g.rotate(ang + i * 0.08);
    g.globalAlpha = i ? 0.18 : 1; g.fillStyle = i ? C.sink : C.acc; rr(-150, -150, 300, 300, 40); g.fill(); g.restore();
  }
  g.globalAlpha = 0.18; g.fillStyle = "#000";
  for (let y = -450; y < 450; y += 8) g.fillRect(-480, y, 960, 3);
  g.globalAlpha = 1;
};

VIZ.crt = (e, u, t) => {
  if (!win(u, -0.25, 1.1)) return;
  if (u < 0) { // live 'screen' before switching off
    for (let i = 0; i < 70; i++) { g.fillStyle = hash(i, Math.floor(t * 30)) > 0.5 ? "#3a3a37" : "#262624"; g.fillRect(-480, -450 + i * 13, 960, 13); }
    text("ON AIR", 0, 0, 140, C.sink, HEAD); return;
  }
  const a = eIn(u / 0.28), b = eIn((u - 0.28) / 0.25);
  const h = Math.max(4, 900 * (1 - a)), w = 960 * (1 - b * 0.98);
  g.fillStyle = "#f8f7f2"; g.globalAlpha = 1 - clamp((u - 0.55) / 0.45);
  g.fillRect(-w / 2, -h / 2, w, h);
  g.shadowColor = "#fff"; g.shadowBlur = 40; g.beginPath(); g.arc(0, 0, 10 * (1 - clamp((u - 0.6) / 0.4)), 0, 7); g.fill();
  g.shadowBlur = 0; g.globalAlpha = 1;
};

VIZ.toggle = (e, u) => {
  if (!win(u, -0.45, 0.72)) return;
  const k = u < 0 ? 0 : eBack(u / 0.25, 1.6);
  const col = u < 0 ? "#4a4a47" : C.acc;
  g.fillStyle = col; rr(-230, -125, 460, 250, 125); g.fill();
  g.fillStyle = "#fff"; g.beginPath(); g.arc(lerp(-105, 105, k), 0, 100, 0, 7); g.fill();
  text(u < 0 ? "OFF" : "ON", 0, 240, 70, u < 0 ? "#7a7975" : C.sink, HEAD);
};

VIZ.notif = (e, u) => {
  if (!win(u, -0.1, 0.72)) return;
  const y = lerp(-620, -200, eBack(u / 0.35, 1.3));
  g.save(); g.translate(0, y);
  g.fillStyle = "#f3f2ee"; rr(-410, -100, 820, 200, 44); g.fill();
  g.fillStyle = C.acc; rr(-370, -60, 120, 120, 30); g.fill();
  text("FX", -310, 2, 56, "#121212", HEAD);
  text("SOUND FX", -220, -30, 40, "#121212", HEAD, "left");
  text("212 new sounds just dropped", -220, 26, 34, "#5f5e5a", BODY, "left");
  text("now", 380, -30, 28, "#8a8984", BODY, "right");
  g.restore();
};

const STICK = [["NEW", C.acc, "#121212", -250, 120, -0.18], ["WOW", "#f3f2ee", "#121212", 40, 40, 0.1], ["+1", C.acc2, "#fff", 280, 200, 0.22]];
VIZ.pop = (e, u, t) => {
  const p = packAt(t); if (!p || u < -0.02) return;
  const [w, bg, ink, x, y, r] = STICK[e.k];
  const k = eBack(u / 0.22, 2.6);
  g.save(); g.translate(x, y); g.rotate(r); g.scale(k, k);
  g.fillStyle = bg; g.beginPath(); g.arc(0, 0, 130, 0, 7); g.fill();
  text(w, 0, 6, 84, ink, HEAD); g.restore();
};

function typed(e, t) {
  const on = e.onsets.filter((o) => o <= e.start + e.len), s = e.text;
  if (!on.length) return s.slice(0, Math.floor(clamp((t - e.start) / e.len) * s.length));
  let n = on.filter((o) => o <= t).length;
  n = Math.round(n * s.length / on.length);
  return s.slice(0, Math.min(s.length, n));
}
VIZ.type = (e, u, t) => {
  const p = packAt(t); if (!p || u < -0.3) return;
  const s = typed(e, t), done = t > (evs("enter")[0]?.hit ?? 99);
  g.fillStyle = done ? C.acc : "#1f1f1e"; rr(-420, -330, 840, 300, 30); g.fill();
  g.strokeStyle = done ? C.acc : "#3a3a37"; g.lineWidth = 4; rr(-420, -330, 840, 300, 30); g.stroke();
  const words = s.split(" "); const lines = [""];
  g.font = `700 70px ${BODY}`;
  for (const w of words) { const cand = (lines.at(-1) + " " + w).trim(); if (g.measureText(cand).width > 740 && lines.at(-1)) lines.push(w); else lines[lines.length - 1] = cand; }
  lines.forEach((l, i) => text(l, -380, -240 + i * 90, 70, done ? "#121212" : C.sink, BODY, "left"));
  if (!done && Math.floor(t * 3) % 2 === 0) {
    const last = lines.at(-1); g.font = `700 70px ${BODY}`;
    g.fillStyle = C.acc; g.fillRect(-380 + g.measureText(last).width + 8, -240 + (lines.length - 1) * 90 - 38, 8, 76);
  }
};
VIZ.enter = (e, u) => {
  if (u < -0.5) return;
  const press = u >= 0 && u < 0.12 ? 1 : (u >= 0.12 ? clamp(1 - (u - 0.12) / 0.1) : 0);
  g.save(); g.translate(-90, 210);
  g.fillStyle = "#0a0a0a"; rr(-200, -60 + 18, 400, 150, 30); g.fill();
  g.fillStyle = "#e9e8e3"; rr(-200, -60 + press * 16, 400, 150, 30); g.fill();
  text("return", 0, 15 + press * 16, 56, "#121212", BODY);
  g.restore();
};
VIZ.bell = (e, u) => {
  if (u < 0) return;
  const a = Math.sin(u * 22) * 0.5 * Math.exp(-u / 0.35);
  g.save(); g.translate(330, 200); g.rotate(a);
  g.fillStyle = C.acc; g.beginPath(); g.moveTo(-50, 40); g.quadraticCurveTo(-50, -50, 0, -55); g.quadraticCurveTo(50, -50, 50, 40); g.closePath(); g.fill();
  g.fillRect(-62, 36, 124, 14); g.beginPath(); g.arc(0, 60, 14, 0, 7); g.fill(); g.restore();
  g.strokeStyle = C.acc; g.lineWidth = 6; g.globalAlpha = clamp(1 - u / 0.6);
  for (let i = 1; i <= 2; i++) { g.beginPath(); g.arc(330, 200, 70 + i * 26 + u * 60, -0.7, 0.7); g.stroke(); g.beginPath(); g.arc(330, 200, 70 + i * 26 + u * 60, Math.PI - 0.7, Math.PI + 0.7); g.stroke(); }
  g.globalAlpha = 1;
};

function coinShape(x, y, r, spin) {
  g.save(); g.translate(x, y); g.scale(Math.max(0.06, Math.abs(Math.cos(spin))), 1);
  g.fillStyle = "#c43e0c"; g.beginPath(); g.arc(8, 8, r, 0, 7); g.fill();
  g.fillStyle = C.acc; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
  g.strokeStyle = "#ffb08f"; g.lineWidth = r * 0.08; g.beginPath(); g.arc(0, 0, r * 0.78, 0, 7); g.stroke();
  text("$", 0, r * 0.04, r * 1.05, "#121212", HEAD); g.restore();
}
VIZ.coin = (e, u, t) => {
  const p = packAt(t); if (!p || u < -0.2) return;
  if (u < 0.7) {
    const k = clamp(u / 0.6), y = -420 * Math.sin(Math.PI * k) * (u > 0 ? 1 : 0);
    coinShape(0, y - 40, 150, u * 22);
    if (u > 0 && u < 0.3) for (let i = 0; i < 10; i++) {
      const a = (i / 10) * 7, d = eOut(u / 0.3) * 260;
      g.fillStyle = C.sink; g.globalAlpha = 1 - u / 0.3; g.beginPath(); g.arc(Math.cos(a) * d, -40 + Math.sin(a) * d, 8, 0, 7); g.fill(); g.globalAlpha = 1;
    }
  } else { // parks top-left while the counter runs
    const k = eOut((u - 0.7) / 0.3);
    coinShape(lerp(0, -330, k), lerp(-40, -330, k), lerp(150, 70, k), 0);
  }
};
VIZ.counter = (e, u, t) => {
  const p = packAt(t); if (!p || u < 0) return;
  const ticks = e.onsets.slice(0, -1), ding = e.onsets.at(-1);
  const n = ticks.filter((o) => o <= t).length;
  const doneK = t >= ding ? eBack((t - ding) / 0.25, 2.2) : 0;
  const val = t >= ding ? e.to : Math.round(e.to * Math.pow(n / Math.max(1, ticks.length), 1.6) / 10) * 10;
  const s = "$" + val.toLocaleString("en-US");
  g.save(); g.translate(0, 70); const sc = 1 + doneK * 0.18; g.scale(sc, sc);
  text(s, 0, 0, 170, t >= ding ? C.acc : C.sink, HEAD); g.restore();
  text("revenue", 0, 220, 44, "#8a8984", BODY);
};

VIZ.wand = (e, u, t) => {
  if (!win(u, -0.32, 1.1)) return;
  const path = (v) => { const a = lerp(-2.4, -0.5, smooth((v + 0.32) / 0.6)); return [Math.cos(a) * 380 - 60, Math.sin(a) * 380 + 260, a]; };
  for (let i = 0; i < 60; i++) {
    const v = u - i * 0.012; if (v < -0.32) break;
    const [x, y] = path(v), age = u - v;
    g.globalAlpha = clamp(1 - age / 0.7) * 0.9; g.fillStyle = i % 4 ? C.sink : C.acc;
    const jx = (hash(i, 7) - 0.5) * 70 * age * 3, jy = (hash(i, 8)) * 140 * age * 2;
    g.beginPath(); g.arc(x + jx, y + jy, 7 * (1 - age), 0, 7); g.fill();
  }
  g.globalAlpha = 1;
  if (u < 0.45) {
    const [x, y, a] = path(u);
    g.save(); g.translate(-60, 260); g.rotate(a); g.fillStyle = "#e9e8e3"; rr(0, -10, 380, 20, 10); g.fill();
    g.fillStyle = C.acc; rr(330, -12, 56, 24, 10); g.fill(); g.restore();
    star(x, y, 34, C.sink, t * 4);
  }
};
function star(x, y, r, col, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i / 10) * Math.PI * 2, rad = i % 2 ? r * 0.45 : r; i ? g.lineTo(Math.cos(a) * rad, Math.sin(a) * rad) : g.moveTo(Math.cos(a) * rad, Math.sin(a) * rad); }
  g.closePath(); g.fillStyle = col; g.fill(); g.restore();
}
VIZ.reveal = (e, u, t) => {
  if (!win(u, -0.8, 1.05)) return;
  if (u < 0) {
    const k = clamp((u + 0.8) / 0.8);
    for (let i = 0; i < 46; i++) {
      const a = hash(i, 1) * 7 + k * 5, r = (1 - eIn(k)) * (200 + hash(i, 2) * 360);
      g.fillStyle = i % 3 ? C.sink : C.acc; g.globalAlpha = 0.3 + 0.7 * k;
      g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, 5 + 4 * k, 0, 7); g.fill();
    }
    g.globalAlpha = 1; return;
  }
  const k = eBack(u / 0.35, 1.8);
  g.save(); g.rotate(u * 0.4); g.globalAlpha = 0.35;
  for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.fillStyle = C.acc; g.beginPath(); g.moveTo(0, 0); g.lineTo(-40, -620 * k); g.lineTo(40, -620 * k); g.fill(); }
  g.restore(); g.globalAlpha = 1;
  star(0, 0, 230 * k, C.acc, 0);
  star(0, 0, 120 * k, C.sink, 0);
  for (let i = 0; i < 30; i++) {
    const a = hash(i, 3) * 7, d = eOut(u / 0.8) * (250 + hash(i, 4) * 300);
    g.globalAlpha = clamp(1 - u / 1.0); star(Math.cos(a) * d, Math.sin(a) * d, 12 + hash(i, 5) * 14, i % 2 ? C.sink : C.acc, u * 3);
  }
  g.globalAlpha = 1;
};

VIZ.boing = (e, u) => {
  if (!win(u, -0.2, 0.88)) return;
  const w = u < 0 ? 0 : Math.exp(-u / 0.28) * Math.sin(u * 44);
  const y = u < 0 ? lerp(-500, 200, eIn((u + 0.2) / 0.2)) : 200 - Math.abs(w) * 380;
  const sq = u < 0 ? 1 : 1 - 0.3 * w;
  g.fillStyle = "#2a2a28"; g.beginPath(); g.ellipse(0, 350, 180 - Math.abs(w) * 60, 26, 0, 0, 7); g.fill();
  g.save(); g.translate(0, y); g.scale(1 / sq, sq);
  g.fillStyle = C.acc; g.beginPath(); g.arc(0, 0, 150, 0, 7); g.fill();
  g.fillStyle = "#121212"; g.beginPath(); g.arc(-50, -30, 18, 0, 7); g.arc(50, -30, 18, 0, 7); g.fill();
  g.lineWidth = 10; g.strokeStyle = "#121212"; g.beginPath(); g.arc(0, 10, 50, 0.2, Math.PI - 0.2); g.stroke(); g.restore();
};
VIZ.scratch = (e, u) => {
  if (!win(u, -0.15, 0.8)) return;
  const ang = u < 0 ? u * 9 : (u < 0.18 ? u * 9 - u * u * 30 : (u < 0.36 ? 0.62 - (u - 0.18) * 8 : -0.82));
  g.save(); g.rotate(ang * 3);
  g.fillStyle = "#0a0a0a"; g.beginPath(); g.arc(0, 0, 340, 0, 7); g.fill();
  g.strokeStyle = "#2c2c2a"; g.lineWidth = 3; for (let r = 170; r < 330; r += 18) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); }
  g.fillStyle = C.acc; g.beginPath(); g.arc(0, 0, 120, 0, 7); g.fill();
  g.fillStyle = "#121212"; g.fillRect(-6, -100, 12, 60); g.beginPath(); g.arc(0, 0, 14, 0, 7); g.fill();
  g.restore();
  if (u > 0.36) { const k = eBack((u - 0.36) / 0.2, 2); g.save(); g.scale(k, k); text("WAIT, WHAT?", 0, -400, 90, C.sink, HEAD); g.restore(); }
};
VIZ.rimshot = (e, u, t) => {
  const p = packAt(t); if (!p || u < 0) return;
  const on = e.onsets, words = ["BA", "DUM", "TSS!"];
  const times = [on[0] ?? e.start, on[1] ?? e.start + 0.17, on.find((o) => o > e.start + 0.3) ?? e.start + 0.38];
  words.forEach((w, i) => {
    const uu = t - times[i]; if (uu < 0) return;
    const k = eBack(uu / 0.18, 2.4);
    g.save(); g.translate([-250, 0, 210][i], [-200, -20, 170][i]); g.rotate((i - 1) * 0.1); g.scale(k, k);
    text(w, 0, 0, i === 2 ? 160 : 120, i === 2 ? C.acc : C.sink, HEAD); g.restore();
  });
  const uu = t - times[2];
  if (uu >= 0) { g.strokeStyle = C.acc; g.lineWidth = 6; g.globalAlpha = clamp(1 - uu / 0.6);
    for (let i = 0; i < 8; i++) { const a = -Math.PI + (i / 7) * Math.PI, r = 200 + uu * 300; g.beginPath(); g.moveTo(210 + Math.cos(a) * 150, 170 + Math.sin(a) * 150); g.lineTo(210 + Math.cos(a) * r, 170 + Math.sin(a) * r); g.stroke(); }
    g.globalAlpha = 1; }
};

function photo(x, y, rot, s) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.fillStyle = "#f3f2ee"; rr(-230, -270, 460, 540, 12); g.fill();
  const gr = g.createLinearGradient(0, -230, 0, 130); gr.addColorStop(0, "#ff8a5c"); gr.addColorStop(1, C.acc);
  g.fillStyle = gr; g.fillRect(-200, -240, 400, 380);
  g.fillStyle = "#fbe1d4"; g.beginPath(); g.arc(70, -110, 50, 0, 7); g.fill();
  g.fillStyle = "#121212"; g.beginPath(); g.moveTo(-200, 140); g.lineTo(-80, -20); g.lineTo(10, 70); g.lineTo(90, -10); g.lineTo(200, 140); g.closePath(); g.fill();
  g.restore();
}
VIZ.shutter = (e, u, t) => {
  const p = packAt(t); if (!p || u < -0.3) return;
  if (u < 0.35) {
    const close = u < 0 ? 0 : (u < 0.09 ? eIn(u / 0.09) : 1 - eOut((u - 0.09) / 0.25));
    g.save(); g.fillStyle = "#3a3a37"; g.beginPath(); g.arc(0, 0, 330, 0, 7); g.fill();
    for (let i = 0; i < 6; i++) {
      g.save(); g.rotate((i / 6) * Math.PI * 2 + close * 0.6);
      g.fillStyle = i % 2 ? "#1c1c1b" : "#262624";
      g.beginPath(); g.moveTo(0, -330); g.lineTo(330 * Math.sin(Math.PI / 3), -330 * Math.cos(Math.PI / 3)); g.lineTo(lerp(330, 0, close) * 0.5, lerp(-60, 0, close)); g.closePath(); g.fill();
      g.restore();
    }
    g.fillStyle = C.acc; g.globalAlpha = 1 - close; g.beginPath(); g.arc(0, 0, 120 * (1 - close) + 4, 0, 7); g.fill();
    g.restore(); g.globalAlpha = 1;
    if (u > 0.05 && u < 0.3) { g.globalAlpha = clamp(1 - (u - 0.05) / 0.25); g.fillStyle = "#fff"; g.fillRect(-W, -H, 2 * W, 2 * H); g.globalAlpha = 1; }
  } else {
    const k = eBack((u - 0.35) / 0.35, 1.5);
    photo(-140, -30, -0.1, 0.62 + 0.18 * k);
  }
};
VIZ.page = (e, u, t) => {
  const p = packAt(t); if (!p || u < -0.4) return;
  g.save(); g.translate(170, 120);
  g.fillStyle = "#f3f2ee"; g.fillRect(-10, -220, 260, 360); g.fillStyle = "#e3e2dc"; g.fillRect(-260, -220, 250, 360);
  g.fillStyle = "#bdbcb6"; for (let i = 0; i < 6; i++) { g.fillRect(20, -180 + i * 48, 200, 10); }
  const k = eIO((u + 0.25) / 0.5), ang = k * Math.PI;
  const wPage = 250 * Math.cos(ang);
  g.fillStyle = k < 0.5 ? "#ffffff" : "#d6d5cf";
  g.beginPath(); g.moveTo(-10, -220); g.lineTo(-10 + wPage, -220 - 30 * Math.sin(ang)); g.lineTo(-10 + wPage, 140 - 10 * Math.sin(ang)); g.lineTo(-10, 140); g.closePath(); g.fill();
  if (k < 0.5) { g.fillStyle = "#c9c8c2"; for (let i = 0; i < 6; i++) g.fillRect(-10 + wPage * 0.12, -180 + i * 48, wPage * 0.8, 10); }
  g.restore();
};
VIZ.rain = (e, u, t) => {
  const p = packAt(t); if (!p || u < 0) return;
  const a = clamp(u / 0.3) * clamp((e.len - u) / 0.4 + 0.2);
  g.save(); g.globalAlpha = a; g.strokeStyle = "#9fb6ff"; g.lineWidth = 3;
  for (let i = 0; i < 70; i++) {
    const sp = 1400 + hash(i, 1) * 600, x = -480 + hash(i, 2) * 1000, y = -450 + ((t * sp + hash(i, 3) * 900) % 900);
    g.beginPath(); g.moveTo(x, y); g.lineTo(x - 14, y + 46); g.stroke();
  }
  for (let i = 0; i < 8; i++) {
    const ph = (t * 1.6 + hash(i, 4)) % 1;
    g.globalAlpha = a * (1 - ph); g.beginPath(); g.ellipse(-380 + hash(i, 5) * 760, 360 + hash(i, 6) * 60, 10 + ph * 60, 3 + ph * 12, 0, 0, 7); g.stroke();
  }
  g.restore();
};

// ---------------------------------------------------------------- finale
VIZ.pre = (e, u, t) => {
  // reverse cymbal: the screen's edges charge up; the last 0.3 s everything is sucked to the centre (handled in renderAt)
  if (!win(u, -2.1, 0)) return;
  const k = clamp((u + 2.1) / 2.1);
  g.strokeStyle = C.acc; g.lineWidth = 6 + 18 * k * k; g.globalAlpha = 0.2 + 0.7 * k * k;
  rr(-470, -440, 940, 880, 40); g.stroke(); g.globalAlpha = 1;
};
VIZ.logo = (e, u, t) => {
  if (u < 0) return;
  const k = eBack(u / 0.35, 2.0);
  const up = eIO((u - 1.4) / 0.4) * 330;
  g.save(); g.translate(0, -up); g.scale(k, k);
  text("SOUND", 0, -130, 240, C.sink, HEAD);
  text("FX", 0, 110, 320, C.acc, HEAD);
  g.restore();
  for (let i = 0; i < 2; i++) {
    const uu = u - i * 0.1; if (uu < 0) continue;
    g.strokeStyle = i ? C.sink : C.acc; g.lineWidth = 50 * clamp(1 - uu / 0.7) + 1; g.globalAlpha = clamp(1 - uu / 0.7);
    g.beginPath(); g.arc(0, 0, eOut(uu / 0.7) * 1100, 0, 7); g.stroke();
  }
  g.globalAlpha = clamp(1 - u / 0.2) * 0.9; g.fillStyle = "#fff"; g.fillRect(-W, -H, 2 * W, 2 * H); g.globalAlpha = 1;
  const tg = clamp((u - 0.5) / 0.4);
  g.globalAlpha = tg * (1 - clamp((u - 1.3) / 0.3));
  text("Premium sound effects for your edits", 0, 380, 46, "#a9a8a2", BODY);
  g.globalAlpha = 1;
};
VIZ.stat = (e, u) => {
  if (u < 0) return;
  const i = evs("stat").indexOf(e), y = -40 + i * 130;
  const k = eBack(u / 0.25, 1.8);
  g.save(); g.translate(-330, y); g.scale(k, k);
  g.fillStyle = C.acc; rr(0, -22, 44, 44, 10); g.fill();
  text(e.text, 80, 2, 84, C.sink, HEAD, "left"); g.restore();
};
VIZ.cta = (e, u, t) => {
  if (u < 0) return;
  const k = eBack(u / 0.35, 2.0), pulse = 1 + 0.03 * Math.sin(u * 6);
  g.save(); g.translate(0, 620); g.scale(k * pulse, k * pulse);
  g.fillStyle = C.acc; rr(-300, -80, 600, 160, 80); g.fill();
  text(e.text, 0, 4, 72, "#121212", HEAD); g.restore();
  g.globalAlpha = clamp((u - 0.3) / 0.4);
  text("Listen to all 212 in the library", 0, 760, 40, "#a9a8a2", BODY);
  g.globalAlpha = 1;
};

// ---------------------------------------------------------------- frame
function renderAt(t) {
  if (!TL) return;
  chrome(t);
  const R = screenRect(t);
  const [sx, sy] = shake(t);
  g.save();
  g.translate(sx * 0.25, sy * 0.25);
  g.fillStyle = C.scr; rr(R.x, R.y, R.w, R.h, R.r); g.fill();
  g.save(); rr(R.x, R.y, R.w, R.h, R.r); g.clip();
  g.translate(R.x + R.w / 2 + sx * 0.75, R.y + R.h / 2 + sy * 0.75);
  // device-scale content (designed for the 960x900 screen) inside the full-bleed intro/finale
  const sc = R.w / SCR.w * (R.w > SCR.w + 1 ? 0.92 : 1);
  g.scale(Math.min(sc, 1.12), Math.min(sc, 1.12));
  // suck-in before the finale
  const suck = eIn((t - (TL.finale - 0.3)) / 0.3);
  if (t < TL.finale && suck > 0) { g.scale(1 - suck * 0.95, 1 - suck * 0.95); g.rotate(suck * 0.6); }
  const p = packAt(t);
  if (p || t < 3.2 || t >= TL.finale - 2.2) {
    if (t > 3.1 && t < TL.finale + 0.2) scope(t, { w: 960, h: 900 });
    if (p) {
      const u = t - p.t0, a = clamp(1 - (u - 0.3) / 0.2);
      if (a > 0) { g.save(); g.globalAlpha = a; const k = 0.9 + 0.1 * eOut(u / 0.4); g.scale(k, k);
        text(p.number, 0, -20, 420, "#2a2a28", HEAD); text(`${p.count} sounds`, 0, 230, 54, "#6b6a66", BODY); g.restore(); }
    }
    for (const e of TL.events) {
      const f = VIZ[e.viz]; if (!f) continue;
      if (e.pack !== "intro" && e.pack !== "outro" && (!p || e.pack !== p.key)) continue;
      if (e.pack === "intro" && t > 3.15) continue;
      if (e.pack === "outro" && e.viz !== "pre" && t < TL.finale) continue;
      if (e.viz === "pre" && t >= TL.finale) continue;
      g.save(); if (e.pack === "intro") g.globalAlpha = clamp(1 - (t - 2.85) / 0.18); f(e, t - e.hit, t); g.restore();
    }
  }
  g.restore();
  // bezel highlight
  g.strokeStyle = "rgba(255,255,255,0.07)"; g.lineWidth = 2; rr(R.x + 1, R.y + 1, R.w - 2, R.h - 2, R.r); g.stroke();
  g.restore();
}

window.init = (tl, m) => { TL = tl; M = m; };
window.renderAt = renderAt;
window.stageReady = document.fonts.load(`800 40px Archivo`).then(() => document.fonts.load(`700 40px InterR`)).then(() => document.fonts.ready);
