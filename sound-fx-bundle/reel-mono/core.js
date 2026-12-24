// SOUND FX "mono" reels: solid black, white line art, condensed title, one big stage per reel (each reel's own format),
// the name and real waveform of whatever is playing, and a shared "comment SOUND FX" ending.
// A reel's scenes.js defines window.SC = { main: (t) => draw }. render.js injects TL (timeline), M (meters), P (peaks by id).
// Stage for scenes: x 70..1010, y 560..1345. Title above it, now-playing bar and the "by ideabro" mark below it.
"use strict";
const cv = document.getElementById("c");
const g = cv.getContext("2d");
const W = 1080, H = 1920, CX = 540, CY = 950;
const WHITE = "#ffffff", GREY = "#8c8c8c", DIM = "#2b2b2b";
const HEAD = "Bebas, sans-serif", BODY = "InterV, sans-serif", SERIF = "ISerif, serif";
let TL = null, M = null, P = null, EV = {};

// ---------------------------------------------------------------- math
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, u) => a + (b - a) * u;
const sine = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(u));
const eOut = (u) => 1 - Math.pow(1 - clamp(u), 3);
const eIn = (u) => Math.pow(clamp(u), 2.4);
const eIO = (u) => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
const back = (u, s = 1.6) => { if (u <= 0) return 0; u = clamp(u) - 1; return 1 + (s + 1) * u * u * u + s * u * u; };
const decay = (u, tau) => (u < 0 ? 0 : Math.exp(-u / tau));
const hash = (i, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
const E = (k) => EV[k];
const U = (k, t) => t - EV[k].hit;
const steps = (k, t) => EV[k].onsets.filter((o) => o <= t).length;
const level = (t) => (t < 0 ? 0 : M.level[clamp(Math.round(t * TL.fps), 0, M.level.length - 1)] || 0);
const env = (t, t0, t1, fi = 0.3, fo = 0.3) => sine((t - t0) / fi) * sine((t1 - t) / fo);
// letters typed so far, timed to a typing sound's own keystrokes
function typed(key, t, n) { const on = E(key).onsets; return on.length ? Math.min(n, Math.round(on.filter((o) => o <= t).length * n / on.length)) : 0; }

// ---------------------------------------------------------------- drawing
function fade(a, fn) { if (a <= 0.003) return; g.save(); g.globalAlpha *= Math.min(1, a); fn(); g.restore(); }
function at(x, y, s, fn, r = 0) { g.save(); g.translate(x, y); if (r) g.rotate(r); if (s !== 1) g.scale(Math.max(0.0001, s), Math.max(0.0001, s)); fn(); g.restore(); }
function txt(s, x, y, size, color = WHITE, font = BODY, weight = 400, align = "center", spacing = 0) {
  g.font = `${font === SERIF ? "italic " : ""}${weight} ${size}px ${font}`; g.fillStyle = color; g.textAlign = align; g.textBaseline = "middle";
  g.letterSpacing = `${spacing}px`; g.fillText(s, x, y); g.letterSpacing = "0px";
}
const head = (s, x, y, size, color = WHITE, align = "center", spacing = 3) => txt(s, x, y + size * 0.045, size, color, HEAD, 400, align, spacing);
function measure(s, size, font = BODY, weight = 400, spacing = 0) { g.font = `${font === SERIF ? "italic " : ""}${weight} ${size}px ${font}`; g.letterSpacing = `${spacing}px`; const w = g.measureText(s).width; g.letterSpacing = "0px"; return w; }
function fit(s, maxW, size, font = HEAD, spacing = 3) { const w = measure(s, size, font, 400, spacing); return w > maxW ? size * maxW / w : size; }
function box(x, y, w, h, r, stroke = 1, fill = 0, lw = 3) {
  g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, Math.max(0, Math.min(r, h / 2, w / 2)));
  if (fill > 0) { g.save(); g.globalAlpha *= fill; g.fillStyle = WHITE; g.fill(); g.restore(); }
  if (stroke > 0) { g.save(); g.globalAlpha *= stroke; g.strokeStyle = WHITE; g.lineWidth = lw; g.stroke(); g.restore(); }
}
function solid(x, y, w, h, r = 0, color = "#000") { g.fillStyle = color; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, r); g.fill(); }
function circle(x, y, r, stroke = 1, fill = 0, lw = 3) {
  g.beginPath(); g.arc(x, y, Math.max(0.1, r), 0, Math.PI * 2);
  if (fill > 0) { g.save(); g.globalAlpha *= fill; g.fillStyle = WHITE; g.fill(); g.restore(); }
  if (stroke > 0) { g.save(); g.globalAlpha *= stroke; g.strokeStyle = WHITE; g.lineWidth = lw; g.stroke(); g.restore(); }
}
function line(x0, y0, x1, y1, w = 3, a = 1) {
  if (a <= 0.002) return;
  g.save(); g.globalAlpha *= a; g.strokeStyle = WHITE; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.restore();
}
// polyline drawn from its start up to fraction k of its length
function poly(pts, k = 1, w = 3, a = 1, close = false) {
  if (k <= 0 || a <= 0.002) return;
  const q = close ? [...pts, pts[0]] : pts; let L = 0; for (let i = 1; i < q.length; i++) L += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]);
  let left = L * clamp(k);
  g.save(); g.globalAlpha *= a; g.strokeStyle = WHITE; g.lineWidth = w; g.lineCap = g.lineJoin = "round"; g.beginPath(); g.moveTo(...q[0]);
  for (let i = 1; i < q.length && left > 0; i++) { const d = Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]) || 1e-6, u = Math.min(1, left / d); g.lineTo(lerp(q[i - 1][0], q[i][0], u), lerp(q[i - 1][1], q[i][1], u)); left -= d; }
  if (close && k >= 1) g.closePath(); g.stroke(); g.restore();
}
function arc(x, y, r, a0, a1, w = 3, a = 1) { if (a <= 0.002) return; g.save(); g.globalAlpha *= a; g.strokeStyle = WHITE; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.arc(x, y, Math.max(0.1, r), a0, a1); g.stroke(); g.restore(); }
function glow(blur, a, fn) { g.save(); g.shadowColor = `rgba(255,255,255,${a})`; g.shadowBlur = blur; fn(); g.restore(); }
function star4(x, y, r, a = 1) {
  if (a <= 0.002) return;
  g.save(); g.globalAlpha *= a; g.fillStyle = WHITE; g.shadowColor = "#fff"; g.shadowBlur = 16; g.translate(x, y);
  g.beginPath(); for (let j = 0; j < 8; j++) { const rr = j % 2 ? r * 0.2 : r, an = (j / 8) * Math.PI * 2; j ? g.lineTo(Math.cos(an) * rr, Math.sin(an) * rr) : g.moveTo(Math.cos(an) * rr, Math.sin(an) * rr); }
  g.closePath(); g.fill(); g.restore();
}
function ripple(x, y, u, r0 = 30, r1 = 160, d = 0.7, w = 3) { if (u >= 0 && u < d) circle(x, y, lerp(r0, r1, eOut(u / d)), 1 - u / d, 0, w); }
function burst(x, y, u, n = 14, r0 = 60, r1 = 160, d = 0.45, w = 3) {
  if (u < 0 || u >= d) return; const k = eOut(u / d);
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, r = lerp(r0, r1, k); line(x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a) * (r + 34 * (1 - k)), y + Math.sin(a) * (r + 34 * (1 - k)), w, 1 - u / d); }
}
// the sound's real waveform as bars; prog = played fraction (bright), the rest dim
function wave(id, x, y, w, h, prog = 1, o = {}) {
  const pk = P[id] || [], n = Math.max(2, Math.min(o.n || pk.length, 200)), bw = w / n, off = o.off ?? 0.32;
  g.save(); g.fillStyle = o.color || WHITE;
  for (let i = 0; i < n; i++) {
    const v = pk[Math.min(pk.length - 1, Math.floor(i * pk.length / n))], bh = Math.max(3, v * h);
    g.save(); g.globalAlpha *= i / n <= prog ? 1 : off; g.beginPath(); g.roundRect(x + i * bw + bw * 0.19, y - bh / 2, bw * 0.62, bh, bw * 0.3); g.fill(); g.restore();
  }
  g.restore();
}
function cursor(x, y, press = 0, a = 1) {
  fade(a, () => at(x, y, 1.5 * (1 - 0.14 * press), () => {
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 27); g.lineTo(7, 21); g.lineTo(12, 32); g.lineTo(17, 30); g.lineTo(12, 19); g.lineTo(21, 19); g.closePath();
    g.fillStyle = WHITE; g.strokeStyle = "#000"; g.lineWidth = 3; g.lineJoin = "round"; g.stroke(); g.fill();
  }));
}

