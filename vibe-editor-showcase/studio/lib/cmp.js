// helpers for comparison templates (studio/compare/*.html). Include after the page markup:
//   <link rel="stylesheet" href="../lib/fonts.css"> ... <script src="../lib/cmp.js"></script><script>/* template */</script>
// Globals: C (= window.CFG), FPS, I, O, D, T, P (palette), X (texts), clamp prog lerp ease* spring fx vis $ $id rng
//   reelT(t)            reel time (t - I) clamped to the edit
//   await setVideo(img, "ed" | "raw", reelTime)   puts the right 720x1280 frame in an <img>
//   define window.renderAt = async (t) => { ...; await setVideo(...) } in the template
"use strict";
const C = window.CFG, FPS = C.fps, I = C.I, O = C.O, D = C.D, T = C.T, P = C.palette || {}, X = C.texts || {};
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const prog = (t, t0, d) => clamp((t - t0) / d);
const lerp = (a, b, p) => a + (b - a) * p;
const oCubic = p => 1 - Math.pow(1 - p, 3), oQuint = p => 1 - Math.pow(1 - p, 5), oExpo = p => p >= 1 ? 1 : 1 - Math.pow(2, -10 * p);
const iCubic = p => p * p * p, ioCubic = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
const ioQuint = p => p < .5 ? 16 * p ** 5 : 1 - Math.pow(-2 * p + 2, 5) / 2, ioSine = p => -(Math.cos(Math.PI * p) - 1) / 2;
const oBack = (p, s = 1.7) => { p = p - 1; return p * p * ((s + 1) * p + s) + 1; };
function spring(s, z = 0.7, w = 13) { if (s <= 0) return 0; const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * s) * (Math.cos(wd * s) + (z * w / wd) * Math.sin(wd * s)); }
function fx(el, op, blur = 0, tf) { el.style.opacity = (+op).toFixed(4); el.style.filter = blur > 0.1 ? `blur(${blur.toFixed(2)}px)` : "none"; if (tf !== undefined) el.style.transform = tf; }
function vis(el, on, disp = "block") { el.style.display = on ? disp : "none"; return on; }
const $ = (h) => { const d = document.createElement("div"); d.innerHTML = h.trim(); return d.firstElementChild; };
const $id = (i) => document.getElementById(i);
function rng(seed) { let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const reelT = (t) => clamp(t - I, 0, D - 1 / FPS);
async function setVideo(img, which, r) {
  const k = Math.min(Math.round(D * FPS) - 1, Math.max(0, Math.round(r * FPS)));
  const src = `${C.frames}/${which}/${String(k + 1).padStart(5, "0")}.jpg`;
  if (img.dataset.src !== src) { img.src = src; img.dataset.src = src; await img.decode().catch(() => {}); }
}
window.ready = new Promise(res => document.addEventListener("DOMContentLoaded", async () => {
  await Promise.all((window.FONTS || []).map(f => document.fonts.load(f).catch(() => {})));
  await document.fonts.ready; res();
}));
