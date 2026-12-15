// Editing FX core: one frame of a style = renderAt(t). Every style is a pure function of time,
// the clean cut (segments + word timings), the footage plan (beats) and the person matte.
"use strict";
const W = 1080, H = 1920;
const E = {
  lin: (x) => x,
  in2: (x) => x * x,
  out2: (x) => 1 - (1 - x) * (1 - x),
  out3: (x) => 1 - Math.pow(1 - x, 3),
  out4: (x) => 1 - Math.pow(1 - x, 4),
  in3: (x) => x * x * x,
  io2: (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2),
  io3: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  back: (x) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); },
  backS: (x) => { const c1 = 3.2, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); },
  el: (x) => (x === 0 || x === 1 ? x : Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * (2 * Math.PI) / 3) + 1),
};
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const prog = (t, a, b) => clamp((t - a) / (b - a));
// envelope: 0 -> 1 over [t0, t0+i], hold, 1 -> 0 over [t1-o, t1]
const env = (t, t0, t1, i = 0.2, o = 0.2) => Math.min(prog(t, t0, t0 + i), 1 - prog(t, t1 - o, t1));
function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, seed = 0) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i + seed * 57), hash(i + 1 + seed * 57), u) * 2 - 1; }
function fbm(x, seed = 0) { return vnoise(x, seed) * 0.6 + vnoise(x * 2.1, seed + 3) * 0.3 + vnoise(x * 4.3, seed + 7) * 0.1; }
const clean = (w) => w.toLowerCase().replace(/[^\w']/g, "");
const strip = (w) => w.replace(/[.,!?;:]+$/g, "");

// ---------- canvases ----------
const canvas = document.getElementById("c");
const ctx = canvas.getContext("2d");
function mk(w = W, h = H) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
const P = mk(), Pc = P.getContext("2d");          // person layer
const T = mk(), Tc = T.getContext("2d");          // scratch full-size
const T2 = mk(), T2c = T2.getContext("2d");       // scratch full-size 2
const Q = mk(W / 4, H / 4), Qc = Q.getContext("2d"); // quarter-res for bloom / glass blur
const GRAIN = [];
for (let g = 0; g < 4; g++) {
  const c = mk(540, 960), x = c.getContext("2d"), d = x.createImageData(540, 960);
  for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (Math.random() + Math.random() + Math.random() - 1.5) * 90; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  x.putImageData(d, 0, 0); GRAIN.push(c);
}

// ---------- data ----------
let D, PLAN, STYLE, SEGS, WORDS, BEATS, CUTS, CHUNKS, FPS_SRC, NSRC;
const cache = new Map();
function srcIndex(s) { return clamp(Math.round(s * FPS_SRC), 0, NSRC - 1); }
function loadImg(src) {
  if (cache.has(src)) return cache.get(src);
  const im = new Image(); im.src = src;
  const p = im.decode().then(() => im).catch(() => null);
  const rec = { im, p, ok: false }; p.then((x) => (rec.ok = !!x));
  cache.set(src, rec);
  if (cache.size > 90) { const k = cache.keys().next().value; cache.delete(k); }
  return rec;
}
const frameSrc = (i) => `${D.base}/src/f${String(i + 1).padStart(4, "0")}.jpg`;
const matteSrc = (i) => `${D.base}/matte/f${String(i + 1).padStart(4, "0")}.png`;
function img(i) { const r = cache.get(frameSrc(i)); return r && r.ok ? r.im : null; }
function mat(i) { const r = cache.get(matteSrc(i)); return r && r.ok ? r.im : null; }

function segAt(t) { for (let i = SEGS.length - 1; i >= 0; i--) if (t >= SEGS[i].out0) return i; return 0; }
// source time for output time t on segment i (may run past the segment's ends: used by transitions)
const srcT = (i, t) => SEGS[i].src0 + (t - SEGS[i].out0);

function init(data) {
  D = data; PLAN = data.plan; STYLE = window.STYLES[data.style];
  if (!STYLE) throw new Error("unknown style " + data.style);
  SEGS = D.edit.segments; FPS_SRC = D.edit.src_fps; NSRC = D.edit.src_frames;
  CUTS = SEGS.slice(1).map((s) => s.out0);
  const em = new Set(PLAN.emphasis || []);
  WORDS = [];
  SEGS.forEach((s, si) => s.words.forEach((w) => WORDS.push({ ...w, seg: si, i: WORDS.length, key: clean(w.text), emph: em.has(clean(w.text)) })));
  // resolve beats to output time, in order
  let from = 0; BEATS = [];
  for (const b of PLAN.beats || []) {
    const a = WORDS.findIndex((w, i) => i >= from && w.key === clean(b.from));
    const z = WORDS.findIndex((w, i) => i >= Math.max(a, 0) && w.key === clean(b.to));
    if (a < 0 || z < 0) { console.warn("beat not found", b); continue; }
    BEATS.push({ ...b, w0: a, w1: z, t0: WORDS[a].t0, t1: WORDS[z].t1 });
    from = z + 1;
  }
  BEATS.forEach((b, i) => { b.i = i; b.end = i + 1 < BEATS.length ? BEATS[i + 1].t0 : D.edit.dur + 0.5; });
  if (BEATS.length && BEATS[0].type === "hook") BEATS[0].t0 = Math.min(BEATS[0].t0, 0.25); // first frame already interesting
  CHUNKS = chunk(STYLE.cap || {});
  STYLE.init && STYLE.init(S);
}

function chunk(o) {
  const max = o.max || 3, maxc = o.maxChars || 18, out = [];
  let cur = [];
  const flush = () => { if (cur.length) out.push(cur); cur = []; };
  for (const w of WORDS) {
    const len = cur.reduce((n, x) => n + x.text.length + 1, 0) + w.text.length;
    if (cur.length && (cur.length >= max || len > maxc || w.seg !== cur[cur.length - 1].seg)) flush();
    cur.push(w);
    if (o.breakPunct !== false && /[.,!?]$/.test(w.text)) flush();
  }
  flush();
  const lead = o.lead ?? 0.04;
  return out.map((ws, i) => {
    const last = ws[ws.length - 1].t1, nxt = i + 1 < out.length ? out[i + 1][0].t0 - lead : null;
    return { i, words: ws, t0: ws[0].t0 - lead, t1: nxt != null ? Math.min(nxt, last + (o.hold ?? 0.6)) : last + (o.hold ?? 0.8), text: ws.map((w) => w.text).join(" ") };
  });
}

// ---------- head track ----------
function track(t) {
  const i = segAt(t), k = srcIndex(srcT(i, t));
  return D.edit.track[k];
}

// ---------- plate / person drawing ----------
// cam: {s: scale, x, y: px offset, r: rotation rad}
function camXf(c, cam) {
  c.translate(W / 2 + (cam.x || 0), H / 2 + (cam.y || 0));
  if (cam.r) c.rotate(cam.r);
  const s = cam.s || 1; c.scale(s * (cam.sx || 1), s * (cam.sy || 1));
  c.translate(-W / 2, -H / 2);
}
function drawPlate(c, srcTime, cam = {}, filter = "none", alpha = 1) {
  const im = img(srcIndex(srcTime)); if (!im) return;
  c.save(); c.globalAlpha = alpha; c.filter = filter; camXf(c, cam); c.drawImage(im, 0, 0, W, H); c.restore();
}
// person layer for a source time into P (returns P)
function person(srcTime, cam = {}, filter = "none") {
  const k = srcIndex(srcTime), im = img(k), m = mat(k);
  Pc.setTransform(1, 0, 0, 1, 0, 0); Pc.globalCompositeOperation = "source-over"; Pc.globalAlpha = 1; Pc.filter = "none";
  Pc.clearRect(0, 0, W, H);
  if (!im || !m) return P;
  Pc.save(); Pc.filter = filter; camXf(Pc, cam); Pc.drawImage(im, 0, 0, W, H); Pc.restore();
  Pc.save(); Pc.globalCompositeOperation = "destination-in"; camXf(Pc, cam); Pc.drawImage(m, 0, 0, W, H); Pc.restore();
  return P;
}
// matte only (white silhouette, alpha) into T2, optional colour and dilation (outline)
function silhouette(srcTime, cam = {}, color = "#fff", grow = 0) {
  const m = mat(srcIndex(srcTime));
  T2c.setTransform(1, 0, 0, 1, 0, 0); T2c.globalCompositeOperation = "source-over"; T2c.globalAlpha = 1; T2c.filter = "none";
  T2c.clearRect(0, 0, W, H);
  if (!m) return T2;
  const steps = grow ? 16 : 1;
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    T2c.save(); T2c.translate(grow ? Math.cos(a) * grow : 0, grow ? Math.sin(a) * grow : 0); camXf(T2c, cam); T2c.drawImage(m, 0, 0, W, H); T2c.restore();
  }
  T2c.globalCompositeOperation = "source-in"; T2c.fillStyle = color; T2c.fillRect(0, 0, W, H);
  T2c.globalCompositeOperation = "source-over";
  return T2;
}

// ---------- post helpers ----------
function grain(c, t, a = 0.08, mode = "overlay") {
  c.save(); c.globalAlpha = a; c.globalCompositeOperation = mode;
  const g = GRAIN[Math.floor(t * 30) % 4], ox = (hash(Math.floor(t * 30)) * 200) | 0, oy = (hash(Math.floor(t * 30) + 9) * 300) | 0;
  c.drawImage(g, -ox, -oy, W + 400, H + 600); c.restore();
}
function vignette(c, a = 0.5, r0 = 0.35, r1 = 0.85, color = "0,0,0") {
  const g = c.createRadialGradient(W / 2, H * 0.45, H * r0 * 0.6, W / 2, H * 0.45, H * r1 * 0.75);
  g.addColorStop(0, `rgba(${color},0)`); g.addColorStop(1, `rgba(${color},${a})`);
  c.save(); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
}
function wash(c, mode, stops, a = 1, vertical = true) {
  const g = vertical ? c.createLinearGradient(0, 0, 0, H) : c.createLinearGradient(0, 0, W, 0);
  stops.forEach(([o, col]) => g.addColorStop(o, col));
  c.save(); c.globalCompositeOperation = mode; c.globalAlpha = a; c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
}
function fill(c, mode, color, a = 1) { c.save(); c.globalCompositeOperation = mode; c.globalAlpha = a; c.fillStyle = color; c.fillRect(0, 0, W, H); c.restore(); }
// bloom: blur the bright parts at quarter res and screen them back
function bloom(c, a = 0.35, blur = 6, thresh = "brightness(1) contrast(1.6)") {
  Qc.setTransform(1, 0, 0, 1, 0, 0); Qc.globalCompositeOperation = "source-over"; Qc.globalAlpha = 1;
  Qc.filter = `${thresh} blur(${blur}px)`; Qc.drawImage(canvas, 0, 0, W / 4, H / 4); Qc.filter = "none";
  c.save(); c.globalCompositeOperation = "screen"; c.globalAlpha = a; c.drawImage(Q, 0, 0, W, H); c.restore();
}
// chromatic split of the whole canvas
function rgbSplit(c, dx, dy = 0) {
  if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
  Tc.setTransform(1, 0, 0, 1, 0, 0); Tc.globalCompositeOperation = "source-over"; Tc.globalAlpha = 1; Tc.filter = "none";
  Tc.drawImage(canvas, 0, 0);
  const ch = (col, ox, oy) => {
    T2c.setTransform(1, 0, 0, 1, 0, 0); T2c.globalCompositeOperation = "source-over"; T2c.globalAlpha = 1; T2c.filter = "none";
    T2c.drawImage(T, 0, 0); T2c.globalCompositeOperation = "multiply"; T2c.fillStyle = col; T2c.fillRect(0, 0, W, H);
    c.drawImage(T2, ox, oy);
  };
  c.save(); c.globalCompositeOperation = "source-over"; c.fillStyle = "#000"; c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = "lighter";
  ch("#f00", -dx, -dy); ch("#0f0", 0, 0); ch("#00f", dx, dy);
  c.restore();
}
// horizontal slice displacement (glitch / tape tracking)
function slices(c, t, n = 12, amp = 60, seed = 1, hmin = 8, hmax = 80) {
  Tc.setTransform(1, 0, 0, 1, 0, 0); Tc.globalCompositeOperation = "source-over"; Tc.filter = "none"; Tc.globalAlpha = 1;
  Tc.drawImage(canvas, 0, 0);
  const f = Math.floor(t * 30);
  for (let i = 0; i < n; i++) {
    const y = hash(f * 13 + i * 7 + seed) * H, h = hmin + hash(f * 3 + i + seed * 5) * (hmax - hmin), dx = (hash(f * 5 + i * 11 + seed) - 0.5) * 2 * amp;
    c.drawImage(T, 0, y, W, h, dx, y, W, h);
  }
}
// frosted glass panel: blur what's behind a rounded rect
function glass(c, x, y, w, h, r = 36, tint = "rgba(255,255,255,0.16)", blur = 5, stroke = "rgba(255,255,255,0.35)") {
  Qc.setTransform(1, 0, 0, 1, 0, 0); Qc.globalCompositeOperation = "source-over"; Qc.globalAlpha = 1;
  Qc.filter = `blur(${blur}px)`; Qc.drawImage(canvas, 0, 0, W / 4, H / 4); Qc.filter = "none";
  c.save(); rr(c, x, y, w, h, r); c.clip(); c.drawImage(Q, 0, 0, W, H); c.fillStyle = tint; c.fillRect(x, y, w, h); c.restore();
  if (stroke) { c.save(); rr(c, x, y, w, h, r); c.strokeStyle = stroke; c.lineWidth = 2; c.stroke(); c.restore(); }
}
function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

// ---------- text ----------
function font(c, f) { c.font = f; }
// draw text with optional stroke/shadow/letter-spacing; align via c.textAlign
function txt(c, s, x, y, o = {}) {
  c.save();
  if (o.font) c.font = o.font;
  c.textAlign = o.align || "center"; c.textBaseline = o.base || "alphabetic";
  c.letterSpacing = (o.ls || 0) + "px";
  if (o.alpha != null) c.globalAlpha *= o.alpha;
  if (o.shadow) { c.shadowColor = o.shadow[0]; c.shadowBlur = o.shadow[1]; c.shadowOffsetX = o.shadow[2] || 0; c.shadowOffsetY = o.shadow[3] || 0; }
  if (o.stroke) { c.lineJoin = "round"; c.miterLimit = 2; c.strokeStyle = o.stroke; c.lineWidth = o.sw || 8; c.strokeText(s, x, y); if (!o.shadowBoth) c.shadowColor = "transparent"; }
  if (o.fill !== null) { c.fillStyle = o.fill || "#fff"; c.fillText(s, x, y); }
  c.restore();
}
function measure(c, s, f, ls = 0) { c.save(); c.font = f; c.letterSpacing = ls + "px"; const w = c.measureText(s).width; c.restore(); return w; }
// fit a font size so text spans width w: f(size) -> font string
function fit(c, s, fn, w, ls = 0, max = 600) { let lo = 10, hi = max; for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2; (measure(c, s, fn(m), ls * m) > w ? (hi = m) : (lo = m)); } return lo; }
// lay out caption words into centred lines: returns [{w, x, y, width, line}]
function layout(c, words, fn, maxW, lineH, ls = 0, gap = 0) {
  const lines = [[]]; let lw = 0;
  const sp = measure(c, " ", fn(words[0]), ls) + gap;
  for (const w of words) {
    const ww = measure(c, w.disp, fn(w), ls);
    if (lines[lines.length - 1].length && lw + sp + ww > maxW) { lines.push([]); lw = 0; }
    const L = lines[lines.length - 1]; L.push({ w, width: ww }); lw += (L.length > 1 ? sp : 0) + ww;
  }
  const out = [];
  lines.forEach((L, li) => {
    const tot = L.reduce((n, x) => n + x.width, 0) + sp * (L.length - 1);
    let x = -tot / 2;
    L.forEach((it) => { out.push({ ...it, x: x + it.width / 2, y: li * lineH, line: li }); x += it.width + sp; });
  });
  const nl = lines.length; out.forEach((o) => (o.y -= ((nl - 1) * lineH) / 2));
  return out;
}