// ---------------------------------------------------------------- little shots for the preview monitors (drawn for 900 x 500, centred at 0,0)
const SHOT = {
  city(t) {
    [[-400, 120, 100], [-290, 230, 100], [-180, 150, 100], [-70, 300, 100], [40, 190, 100], [150, 260, 100], [260, 140, 100], [370, 210, 100]].forEach(([x, h, w], b) => {
      g.save(); g.strokeStyle = WHITE; g.lineWidth = 3; g.strokeRect(x - w / 2 + 6, 190 - h, w - 12, h);
      for (let r = 0; r < Math.floor((h - 20) / 38); r++) for (let c = 0; c < 2; c++) fade(hash(r * 7 + c + b * 31 + (hash(b, r) > 0.8 ? Math.floor(t * 1.5) : 0), 3) > 0.45 ? 0.95 : 0.2, () => { g.fillStyle = WHITE; g.fillRect(x - 24 + c * 34, 190 - h + 18 + r * 38, 12, 16); });
      g.restore();
    });
    line(-450, 190, 450, 190, 2, 0.6); circle(330, -150, 34, 1, 0);
  },
  mountains(t) {
    poly([[-450, 190], [-270, -30], [-170, 70], [20, -150], [190, 50], [290, -40], [450, 190]]); poly([[-38, -82], [0, -50], [30, -90], [76, -84]]);
    circle(-250 + Math.sin(t * 0.3) * 6, -150, 44); line(-450, 190, 450, 190, 2, 0.6);
    for (let i = 0; i < 3; i++) { const x = ((i * 330 + t * 26) % 1100) - 550; poly([[x, -60 - i * 40], [x + 90, -60 - i * 40]], 1, 2, 0.4); }
  },
  portrait(t) {
    const b = Math.sin(t * 1.6) * 3;
    circle(0, -70 + b, 92); poly(Array.from({ length: 31 }, (_, i) => { const a = Math.PI + (i / 30) * Math.PI; return [Math.cos(a) * 210, 250 + Math.sin(a) * 200 + b]; }));
    circle(-32, -78 + b, 6, 0, 1); circle(32, -78 + b, 6, 0, 1); arc(0, -62 + b, 36, 0.35, Math.PI - 0.35);
  },
  road(t) {
    line(-450, 250, -22, -80); line(450, 250, 22, -80); line(-450, -80, 450, -80, 2, 0.6); arc(0, -80, 90, Math.PI, 0);
    for (let i = 0; i < 6; i++) { const p = ((i / 6) + t * 0.7) % 1, y = lerp(-76, 250, p * p); line(0, y, 0, y + lerp(4, 44, p * p), lerp(2, 16, p * p), 0.95); }
  },
  forest(t) {
    for (let i = 0; i < 9; i++) { const x = -400 + i * 100, h = 150 + hash(i, 2) * 150, w = 76 + hash(i, 3) * 26, s = Math.sin(t * 1.2 + i) * 5; poly([[x - w / 2, 180], [x + s, 180 - h], [x + w / 2, 180]], 1, 3, 1, true); line(x, 180, x, 204); }
    line(-450, 204, 450, 204, 2, 0.6);
  },
  ocean(t) {
    for (let r = 0; r < 5; r++) poly(Array.from({ length: 61 }, (_, i) => { const x = -450 + i * 15; return [x, 30 + r * 42 + Math.sin(x / 62 + t * 2 + r) * (8 + r * 2)]; }), 1, 3, 0.4 + r * 0.15);
    circle(200, -120, 54);
  },
};
function shot(k, t, x, y, s) { at(x, y, s, () => SHOT[k](t)); }

