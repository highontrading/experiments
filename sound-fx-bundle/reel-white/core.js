// White voiceover reels: near-white stage, Inter set tight, words that spring in tinted and settle to ink on the exact
// spoken word, a moving camera, soft cards, a hand cursor. Every frame is the average of several sub-frames, so fast
// moves carry true motion blur. A reel defines window.SC.main = (t) => draw. TL.words = [[word, start, end], ...].
"use strict";
const cv = document.getElementById("c"), out = cv.getContext("2d");
const buf = document.createElement("canvas"); buf.width = 1080; buf.height = 1920;
const g = buf.getContext("2d");
const W = 1080, H = 1920, CX = 540, CY = 900, F = "InterV, sans-serif", SERIF = "ISerif, serif";
let TL = null, M = null, P = null, EV = {}, ACC = [59, 130, 246];
const INK = [10, 10, 14], PAPER = [253, 253, 254], FOG = [243, 243, 248];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, u) => a + (b - a) * u;
const sine = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(u));
const eOut = (u) => 1 - Math.pow(1 - clamp(u), 3);
const eIn = (u) => Math.pow(clamp(u), 2.6);
const eIO = (u) => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
const back = (u, s = 1.5) => { if (u <= 0) return 0; u = clamp(u) - 1; return 1 + (s + 1) * u * u * u + s * u * u; };
const spring = (u, f = 1.9, d = 6) => (u <= 0 ? 0 : 1 - Math.exp(-d * u) * Math.cos(2 * Math.PI * f * u));   // 0 -> 1 with overshoot
const decay = (u, tau) => (u < 0 ? 0 : Math.exp(-u / tau));
const hash = (i, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
const mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], clamp(k)));
const rgb = (c, a = 1) => `rgba(${c.map((v) => Math.round(v)).join(",")},${a})`;
const acc = (light = 0, a = 1) => rgb(mix(ACC, [255, 255, 255], light), a);
const T = (i) => TL.words[i][1], TE = (i) => TL.words[i][2];
const E = (k) => EV[k], U = (k, t) => t - EV[k].hit;
const level = (t) => M.level[clamp(Math.round(t * TL.fps), 0, M.level.length - 1)] || 0;