// ---------- shapes ----------
function poly(c, pts) { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); }
function star(c, x, y, r0, r1, n, rot = 0) { const p = []; for (let i = 0; i < n * 2; i++) { const a = rot + (i * Math.PI) / n, r = i % 2 ? r0 : r1; p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } poly(c, p); }
// partial stroke of a polyline (draw-on)
function drawOn(c, pts, k) {
  if (k <= 0) return; let L = 0; const seg = [];
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
  let rem = L * clamp(k); c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length && rem > 0; i++) { const d = seg[i - 1], f = Math.min(1, rem / d); c.lineTo(lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)); rem -= d; }
  c.stroke();
}
function wobble(pts, t, amp = 2, seed = 0) { return pts.map(([x, y], i) => [x + vnoise(t * 12 + i, seed) * amp, y + vnoise(t * 12 + i + 50, seed) * amp]); }
// hand-drawn ellipse points
function scribbleEllipse(cx, cy, rx, ry, turns = 1.15, seed = 3) { const p = []; const n = 80; for (let i = 0; i <= n * turns; i++) { const a = (i / n) * Math.PI * 2 - 2.2; const j = 1 + vnoise(i * 0.15, seed) * 0.07; p.push([cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j]); } return p; }

// ---------- scene state ----------
const S = {
  W, H, E, clamp, lerp, prog, env, hash, vnoise, fbm, clean, strip,
  ctx, canvas, mk, P, T, T2, Q, Tc, T2c, Qc,
  drawPlate, person, silhouette, srcT, segAt, track,
  grain, vignette, wash, fill, bloom, rgbSplit, slices, glass, rr,
  txt, measure, fit, layout, font, poly, star, drawOn, wobble, scribbleEllipse,
  get segs() { return SEGS; }, get words() { return WORDS; }, get beats() { return BEATS; }, get cuts() { return CUTS; },
  get chunks() { return CHUNKS; }, get dur() { return D.edit.dur; }, get plan() { return PLAN; },
  // the beat active at t (with its local progress)
  beatAt(t, type) { return BEATS.find((b) => (!type || b.type === type) && t >= b.t0 - 0.3 && t < b.end); },
  beat(type) { return BEATS.find((b) => b.type === type); },
  wordAt(t) { return WORDS.find((w) => t >= w.t0 && t < w.t1 + 0.05); },
  chunkAt(t) { return CHUNKS.find((c) => t >= c.t0 && t < c.t1); },
  // nearest cut within window d (seconds total): {i (index of incoming segment), c, k in [-1,1]}
  cutNear(t, d) { for (let i = 0; i < CUTS.length; i++) { const c = CUTS[i]; if (Math.abs(t - c) <= d / 2) return { i: i + 1, c, k: (t - c) / (d / 2) }; } return null; },
  // since the most recent cut (or start)
  // source-normalised point -> screen px through the current camera
  toScreen(xn, yn, cam = S.cam) { const s = (cam.s || 1); return [W / 2 + (xn * W - W / 2) * s * (cam.sx || 1) + (cam.x || 0), H / 2 + (yn * H - H / 2) * s * (cam.sy || 1) + (cam.y || 0)]; },
  sinceCut(t) { const i = segAt(t); return t - SEGS[i].out0; },
};