// ---------------------------------------------------------------- chrome: title, now playing, brand
function title(t) {
  const a = 1 - sine((t - TL.switch_at + 0.15) / 0.35);
  fade(a, () => { head("SOUND EFFECTS", CX, 318, 156, WHITE, "center", 4); head(TL.line2, CX, 446, fit(TL.line2, 900, 104), GREY); });
}
function live(t) {
  let b = null;
  for (const e of TL.events) { if (e.hide_label) continue; const hold = Math.max(Math.min(e.len, 2.2), 0.85); if (t >= e.start - 0.03 && t <= e.start + hold && (!b || e.start > b.start)) b = e; }
  return b;
}
function nowPlaying(t) {
  const mode = TL.bar || "wave"; if (mode === "none") return;
  const e = live(t); if (!e) return;
  const t0 = e.start - 0.03, t1 = e.start + Math.max(Math.min(e.len, 2.2), 0.85);
  const nx = TL.events.filter((q) => !q.hide_label && q.start > e.start).map((q) => q.start - 0.03).sort((a, b) => a - b)[0] ?? 1e9;
  const a = sine((t - t0) / 0.09) * sine((Math.min(t1, nx) - t) / (nx < t1 ? 0.06 : 0.18));
  const masked = e.mask_until && t < e.mask_until, name = masked ? "Which sound is this?" : (mode === "cc" ? `[ ${e.label} ]` : e.label);
  fade(a, () => {
    if (mode === "wave") wave(masked ? "" : e.sound, CX - 200, 1396, 400, 54, (t - e.start) / Math.max(0.2, e.len), { n: 64 });
    txt(name, CX, 1458, 46, WHITE, BODY, 550);
    if (!masked) txt(`${e.secs.toFixed(1)} s  ·  ${e.pack_title}`, CX, 1510, 27, GREY, BODY, 450);
  });
}
function brand(a = 1) {
  const s = 32, wb = measure("by", s * 1.2, SERIF), wn = measure("ideabro", s, BODY, 600), x = CX - (wb + 9 + wn) / 2;
  fade(a, () => { txt("by", x, 1586, s * 1.2, "rgba(255,255,255,0.6)", SERIF, 400, "left"); txt("ideabro", x + wb + 9, 1587, s, "rgba(255,255,255,0.8)", BODY, 600, "left"); });
}