// ---------------------------------------------------------------- drawing
function fade(a, fn) { if (a <= 0.004) return; g.save(); g.globalAlpha *= Math.min(1, a); fn(); g.restore(); }
function at(x, y, s, fn, r = 0, sy = s) { g.save(); g.translate(x, y); if (r) g.rotate(r); g.scale(Math.max(1e-4, s), Math.max(1e-4, sy)); fn(); g.restore(); }
function font(size, weight = 560, f = F) { g.font = `${f === SERIF ? "italic " : ""}${weight} ${size}px ${f}`; g.letterSpacing = f === SERIF ? "0px" : `${-0.042 * size}px`; }
function txt(s, x, y, size, color = rgb(INK), o = {}) { font(size, o.w, o.f); g.textAlign = "left"; g.textBaseline = "middle"; const w = g.measureText(s).width + (o.f === SERIF ? 0 : 0.042 * size), al = o.align || "center"; const x0 = al === "center" ? x - w / 2 : al === "right" ? x - w : x; if (o.stroke) { g.strokeStyle = color; g.lineWidth = o.stroke; g.lineJoin = "round"; g.strokeText(s, x0, y); } else { g.fillStyle = color; g.fillText(s, x0, y); } g.letterSpacing = "0px"; return w; }
function wid(s, size, o = {}) { font(size, o.w, o.f); const w = g.measureText(s).width + (o.f === SERIF ? 0 : 0.042 * size); g.letterSpacing = "0px"; return w; }
function bg(c) { g.fillStyle = rgb(c); g.fillRect(-60, -60, W + 120, H + 120); }
function rr(x, y, w, h, r) { g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); }
function card(x, y, w, h, r, fill = "#fff", sh = 1) { g.save(); g.shadowColor = `rgba(60,64,110,${0.16 * sh})`; g.shadowBlur = 60; g.shadowOffsetY = 22; rr(x, y, w, h, r); g.fillStyle = fill; g.fill(); g.restore(); }
function pill(x, y, w, h, fill) { rr(x, y, w, h, h / 2); g.fillStyle = fill; g.fill(); }
function dot(x, y, r, c) { g.beginPath(); g.arc(x, y, Math.max(0.01, r), 0, 7); g.fillStyle = c; g.fill(); }
function ring(x, y, r, c, w = 6) { g.beginPath(); g.arc(x, y, Math.max(0.01, r), 0, 7); g.strokeStyle = c; g.lineWidth = w; g.stroke(); }
function line(pts, c, w = 6, k = 1) { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); let left = L * clamp(k); if (left <= 0) return pts[0]; g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = "round"; g.beginPath(); g.moveTo(...pts[0]); let e = pts[0]; for (let i = 1; i < pts.length && left > 0; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) || 1e-6, u = Math.min(1, left / d); e = [lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)]; g.lineTo(...e); left -= d; } g.stroke(); return e; }
function burst(x, y, u, c, n = 14, r0 = 90, r1 = 200, d = 0.45, w = 7) { if (u < 0 || u > d) return; const k = eOut(u / d); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + 0.2, r = lerp(r0, r1, k), l = 46 * (1 - k); line([[x + Math.cos(a) * r, y + Math.sin(a) * r], [x + Math.cos(a) * (r + l), y + Math.sin(a) * (r + l)]], c, w); } }
function wave(id, x, y, w, h, n, c, prog = 2, dim = 0.3) { const pk = P[id], bw = w / n; for (let i = 0; i < n; i++) { const v = pk[Math.min(pk.length - 1, Math.floor(i * pk.length / n))], bh = Math.max(4, v * h); fade(i / n <= prog ? 1 : dim, () => { g.fillStyle = c; g.beginPath(); g.roundRect(x + (i + 0.2) * bw, y - bh / 2, bw * 0.6, bh, bw * 0.3); g.fill(); }); } }
// ---------------------------------------------------------------- words
// one word: arrives light-tinted from below, overshoots on a spring, darkens to ink
function word(s, x, y, size, u, o = {}) {
  if (u <= -0.02) return; const rise = o.rise ?? 70, k = spring(u, o.f ?? 1.7, o.d ?? 6.5), a = sine((u + 0.02) / 0.14);
  const c = o.color || rgb(mix(mix(ACC, [255, 255, 255], 0.45), o.ink || INK, sine((u - 0.06) / 0.42)));
  fade(a, () => txt(s, x, y + rise * (1 - k), size, c, { align: "left", ...o }));
}
// words i..j on one line, centred on x (or starting at x when o.left)
function phrase(i, j, x, y, size, t, o = {}) {
  const gap = (o.gap ?? 0.25) * size, ws = []; for (let k = i; k <= j; k++) ws.push((o.text && o.text[k - i]) || TL.words[k][0]);
  const w = ws.map((s) => wid(s, size, o)), tot = w.reduce((a, b) => a + b, 0) + gap * (ws.length - 1); let cx = o.left ? x : x - tot / 2;
  ws.forEach((s, k) => { word(s, cx, y, size, t - T(i + k) + 0.05, { ...o, rise: (o.rise ?? 70) * (k % 2 ? 1.15 : 1) }); cx += w[k] + gap; }); return tot;
}
// a word that punches in large, eases smaller while held, then drops away to a point
function shrink(s, t, t0, t1, size, o = {}) { const u = t - t0; if (u < -0.05 || t > t1 + 0.02) return; const k = eOut((u + 0.05) / 0.22), hold = clamp(u / (t1 - t0)), z = lerp(1.55, 1, k) * lerp(1, 0.8, hold) * (1 - eIn((t - t1 + 0.2) / 0.2) * 0.96); at(CX, o.y ?? CY, z, () => fade(k * (1 - eIn((t - t1 + 0.06) / 0.08)), () => txt(s, 0, 0, size, o.color || rgb(INK), o))); }
// ---------------------------------------------------------------- objects
function glass(x, y, s, c = rgb(INK), w = 7) { ring(x - s * 0.12, y - s * 0.12, s * 0.36, c, w); line([[x + s * 0.16, y + s * 0.16], [x + s * 0.44, y + s * 0.44]], c, w); }
function speaker(x, y, s, c, on) { at(x, y, s, () => { g.beginPath(); g.moveTo(-46, -18); g.lineTo(-24, -18); g.lineTo(4, -44); g.lineTo(4, 44); g.lineTo(-24, 18); g.lineTo(-46, 18); g.closePath(); g.fillStyle = c; g.strokeStyle = c; g.lineWidth = 8; g.lineJoin = "round"; g.fill(); g.stroke(); if (on > 0) [22, 42].forEach((r, i) => fade(clamp(on * 2 - i), () => { g.beginPath(); g.arc(6, 0, r, -0.75, 0.75); g.lineWidth = 9; g.lineCap = "round"; g.stroke(); })); else { line([[24, -18], [58, 18]], c, 9); line([[58, -18], [24, 18]], c, 9); } }); }
function folder(x, y, s) { at(x, y, s, () => { g.fillStyle = acc(0.12); g.beginPath(); g.roundRect(-40, -32, 40, 26, 8); g.fill(); g.beginPath(); g.roundRect(-40, -22, 80, 54, 9); g.fill(); const gr = g.createLinearGradient(0, -14, 0, 32); gr.addColorStop(0, acc(0.5)); gr.addColorStop(1, acc(0.2)); g.fillStyle = gr; g.beginPath(); g.roundRect(-40, -12, 80, 44, 9); g.fill(); }); }
// hand cursor: point = extended index finger, otherwise an open grabbing hand
function hand(x, y, s = 1, press = 0, grab = false, r = 0) {
  const sh = grab ? [[-34, -30, 17, 44], [-13, -42, 17, 54], [8, -42, 17, 54], [29, -30, 17, 44], [-3, 14, 80, 56], [-50, 8, 18, 40, -0.6]] : [[-13, -40, 18, 84], [8, -10, 17, 40], [28, -4, 17, 36], [-3, 22, 62, 58], [-40, 12, 18, 46, -0.65]];
  at(x, y, 1.35 * s * (1 - 0.13 * press), () => { g.save(); g.shadowColor = "rgba(30,30,60,0.25)"; g.shadowBlur = 16; g.shadowOffsetY = 8; const pass = (fn) => sh.forEach(([a, b, w, h, q]) => { g.save(); g.translate(a, b); if (q) g.rotate(q); g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, w < 30 ? w / 2 : 22); fn(); g.restore(); }); g.strokeStyle = "#0a0a0e"; g.lineWidth = 9; pass(() => g.stroke()); g.restore(); g.fillStyle = "#fff"; pass(() => g.fill()); g.strokeStyle = "#0a0a0e"; [-14, 0, 14].forEach((q) => line([[q - 2, 22], [q - 2, 38]], "#0a0a0e", 4)); }, r);
}
const SCENE = {   // small pictures for the monitors, 900 x 560 centred at 0,0
  dusk(t) { const gr = g.createLinearGradient(0, -280, 0, 280); gr.addColorStop(0, acc(0.45)); gr.addColorStop(1, acc(0.88)); g.fillStyle = gr; g.fillRect(-900, -900, 1800, 1800); dot(150, -60, 86, "rgba(255,255,255,0.92)"); [[0.25, 60, 40], [0.05, 120, 90], [-0.2, 190, 150]].forEach(([l, y, a], i) => { g.fillStyle = l < 0 ? rgb(mix(ACC, INK, 0.55)) : acc(l); g.beginPath(); g.moveTo(-900, 900); for (let x = -900; x <= 900; x += 30) g.lineTo(x, y - a * Math.abs(Math.sin((x + t * (12 + i * 10)) / (190 - i * 30) + i * 2))); g.lineTo(900, 900); g.fill(); }); },
  night(t) { g.fillStyle = rgb(mix(ACC, INK, 0.8)); g.fillRect(-900, -900, 1800, 1800); for (let i = 0; i < 60; i++) dot((hash(i) - 0.5) * 1200, (hash(i, 2) - 0.6) * 900, 2 + hash(i, 3) * 3, `rgba(255,255,255,${0.4 + 0.5 * Math.abs(Math.sin(t * 2 + i))})`); [[-340, 200], [-230, 320], [-110, 250], [10, 400], [140, 290], [260, 360], [370, 230]].forEach(([x, h], b) => { g.fillStyle = rgb(mix(ACC, INK, 0.45 + 0.1 * (b % 3))); g.fillRect(x - 56, 280 - h, 112, h + 700); for (let r = 0; r < h / 44 - 1; r++) for (let c = 0; c < 3; c++) if (hash(r * 5 + c, b) > 0.45) { g.fillStyle = acc(0.75); g.fillRect(x - 38 + c * 28, 300 - h + r * 44, 14, 20); } }); },
};
function floodPixels(x, y, w, h, r, u, cx, cy, d = 0.75, cell = 36) {   // blocky ring of tint spreading from cx,cy inside a card
  if (u < 0 || u > d) return; const R = eOut(u / d) * 1500, th = 420; g.save(); rr(x, y, w, h, r); g.clip();
  for (let a = x - w / 2; a < x + w / 2; a += cell) for (let b = y - h / 2; b < y + h / 2; b += cell) { const q = Math.hypot(a - cx, b - cy) + (hash(Math.round(a), Math.round(b)) - 0.5) * 50, k = 1 - Math.abs(R - q) / th; if (q < R && k > 0) { g.fillStyle = acc(0.25, 0.75 * k * (1 - u / d)); g.fillRect(a, b, cell + 0.5, cell + 0.5); } } g.restore();
}
// the shared ending: question, then the comment line
function cta(t, i, j, k, tEnd) {
  const leave = T(k) - 0.1, u = i < 0 ? 0 : t - T(i) + 0.1;
  if (i >= 0 && t < leave + 0.05) { const z = lerp(1, 0.86, clamp(u / (leave - T(i)))) * (1 - 0.95 * eIn((t - leave + 0.2) / 0.22)), gap = lerp(0.9, 0.26, eOut(u / 0.7)); at(CX, CY, z, () => { g.translate(lerp(150, 0, eOut(u / 0.7)), 0); phrase(i, j, 0, 0, 124, t, { gap, rise: 0 }); }); }
  const c = t - T(k) + 0.08; if (c <= 0) return;
  const a = eOut(c / 0.2), z = lerp(1.7, 1, eOut(c / 0.4)) * lerp(1.03, 0.97, clamp(c / 2)), q = t - T(k + 1) + 0.05;
  at(CX, CY, z, () => { fade(a, () => txt("Comment", 0, -112, 150)); if (q > 0) { const s = back(q / 0.3, 1.9); at(0, 74, s, () => { card(0, 0, 800, 214, 107, acc(0), 1.4); txt("SOUND FX", 0, 6, 140, "#fff", { w: 680 }); }); } });
  burst(CX, CY + 74, q - 0.04, acc(0.35), 22, 470, 560, 0.5, 9);
}
// ---------------------------------------------------------------- frame
function draw(t) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = "none"; bg(PAPER); g.save(); window.SC.main(t); g.restore();
  if (window.SC.nobrand && window.SC.nobrand(t)) return; const s = 32, a = wid("by", s * 1.2, { w: 400, f: SERIF }), b = wid("ideabro", s, { w: 600 }), x = CX - (a + b + 9) / 2, c = window.SC.dark && window.SC.dark(t) ? "rgba(255,255,255,0.85)" : "rgba(20,20,40,0.42)"; txt("by", x, 1592, s * 1.2, c, { align: "left", w: 400, f: SERIF }); txt("ideabro", x + a + 9, 1594, s, c, { align: "left", w: 600 }); }
const SUB = 11, SHUTTER = 0.9 / 60;
function renderAt(t) { out.globalAlpha = 1; for (let i = 0; i < SUB; i++) { draw(Math.max(0, t + (i / (SUB - 1) - 0.5) * SHUTTER)); out.globalAlpha = 1 / (i + 1); out.drawImage(buf, 0, 0); } }
window.init = (tl, m, p) => { TL = tl; M = m; P = p; ACC = tl.accent; for (const e of TL.events) EV[e.key] = e; };
window.renderAt = renderAt;
window.stageReady = Promise.all(["560 40px InterV", "italic 400 40px ISerif"].map((f) => document.fonts.load(f))).then(() => document.fonts.ready);