// which source frames a frame needs (current + any transition neighbours + style extras)
function needs(t) {
  const st = STYLE.step ? Math.floor(t * STYLE.step) / STYLE.step : t;
  const i = segAt(st), list = [srcT(i, st)];
  const d = (STYLE.trans && STYLE.trans.dur) || 0;
  const cn = d ? S.cutNear(st, d) : null;
  if (cn) { list.push(srcT(cn.i - 1, st), srcT(cn.i, st)); }
  if (STYLE.needs) list.push(...STYLE.needs(S, st));
  return list;
}
async function prepare(t) {
  const ps = [];
  for (const s of needs(t)) { const k = srcIndex(s); ps.push(loadImg(frameSrc(k)).p, loadImg(matteSrc(k)).p); }
  await Promise.all(ps);
}

// default caption state for chunk words
function capWords(ch, t) {
  return ch.words.map((w) => ({ ...w, disp: STYLE.cap && STYLE.cap.upper ? strip(w.text).toUpperCase() : (STYLE.cap && STYLE.cap.punct ? w.text : strip(w.text)), a: prog(t, w.t0 - 0.06, w.t0 + 0.1), on: t >= w.t0 - 0.03 && t < w.t1 + 0.08, done: t >= w.t1 }));
}

async function renderAt(t) {
  const st = STYLE.step ? Math.floor(t * STYLE.step + 1e-6) / STYLE.step : t;
  await prepare(t);
  S.t = st; S.tReal = t; S.seg = segAt(st); S.st = srcT(S.seg, st); S.head = track(st);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; ctx.filter = "none";
  ctx.fillStyle = STYLE.bg || "#000"; ctx.fillRect(0, 0, W, H);
  const cam = Object.assign({ s: 1, x: 0, y: 0, r: 0 }, STYLE.camera ? STYLE.camera(S) : {});
  S.cam = cam;
  const filt = typeof STYLE.filter === "function" ? STYLE.filter(S) : STYLE.filter || "none";
  S.filt = filt;
  if (STYLE.plate) STYLE.plate(ctx, S); else drawPlate(ctx, S.st, cam, filt);
  if (STYLE.behind) {
    const did = STYLE.behind(ctx, S);
    if (did !== false) ctx.drawImage(person(S.st, cam, filt), 0, 0);
  }
  STYLE.post && STYLE.post(ctx, S);
  STYLE.front && STYLE.front(ctx, S);
  if (STYLE.caption) { const ch = S.chunkAt(st); if (ch) STYLE.caption(ctx, S, ch, capWords(ch, st)); }
  STYLE.overlay && STYLE.overlay(ctx, S);
  if (STYLE.trans && STYLE.trans.draw) { const cn = S.cutNear(st, STYLE.trans.dur); if (cn) STYLE.trans.draw(ctx, S, cn); }
  STYLE.final && STYLE.final(ctx, S);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; ctx.filter = "none";
}

window.EFX = { init, renderAt, S, get MUSIC() { return STYLE.music || null; }, get CUES() { return STYLE.cues ? STYLE.cues(S) : []; }, get INFO() { return { beats: BEATS, cuts: CUTS, chunks: CHUNKS.map((c) => ({ t0: c.t0, t1: c.t1, text: c.text })), dur: D.edit.dur }; } };
