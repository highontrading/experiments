// studio runtime: one style page = this file + the style's own script. Renders any frame on its own (frames are
// rendered in parallel and out of order), so every animation must be a pure function of time t.
//
// Page skeleton (copy from studio/styles/_template/style.html):
//   <div id="frame"><div id="BG"></div><div id="scene"><div id="vid"></div><canvas id="cb"></canvas><div id="IB"></div>
//   <img id="CUT"><canvas id="cf"></canvas><div id="IF"></div></div><div id="TOP"></div></div>
//
// Globals for style code:
//   S (story), FPS, D, T, M (moments), W (words [{i,text,t,e}]), HEAD [headX, headTop, headWidth, chinY] this frame,
//   F (frame index), UPD (push fn(t, f) to run every frame), cb / cf (2D contexts, cleared each frame; cb is
//   behind the person when the cut-out is on, cf in front), IB / IF / TOP / BG (DOM layers), CUT (cut-out img)
//   STYLE hooks (all optional):
//     STYLE.fonts      ["700 40px Anton-Regular", ...] font specs to load before rendering
//     STYLE.needCut(t) -> bool   show the person cut-out (things in IB/cb then pass behind them)
//     STYLE.cutFx(t, f) -> {filter, opacity}   e.g. white sticker outline: "drop-shadow(0 0 0 #fff) ..."
//     STYLE.videoFx(t, f) -> {filter}          a grade on the footage only (keep it subtle)
//     STYLE.sceneFx(t, f) -> {transform, clip, radius, filter, opacity}  move/shrink the whole scene (footage +
//                     IB/IF graphics) e.g. into a card; transform-origin is 0 0. (filter/opacity on the scene
//                     break backdrop-filter inside it.)
//   helpers: clamp prog lerp mix ease* spring fx vis $ $id rng chunks wordAt fmtTC
"use strict";
const S = window.CFG, FPS = S.fps, D = S.D, T = S.T, M = S.M, W = S.words;
const STYLE = window.STYLE || (window.STYLE = {});
const UPD = [];
let HEAD = [540, 600, 200, 920], F = 0;

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const prog = (t, t0, d) => clamp((t - t0) / d);
const lerp = (a, b, p) => a + (b - a) * p;
const mix = (A, B, p) => { const o = {}; for (const k in A) o[k] = typeof A[k] === "number" ? lerp(A[k], B[k], p) : (p < .5 ? A[k] : B[k]); return o; };
const easeLin = p => p;
const oQuad = p => 1 - (1 - p) * (1 - p), oCubic = p => 1 - Math.pow(1 - p, 3), oQuint = p => 1 - Math.pow(1 - p, 5), oExpo = p => p >= 1 ? 1 : 1 - Math.pow(2, -10 * p);
const iCubic = p => p * p * p, iQuint = p => p ** 5, iExpo = p => p <= 0 ? 0 : Math.pow(2, 10 * p - 10);
const ioCubic = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
const ioQuint = p => p < .5 ? 16 * p ** 5 : 1 - Math.pow(-2 * p + 2, 5) / 2;
const ioSine = p => -(Math.cos(Math.PI * p) - 1) / 2;
const oBack = (p, s = 1.7) => { p = p - 1; return p * p * ((s + 1) * p + s) + 1; };
// damped spring 0 -> 1 (overshoots); s = seconds since start, z = damping (0.3 bouncy .. 0.9 calm), w = speed
function spring(s, z = 0.7, w = 13) { if (s <= 0) return 0; const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * s) * (Math.cos(wd * s) + (z * w / wd) * Math.sin(wd * s)); }
// set opacity / blur / transform in one go
function fx(el, op, blur = 0, tf) { el.style.opacity = (+op).toFixed(4); el.style.filter = blur > 0.1 ? `blur(${blur.toFixed(2)}px)` : "none"; if (tf !== undefined) el.style.transform = tf; }
function vis(el, on, disp = "block") { el.style.display = on ? disp : "none"; return on; }
const $ = (h) => { const d = document.createElement("div"); d.innerHTML = h.trim(); return d.firstElementChild; };
const $id = (i) => document.getElementById(i);
// seeded random: const r = rng(7); r() -> [0,1)
function rng(seed) { let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
// words -> caption phrases. opts: maxWords (4), maxChars (22), gap (0.32 s pause breaks a phrase), from/to (times)
function chunks(opts = {}) {
  const mw = opts.maxWords || 4, mc = opts.maxChars || 22, gap = opts.gap ?? 0.32, from = opts.from ?? -1, to = opts.to ?? 1e9;
  const out = []; let cur = [];
  const flush = () => { if (cur.length) out.push({ words: cur, t: cur[0].t, e: cur[cur.length - 1].e, text: cur.map(w => w.text).join(" ") }); cur = []; };
  W.filter(w => w.t >= from && w.t < to).forEach((w, k, arr) => {
    const len = cur.map(x => x.text).join(" ").length + w.text.length + 1;
    if (cur.length && (cur.length >= mw || len > mc || w.t - cur[cur.length - 1].e > gap)) flush();
    cur.push(w);
    if (/[.,!?]$/.test(w.text) && (opts.punct ?? true)) flush();
  });
  flush();
  return out;
}
// the word being spoken at t (or the last one started), and its index in W
function wordAt(t) { let k = -1; for (let i = 0; i < W.length; i++) if (W[i].t <= t + 0.02) k = i; return k; }
const fmtTC = (t) => { const f = Math.floor(t * FPS); return `00:00:${String(Math.floor(f / FPS)).padStart(2, "0")}:${String(f % FPS).padStart(2, "0")}`; };
const pad5 = (n) => String(n).padStart(5, "0");

// ---------------------------------------------------------------- layers
const VID = $id("vid"), SCENE = $id("scene"), IB = $id("IB"), IF = $id("IF"), TOP = $id("TOP"), BG = $id("BG"), CUT = $id("CUT");
const cb = $id("cb").getContext("2d"), cf = $id("cf").getContext("2d");
$id("cb").width = $id("cf").width = 1080; $id("cb").height = $id("cf").height = 1920;
const _VL = [0, 1].map(() => { const im = document.createElement("img"); im.className = "v"; VID.appendChild(im); return im; });
const CUTSET = new Set(S.cutset || []);
const domLayer = (ly) => (ly.length > 1 && ly[1][1] >= 0.5) ? ly[1] : ly[0];
async function setSrc(im, src) { if (im.dataset.src !== src) { im.src = src; im.dataset.src = src; await im.decode().catch(() => {}); } }
async function setLayer(im, ly) {
  if (!ly) { im.style.display = "none"; return; }
  im.style.display = "block"; await setSrc(im, `${S.src}/${pad5(ly[0])}.jpg`);
  im.style.opacity = ly[1]; im.style.transform = `matrix(${ly[2]},0,0,${ly[2]},${ly[3]},${ly[4]})`;
  im.style.filter = ly[5] > 0.1 ? `blur(${ly[5]}px)` : "none";
}
window.renderAt = async (t) => {
  F = Math.min(S.N - 1, Math.max(0, Math.round(t * FPS)));
  const ly = S.frames[F], d = domLayer(ly);
  HEAD = S.heads[F];
  const jobs = [setLayer(_VL[0], ly[0]), setLayer(_VL[1], ly[1])];
  const sc = STYLE.sceneFx ? STYLE.sceneFx(t, F) || {} : {};
  SCENE.style.transform = sc.transform || "none"; SCENE.style.clipPath = sc.clip || "none";
  SCENE.style.borderRadius = sc.radius ? sc.radius + "px" : "0"; SCENE.style.filter = sc.filter || "none";
  SCENE.style.opacity = sc.opacity ?? 1;
  const vf = STYLE.videoFx ? STYLE.videoFx(t, F) || {} : {};
  VID.style.filter = vf.filter || "none";
  const needCut = !!(STYLE.needCut && STYLE.needCut(t, F)) && CUTSET.has(d[0]);
  vis(CUT, needCut);
  if (needCut) {
    jobs.push(setSrc(CUT, `${S.cut}/${pad5(d[0])}.png`));
    CUT.style.transform = `matrix(${d[2] * 2},0,0,${d[2] * 2},${d[3]},${d[4]})`;
    const cx = STYLE.cutFx ? STYLE.cutFx(t, F) || {} : {};
    CUT.style.filter = (cx.filter || "") + (vf.filter ? " " + vf.filter : "") || "none"; CUT.style.opacity = cx.opacity ?? 1;
  }
  await Promise.all(jobs);
  cb.setTransform(1, 0, 0, 1, 0, 0); cf.setTransform(1, 0, 0, 1, 0, 0);
  cb.clearRect(0, 0, 1080, 1920); cf.clearRect(0, 0, 1080, 1920);
  for (const u of UPD) u(t, F);
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
};
window.ready = new Promise(res => document.addEventListener("DOMContentLoaded", async () => {
  await Promise.all((STYLE.fonts || []).map(f => document.fonts.load(f).catch(() => {})));
  await document.fonts.ready; res();
}));