// ---------------------------------------------------------------- the shared ending
function endCard(t) {
  const ub = U("bloom", t), us = U("esend", t);
  if (ub < -0.25) return;
  const k = sine((ub + 0.05) / 0.45), s = lerp(1.12, 1, eOut((ub + 0.05) / 0.9));
  if (ub > 0.1) circle(CX, 640, 120 + eOut((ub - 0.1) / 1.5) * 560, 0.7 * (1 - clamp((ub - 0.1) / 1.5)), 0, 2.5);
  fade(k, () => at(CX, 640, s, () => glow(50 * decay(ub, 0.7), 0.8, () => head("SOUND FX", 0, 0, 312, WHITE, "center", 6))));
  fade(sine((ub - 0.35) / 0.4), () => head(`${TL.total_sounds} SOUNDS · ${TL.total_packs} PACKS`, CX, 850, 104, GREY));
  fade(sine((ub - 0.6) / 0.4), () => txt("WAV + MP3   ·   royalty-free   ·   for any editor", CX, 938, 33, GREY, BODY, 450));
  // comment field
  const kf = sine((ub - 0.9) / 0.45), sent = us >= 0;
  fade(kf, () => at(CX, 1150 + (1 - kf) * 26, 1 + 0.035 * decay(us, 0.12) * (sent ? 1 : 0), () => {
    const inv = sine(us / 0.18);
    box(0, 0, 800, 128, 64, 1, inv, 3.5);
    circle(-326, 0, 30, sent ? 0 : 0.6, 0, 3); if (inv > 0) fade(inv, () => { g.fillStyle = "#000"; g.beginPath(); g.arc(-326, 0, 30, 0, 7); g.fill(); });
    const word = "SOUND FX", n = typed("ekeys", t, word.length);
    if (!n) txt("Add a comment…", -270, 2, 42, GREY, BODY, 450, "left"); else txt(word.slice(0, n), -270, 2, 46, inv > 0.5 ? "#000" : WHITE, BODY, 650, "left", 1);
    if (!sent && Math.floor(t * 2.6) % 2 === 0) { g.fillStyle = WHITE; g.fillRect(-270 + (n ? measure(word.slice(0, n), 46, BODY, 650, 1) + 5 : -8), -26, 4, 52); }
    at(326, 0, 1, () => { const fly = eIn(us / 0.3) * 120; circle(0, 0, 38, 0, inv > 0.5 ? 0 : (n ? 1 : 0.25)); g.save(); g.beginPath(); g.arc(0, 0, 38, 0, 7); g.clip(); g.strokeStyle = "#000"; g.lineWidth = 5; g.lineCap = g.lineJoin = "round"; g.beginPath(); if (us < 0.3) { g.moveTo(0, 16 - fly); g.lineTo(0, -15 - fly); g.moveTo(-13, -2 - fly); g.lineTo(0, -15 - fly); g.lineTo(13, -2 - fly); } else { const c = eOut((us - 0.3) / 0.25); g.moveTo(-15, 1); g.lineTo(-15 + 10 * Math.min(1, c * 2), 1 + 11 * Math.min(1, c * 2)); if (c > 0.5) g.lineTo(-5 + 21 * (c * 2 - 1), 12 - 23 * (c * 2 - 1)); } g.stroke(); g.restore(); });
  }));
  fade(sine((ub - 1.1) / 0.45), () => txt("Comment “SOUND FX” for the link", CX, 1282, 42, WHITE, BODY, 550));
}

// ---------------------------------------------------------------- frame
function renderAt(t) {
  if (!TL) return;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
  title(t);
  for (const sc of TL.scenes) {
    const a = (sc.t0 === 0 ? 1 : sine((t - sc.t0) / 0.25)) * (sc.t1 >= TL.dur ? 1 : sine((sc.t1 - t) / 0.25));
    if (sc.key === "end" ? t >= sc.t0 - 0.1 : a > 0.003) fade(sc.key === "end" ? 1 : a, () => (sc.key === "end" ? endCard : window.SC[sc.key])(t));
  }
  if (t < TL.switch_at) nowPlaying(t);
  brand();
  const end = sine((TL.dur - t) / 0.4);
  if (end < 1) { g.globalAlpha = 1 - end; g.fillStyle = "#000"; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
}
window.init = (tl, m, p) => { TL = tl; M = m; P = p; for (const e of TL.events) EV[e.key] = e; if (window.setup) window.setup(); };
window.renderAt = renderAt;
window.stageReady = Promise.all(["400 40px Bebas", "500 40px InterV", "italic 400 40px ISerif"].map((f) => document.fonts.load(f))).then(() => document.fonts.ready);
