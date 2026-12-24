// SOUND FX "grain" reels: image backgrounds that drift and melt into each other, film grain, frosted-glass UI,
// editorial serif type, the page handle on top and a glass now-playing chip naming every sound.
// renderAt(t) on a 1080x1920 canvas. render.js injects TL (timeline), M (meters) and the reel's handle.
"use strict";
const cv = document.getElementById("c");
let g = cv.getContext("2d");          // rebound by drawInto() when drawing to an offscreen canvas
const W = 1080, H = 1920, CX = 540, CY = 900;
const SERIF = "ISerif, serif", SANS = "InterV, sans-serif";
const WHITE = "#ffffff";
let TL = null, M = null, EV = {}, IMG = {}, BG = {}, GRAIN = [], LAYERS = [];

// ---------------------------------------------------------------- math
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, u) => a + (b - a) * u;
const sine = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(u));
const eOut = (u) => 1 - Math.pow(1 - clamp(u), 3);
const eIn = (u) => Math.pow(clamp(u), 2.4);
const eIO = (u) => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
const back = (u, s = 1.6) => { u = clamp(u) - 1; return 1 + (s + 1) * u * u * u + s * u * u; };
const hash = (i, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
const E = (k) => EV[k];
const U = (k, t) => t - EV[k].hit;
const steps = (k, t) => EV[k].onsets.filter((o) => o <= t).length;
const frame = (t) => clamp(Math.round(t * TL.fps), 0, M.level.length - 1);
const level = (t) => M.level[frame(t)] || 0;
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---------------------------------------------------------------- text
function font(size, f = SANS, weight = 400, italic = false) { g.font = `${italic ? "italic " : ""}${weight} ${size}px ${f}`; }
function text(s, x, y, size, o = {}) {
  font(size, o.font || SANS, o.weight || 400, o.italic);
  g.textAlign = o.align || "center"; g.textBaseline = o.base || "middle"; g.letterSpacing = `${o.spacing || 0}px`;
  g.save(); g.globalAlpha *= o.alpha ?? 1;
  if (o.blur) g.filter = `blur(${o.blur.toFixed(1)}px)`;
  if (o.shadow !== false) { g.shadowColor = "rgba(0,0,0,0.35)"; g.shadowBlur = 24; }
  if (o.glow) { g.shadowColor = `rgba(255,255,255,${o.glow})`; g.shadowBlur = 40; }
  g.fillStyle = o.color || WHITE; g.fillText(s, x, y); g.restore(); g.letterSpacing = "0px";
}
function width(s, size, f = SANS, weight = 400, italic = false, spacing = 0) { font(size, f, weight, italic); g.letterSpacing = `${spacing}px`; const w = g.measureText(s).width; g.letterSpacing = "0px"; return w; }
// words blur in one after another: [{s, italic}] laid out centred on one line
function reveal(words, x, y, size, t0, t, o = {}) {
  const gap = size * 0.26, f = o.font || SERIF;
  const ws = words.map((w) => width(w.s, size, f, o.weight || 400, w.italic));
  let cx = x - (ws.reduce((a, b) => a + b, 0) + gap * (words.length - 1)) / 2;
  words.forEach((w, i) => {
    const k = sine((t - t0 - i * (o.stagger ?? 0.12)) / (o.dur ?? 0.55));
    if (k > 0) text(w.s, cx, y + (1 - k) * (o.rise ?? 22), size, { font: f, weight: o.weight || 400, italic: w.italic, align: "left", alpha: k * (o.alpha ?? 1), blur: (1 - k) * 14, color: o.color, glow: o.glow });
    cx += ws[i] + gap;
  });
}

// ---------------------------------------------------------------- backgrounds
const BW = Math.round(W * 1.14), BH = Math.round(H * 1.14);
function prepBg(id, img) {
  const mk = (blur) => {
    const c = document.createElement("canvas"); c.width = BW; c.height = BH; const x = c.getContext("2d");
    const s = Math.max(BW / img.width, BH / img.height), w = img.width * s, h = img.height * s;
    if (blur) x.filter = `blur(${blur}px)`;
    x.drawImage(img, (BW - w) / 2, (BH - h) / 2, w, h);
    return c;
  };
  BG[id] = { sharp: mk(0), mid: mk(14), soft: mk(46) };
}
function bgTransform(id, k, o = {}) {
  const s = (1.0 + 0.012 * Math.sin(k * 0.21 + id.length) + k * 0.0035) * (o.s ?? 1);
  return { x: CX + 16 * Math.sin(k * 0.13 + id.length) + (o.x || 0), y: H / 2 + 12 * Math.cos(k * 0.11) + (o.y || 0), s, r: o.r || 0 };
}
function drawBg(id, k, o = {}) {
  const b = BG[id], tf = bgTransform(id, k, o), a = o.a ?? 1, blur = clamp(o.blur ?? 0);
  // never show the image's edge: scale up as far as the camera's pan and tilt need
  const need = Math.max((560 + Math.abs(tf.x - CX)) / (BW / 2), (980 + Math.abs(tf.y - H / 2)) / (BH / 2)) * (1 + 1.9 * Math.abs(tf.r));
  if (!o.free) tf.s = Math.max(tf.s, need);
  const put = (c, al) => { if (al <= 0.003) return; g.save(); g.globalAlpha = al; g.translate(tf.x, tf.y); g.rotate(tf.r); g.scale(tf.s, tf.s); g.drawImage(c, -BW / 2, -BH / 2); g.restore(); };
  put(b.sharp, a * (1 - clamp(blur * 2 - 1)));
  put(b.mid, a * clamp(blur * 2) * (1 - clamp(blur * 2 - 1)));
  put(b.soft, a * clamp(blur * 2 - 1));
  LAYERS.push({ id, tf, a });
}
function bgAt(t) {
  const list = TL.bgs; let i = 0;
  for (let j = 0; j < list.length; j++) if (list[j].t0 <= t) i = j;
  return i;
}
// each TL.bgs entry may carry a camera {x, y, s, r}: where it frames its image. A reel that keeps one image
// moves between framings with the "glide" transition (a slow camera move with a breath of focus).
function cam(e, o = {}) { const c = e.cam || {}; return { ...o, x: (c.x || 0) + (o.x || 0), y: (c.y || 0) + (o.y || 0), s: (c.s ?? 1) * (o.s ?? 1), r: (c.r || 0) + (o.r || 0) }; }
function backgrounds(t) {
  LAYERS = [];
  const list = TL.bgs, i = bgAt(t);
  const nx = list[i + 1];
  // a transition is centred on the next background's t0
  const inTr = nx && t > nx.t0 - (nx.dur ?? 0.9) / 2;
  const cur = list[i], k = t - cur.t0;
  if (!inTr) { drawBg(cur.id, k + 3, cam(cur)); dim(cur.dim); return; }
  const d = nx.dur ?? 0.9, p = clamp((t - (nx.t0 - d / 2)) / d), kn = t - nx.t0 + 3;
  const tr = nx.tr || "blur";
  if (tr === "glide") {
    const c0 = cur.cam || {}, c1 = nx.cam || {}, q = eIO(p), L = (key, d) => lerp(c0[key] ?? d, c1[key] ?? d, q);
    const o = { x: L("x", 0), y: L("y", 0), s: L("s", 1), r: L("r", 0), blur: (nx.focus ?? 0.55) * Math.sin(Math.PI * p) };
    if (nx.id === cur.id) drawBg(cur.id, k + 3, o);
    else { drawBg(cur.id, k + 3, o); drawBg(nx.id, kn, { ...o, a: sine(p) }); }
  } else if (tr === "blur") {
    drawBg(cur.id, k + 3, cam(cur, { blur: sine(p * 1.6), s: 1 + 0.1 * eIn(p) }));
    drawBg(nx.id, kn, cam(nx, { a: sine((p - 0.3) / 0.7), blur: 1 - sine((p - 0.3) / 0.7), s: 1.12 - 0.12 * eOut(p) }));
  } else if (tr === "push") {
    drawBg(cur.id, k + 3, cam(cur, { y: -H * 0.42 * eIO(p), blur: p, a: 1 - 0.5 * p, free: true }));
    drawBg(nx.id, kn, cam(nx, { y: H * 0.42 * (1 - eIO(p)), blur: 1 - p, a: sine(p * 1.3), free: true }));
  } else if (tr === "iris") {
    drawBg(cur.id, k + 3, cam(cur, { blur: p * 0.6, s: 1 + 0.06 * p }));
    // draw the next background into a temp canvas, then mask it with a soft-edged growing circle
    const tmp = TMP.getContext("2d"); tmp.save(); tmp.clearRect(0, 0, W, H);
    drawInto(tmp, () => drawBg(nx.id, kn, cam(nx, { blur: (1 - p) * 0.7, s: 1.06 - 0.06 * p, a: 1 })));
    LAYERS[LAYERS.length - 1].a = eIO(p);
    const r = eIO(p) * 1300 + 1, gr = tmp.createRadialGradient(CX, CY, r * 0.55, CX, CY, r);
    gr.addColorStop(0, "rgba(0,0,0,1)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    tmp.globalCompositeOperation = "destination-in"; tmp.fillStyle = gr; tmp.fillRect(0, 0, W, H); tmp.restore();
    g.drawImage(TMP, 0, 0);
  } else if (tr === "leak") {
    const second = p > 0.5;
    drawBg(second ? nx.id : cur.id, second ? kn : k + 3, cam(second ? nx : cur, { blur: 1 - Math.abs(p - 0.5) * 2, s: 1.04 }));
    const a = Math.sin(Math.PI * p);
    g.save(); g.globalCompositeOperation = "screen";
    const gr = g.createRadialGradient(lerp(-200, W + 200, p), lerp(400, 1400, p), 50, lerp(-200, W + 200, p), lerp(400, 1400, p), 1300);
    gr.addColorStop(0, `rgba(255,236,200,${0.95 * a})`); gr.addColorStop(0.45, `rgba(255,170,90,${0.45 * a})`); gr.addColorStop(1, "rgba(255,120,40,0)");
    g.fillStyle = gr; g.fillRect(0, 0, W, H); g.restore();
  } else {
    drawBg(cur.id, k + 3, cam(cur)); drawBg(nx.id, kn, cam(nx, { a: sine(p) }));
  }
  dim(lerp(cur.dim ?? 0.3, nx.dim ?? 0.3, sine(p)));
}
const TMP = document.createElement("canvas"); TMP.width = W; TMP.height = H;
function drawInto(ctx, fn) { const keep = g; g = ctx; try { fn(); } finally { g = keep; } }

let DIM_NOW = 0.3;
function dim(a = 0.3) {
  DIM_NOW = a;
  g.save();
  const gr = g.createLinearGradient(0, 0, 0, H);
  const c = TL.dim_rgb || "0,0,0";   // a warm dim colour keeps bright images rich instead of muddy
  gr.addColorStop(0, `rgba(${c},${a + 0.22})`); gr.addColorStop(0.35, `rgba(${c},${a})`); gr.addColorStop(0.7, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},${a + 0.3})`);
  g.fillStyle = gr; g.fillRect(0, 0, W, H); g.restore();
}

// ---------------------------------------------------------------- glass
function glass(x, y, w, h, r, o = {}) {
  const a = o.a ?? 1; if (a <= 0.003) return;
  g.save(); g.globalAlpha *= a;
  // soft shadow
  g.save(); g.shadowColor = "rgba(0,0,0,0.28)"; g.shadowBlur = 60; g.shadowOffsetY = 24; g.fillStyle = "rgba(0,0,0,0.01)";
  g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, r); g.fill(); g.restore();
  // frosted: the blurred background behind the panel
  g.save(); g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, r); g.clip();
  // the frosted copy lives in screen space, whatever transform the panel itself is drawn with
  const m = g.getTransform(); g.setTransform(1, 0, 0, 1, 0, 0);
  for (const L of LAYERS) { const b = BG[L.id]; g.save(); g.globalAlpha *= L.a; g.translate(L.tf.x, L.tf.y); g.rotate(L.tf.r); g.scale(L.tf.s, L.tf.s); g.drawImage(b.soft, -BW / 2, -BH / 2); g.restore(); }
  g.fillStyle = `rgba(${TL.dim_rgb || "0,0,0"},${DIM_NOW * 0.7})`; g.fillRect(0, 0, W, H);
  g.setTransform(m);
  g.fillStyle = `rgba(255,255,255,${o.tint ?? 0.12})`; g.fillRect(x - w / 2, y - h / 2, w, h);
  const sh = g.createLinearGradient(x - w / 2, y - h / 2, x + w / 2, y + h / 2);
  sh.addColorStop(0, "rgba(255,255,255,0.18)"); sh.addColorStop(0.45, "rgba(255,255,255,0.02)"); sh.addColorStop(1, "rgba(255,255,255,0.06)");
  g.fillStyle = sh; g.fillRect(x - w / 2, y - h / 2, w, h);
  if (o.fill) { g.fillStyle = `rgba(255,255,255,${o.fill})`; g.fillRect(x - w / 2, y - h / 2, w, h); }
  g.restore();
  g.beginPath(); g.roundRect(x - w / 2 + 0.75, y - h / 2 + 0.75, w - 1.5, h - 1.5, r);
  const bd = g.createLinearGradient(0, y - h / 2, 0, y + h / 2); bd.addColorStop(0, "rgba(255,255,255,0.6)"); bd.addColorStop(1, "rgba(255,255,255,0.18)");
  g.strokeStyle = bd; g.lineWidth = 1.5; g.stroke();
  g.restore();
}
function line(x0, y0, x1, y1, w = 2, a = 1) { if (a <= 0.003) return; g.save(); g.globalAlpha *= a; g.strokeStyle = WHITE; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.restore(); }
function ring(x, y, r, w = 2, a = 1) { if (a <= 0.003) return; g.save(); g.globalAlpha *= a; g.strokeStyle = WHITE; g.lineWidth = w; g.beginPath(); g.arc(x, y, Math.max(0.1, r), 0, 7); g.stroke(); g.restore(); }
function dot(x, y, r, a = 1, glow = 0) { if (a <= 0.003 || r <= 0.05) return; g.save(); g.globalAlpha *= a; g.fillStyle = WHITE; if (glow) { g.shadowColor = "rgba(255,255,255,0.95)"; g.shadowBlur = glow; } g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore(); }
function star4(x, y, r, a = 1) { if (a <= 0.003) return; g.save(); g.globalAlpha *= a; g.fillStyle = WHITE; g.shadowColor = "#fff"; g.shadowBlur = 18; g.translate(x, y); g.beginPath(); for (let j = 0; j < 8; j++) { const rr = j % 2 ? r * 0.18 : r, an = (j / 8) * Math.PI * 2 - Math.PI / 2; j ? g.lineTo(Math.cos(an) * rr, Math.sin(an) * rr) : g.moveTo(Math.cos(an) * rr, Math.sin(an) * rr); } g.closePath(); g.fill(); g.restore(); }
function wave(x, y, w, h, n, t, prog = 1, seed = 1, a = 1) {   // waveform bars, the played part bright
  const bw = w / n;
  for (let i = 0; i < n; i++) {
    const v = 0.25 + 0.75 * Math.abs(Math.sin(i * 0.55 + seed) * Math.cos(i * 0.21 + seed * 2));
    const bh = Math.max(4, v * h), lit = i / n <= prog;
    g.save(); g.globalAlpha *= a * (lit ? 1 : 0.35); g.fillStyle = WHITE; g.beginPath(); g.roundRect(x + i * bw + bw * 0.2, y - bh / 2, bw * 0.6, bh, bw * 0.3); g.fill(); g.restore();
  }
}

// ---------------------------------------------------------------- chrome: handle, now playing, grain
function chrome(t) {
  const a = 0.9 * clamp(t / 0.3 + 1) * sine((TL.dur - 0.3 - t) / 0.4);
  brandMark(72, 262, a);
  text("SOUND FX", W - 72, 262, 26, { align: "right", weight: 600, alpha: a * 0.85, spacing: 6 });
  nowPlaying(t);
}
// the parent-brand watermark, the same on every page: "by" in serif italic, "ideabro" in Inter
function brandMark(x, y, a = 1, size = 30) {
  const wb = width("by", size * 1.2, SERIF, 400, true);
  text("by", x, y - 1, size * 1.2, { font: SERIF, italic: true, align: "left", alpha: a * 0.8 });
  text(TL.brand || "ideabro", x + wb + size * 0.3, y, size, { align: "left", weight: 600, alpha: a, spacing: 0.3 });
}
function nowPlaying(t) {
  let live = null;
  for (const e of TL.events) { if (e.hide_label) continue; const t0 = e.start - 0.05, t1 = e.start + Math.max(Math.min(e.len, 1.6), 0.9); if (t >= t0 && t <= t1 && (!live || e.start > live.start)) live = e; }
  if (!live) return;
  const t0 = live.start - 0.05, t1 = live.start + Math.max(Math.min(live.len, 1.6), 0.9);
  const k = sine((t - t0) / 0.16) * sine((t1 - t) / 0.22);
  const name = live.label, pack = live.pack_title;
  const wn = width(name, 32, SANS, 600), wp = width(pack, 25, SANS, 400), w = 96 + wn + 22 + wp + 44, h = 84, y = 1488 + (1 - k) * 18;
  glass(CX, y, w, h, 42, { a: k, tint: 0.14 });
  g.save(); g.globalAlpha *= k;
  const x0 = CX - w / 2 + 40, lv = level(t);
  for (let i = 0; i < 3; i++) { const bh = 10 + 26 * clamp(lv * (0.7 + 0.5 * Math.sin(t * 17 + i * 2.1))); g.fillStyle = WHITE; g.beginPath(); g.roundRect(x0 + i * 12, y - bh / 2, 6, bh, 3); g.fill(); }
  text(name, x0 + 56, y + 1, 32, { align: "left", weight: 600, shadow: false });
  text(pack, x0 + 56 + wn + 22, y + 2, 25, { align: "left", alpha: 0.7, shadow: false });
  g.restore();
}
function makeGrain() {
  const r = rng(7);
  for (let k = 0; k < 8; k++) {
    const c = document.createElement("canvas"); c.width = 400; c.height = 712; const x = c.getContext("2d");
    const im = x.createImageData(c.width, c.height);
    for (let i = 0; i < im.data.length; i += 4) { const v = 128 + (r() + r() + r() - 1.5) * 150; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
    x.putImageData(im, 0, 0); GRAIN.push(c);
  }
}
function grain(t) {
  const f = Math.floor(t * 24), c = GRAIN[f % GRAIN.length], ox = -hash(f, 3) * 80, oy = -hash(f, 5) * 140;
  g.save(); g.globalCompositeOperation = "overlay"; g.globalAlpha = TL.grain ?? 0.34; g.imageSmoothingEnabled = true;
  g.drawImage(c, ox, oy, W * 1.08 + 80, H * 1.08 + 140); g.restore();
  // vignette
  g.save(); const vg = g.createRadialGradient(CX, CY, 420, CX, CY, 1250); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,0.5)");
  g.fillStyle = vg; g.fillRect(0, 0, W, H); g.restore();
  // a few specks of dust
  for (let i = 0; i < 3; i++) if (hash(f, i + 9) > 0.6) dot(hash(f, i + 11) * W, hash(f, i + 13) * H, 1 + hash(f, i) * 1.6, 0.35);
}

// ---------------------------------------------------------------- end card shared by the reels
function endCard(t, keys) {
  const ub = U(keys.bloom, t);
  if (ub < -0.2) return;
  const k = sine((ub - 0.35) / 0.7);
  g.save(); g.globalAlpha *= k;
  text("SOUND", CX - 8, CY - 150, 210, { font: SERIF, glow: 0.35 * Math.exp(-Math.max(0, ub - 0.6) / 0.8), blur: (1 - k) * 18 });
  text("FX", CX + 4, CY + 20, 210, { font: SERIF, italic: true, glow: 0.35 * Math.exp(-Math.max(0, ub - 0.6) / 0.8), blur: (1 - k) * 18 });
  g.restore();
  if (ub > 0.55) ring(CX, CY - 60, 80 + eOut((ub - 0.55) / 1.4) * 520, 1.5, 0.6 * (1 - clamp((ub - 0.55) / 1.4)));
  reveal([{ s: `${TL.total_sounds} sounds` }, { s: "·" }, { s: `${TL.total_packs} packs` }], CX, CY + 150, 50, E(keys.stats).hit, t, { font: SANS, weight: 500, rise: 14 });
  reveal([{ s: "WAV + MP3" }, { s: "·" }, { s: "royalty-free" }], CX, CY + 214, 34, E(keys.stats).hit + 0.5, t, { font: SANS, weight: 400, rise: 10, alpha: 0.75 });
  const uc = U(keys.cta, t);
  if (uc >= -0.05) { const s = back(uc / 0.35, 1.8); g.save(); g.translate(CX, CY + 330); g.scale(s, s); glass(0, 0, 400, 104, 52, { tint: 0.22, fill: 0.78 }); text(TL.cta, 0, 2, 40, { weight: 600, color: "#111", shadow: false }); g.restore(); }
  const uf = U(keys.follow, t);
  if (uf >= -0.3) {
    const a = sine((uf + 0.3) / 0.3), on = uf >= 0, press = on ? 1 - 0.05 * Math.exp(-uf / 0.08) : 1;
    g.save(); g.globalAlpha *= a; g.translate(CX, CY + 452); g.scale(press, press);
    const name = TL.brand || "ideabro", label = on && uf > 0.12 ? "Following" : "Follow", wl = width(name, 30, SANS, 600) + width(label, 30, SANS, 600) + 160;
    glass(0, 0, wl, 80, 40, { tint: 0.14, fill: on && uf > 0.12 ? 0.0 : 0.0 });
    glass(-wl / 2 + 44, 0, 48, 48, 24, { tint: 0.35 }); text("i", -wl / 2 + 44, 1, 28, { font: SERIF, italic: true, shadow: false });
    text(name, -wl / 2 + 80, 1, 30, { align: "left", weight: 600, shadow: false });
    const bx = wl / 2 - 40 - width(label, 30, SANS, 600) / 2;
    text(label, bx, 1, 30, { weight: 600, shadow: false, alpha: on && uf > 0.12 ? 0.7 : 1 });
    g.restore();
  }
}

// ---------------------------------------------------------------- frame
function renderAt(t) {
  if (!TL) return;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.filter = "none";
  g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
  backgrounds(t);
  for (const sc of TL.scenes) {
    const a = (sc.t0 <= 0 ? 1 : sine((t - sc.t0) / 0.35)) * (sc.t1 >= TL.dur ? 1 : sine((sc.t1 - t) / 0.35));
    if (a <= 0.003) continue;
    g.save(); g.globalAlpha = a; window.SC[sc.key](t, sc); g.restore();
  }
  chrome(t);
  grain(t);
  const end = sine((TL.dur - t) / 0.6);
  if (end < 1) { g.globalAlpha = 1 - end; g.fillStyle = "#000"; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
}

window.init = async (tl, m, handle) => {
  TL = tl; M = m; TL.handle = handle || "by ideabro"; for (const e of TL.events) EV[e.key] = e;
  const ids = [...new Set(TL.bgs.map((b) => b.id))];
  await Promise.all(ids.map((id) => new Promise((res, rej) => { const im = new Image(); im.onload = () => { IMG[id] = im; prepBg(id, im); res(); }; im.onerror = rej; im.src = `bg/${id}.jpg`; })));
  makeGrain();
};
window.renderAt = renderAt;
window.stageReady = Promise.all([document.fonts.load("400 40px ISerif"), document.fonts.load("italic 400 40px ISerif"), document.fonts.load("500 40px InterV")]).then(() => document.fonts.ready);
