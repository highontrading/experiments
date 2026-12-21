// VIBE FX runtime (unified: runs every pack, in reels and in edit mode on any footage). One reel page = theme.css + this file + one script per effect (effects/<id>.js).
// Frames are rendered in parallel and out of order: every effect must be a PURE FUNCTION OF TIME.
// No state kept between frames, no Math.random() (use rng(seed)), no CSS transitions/animations.
//
// ---------------------------------------------------------------------------------------------
// Writing an effect (effects/<id>.js):
//
//   FX.def("rack-focus", {
//     name: "Rack Focus", cat: "camera",
//     desc: "One sentence: what the viewer sees.",
//     use:  "One sentence: when an editor should reach for it.",
//     needs: ["cut"],            // any of: cut (person cut-out), plate (empty set), head (head track)
//     pre: 0.08, post: 0.12,     // seconds rendered before t0 / after t1 (entry lead-in, exit overlap)
//     sfx: [["pv-whoosh", 0, -14], ["pv-thump", 0.42, -12, 0.2]],  // [sound, seconds after t0, dB, pan]
//     setup(L) { ... build DOM once into L.IB / L.IF / L.OV / L.TOP / L.BG; return anything (state) },
//     frame(k, L, st) { ... called every frame while active; set styles from k.* only },
//   });
//
// k (timing for this frame): t (reel time), ft (footage frame 0..359 shown now), lt (= t - t0), d (= t1 - t0), p (= lt / d, clamped 0..1),
//   t0, t1, idx (position in reel), env(inS, outS, inEase, outEase) -> 0..1 envelope (in at t0, out at t1),
//   inn(s, ease) -> 0..1 entrance progress over s seconds from t0, out(s, ease) -> 0..1 exit progress ending at t1
//   head [cx, top, halfW, chin] in world px this frame (footage frame), body [x0, y0, x1, y1]
//
// L (the layer API for this effect; containers are private to the effect and auto-hidden when inactive):
//   L.BG  div behind the footage (e.g. a new background: also call L.video({opacity: 0}) or L.cut())
//   L.IB  div + L.cb canvas: in front of the footage, BEHIND the person (use with L.cut(true))
//   L.IF  div + L.cf canvas: in front of the person (moves with camera)
//   L.OV  div above the world, not affected by camera (UI cards that must stay put)
//   L.TOP div above everything incl. HUD (full-screen takeovers; usually with L.hud(false))
//   L.cam({s, x, y, r, blur, ox, oy})  camera: scale s around (ox, oy) (default head centre), then translate x, y px,
//                                     rotate r deg, blur px. Multiple calls multiply/add.
//   L.foot(frame24)                    show another footage frame (0..359, 24 fps source): freeze, rewind, ramps
//   L.video({filter, opacity, hide, blur})  filter = grade on footage AND person cut-out; blur (px) = footage only
//   L.plate(on, filter)                show the empty set (aligned to the footage) with its own filter, e.g. "blur(14px)"
//   L.cut(on = true, {filter, opacity, transform})   show the person cut-out above IB
//   L.person(el, frame24 = current)    make el (a .person div) show the cut-out of a footage frame (clones etc.)
//   L.frameEl(el, frame24 = current)   make el show the full footage frame as a background image
//   L.hud(mode)                        "full" (default) | "min" (top row only) | false (hidden)
//   L.grade({grain, vignette})         0..1 multipliers
//   L.altUrl(bg, f)                    footage frame f on another backdrop (multi-background effects); in edit mode it is
//                                     the creator's own frame f, so those effects still work on any footage
//   L.wm(dark)                         reel watermark hint (no-op in edit mode)
//   L.srcUrl(f) (footage jpg) L.cutUrl(f) (person RGBA webp) L.maskUrl(f) (grey alpha png) L.plateUrl  raw urls (call L.need(url) for anything you set yourself)
//
// helpers: clamp prog lerp mix rng spring ease* (oCubic oQuint oExpo oBack ioCubic ioQuint ioSine iCubic iExpo)
//   $(html) -> element, el(tag, cls, parent, html), fx(el, opacity, blurPx, transform), vis(el, on)
//   txt(el, s), fmt(n, digits), splitChars(el, text) -> [spans], W = 1080, H = 1920
// ---------------------------------------------------------------------------------------------
"use strict";
const CFG = window.CFG, FPS = CFG.fps, T = CFG.T, W = 1080, H = 1920;
const SF = CFG.srcFps, SN1 = CFG.srcN - 1;   // footage frame rate + last footage frame (reel: 24 / 359)
const EDIT = CFG.mode === "edit";           // inside Vibe Editor: no HUD, no grain/vignette, per-use params
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const prog = (t, t0, d) => clamp((t - t0) / d);
const lerp = (a, b, p) => a + (b - a) * p;
const mix = (A, B, p) => A.map((a, i) => lerp(a, B[i], p));
const easeLin = p => p;
const oQuad = p => 1 - (1 - p) * (1 - p), oCubic = p => 1 - Math.pow(1 - p, 3), oQuart = p => 1 - Math.pow(1 - p, 4),
  oQuint = p => 1 - Math.pow(1 - p, 5), oExpo = p => p >= 1 ? 1 : 1 - Math.pow(2, -10 * p);
const iQuad = p => p * p, iCubic = p => p * p * p, iQuint = p => p ** 5, iExpo = p => p <= 0 ? 0 : Math.pow(2, 10 * p - 10);
const ioCubic = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
const ioQuint = p => p < .5 ? 16 * p ** 5 : 1 - Math.pow(-2 * p + 2, 5) / 2;
const ioSine = p => -(Math.cos(Math.PI * p) - 1) / 2;
const ioExpo = p => p <= 0 ? 0 : p >= 1 ? 1 : p < .5 ? Math.pow(2, 20 * p - 10) / 2 : (2 - Math.pow(2, -20 * p + 10)) / 2;
const oBack = (p, s = 1.7) => { p = p - 1; return p * p * ((s + 1) * p + s) + 1; };
// damped spring 0 -> 1 over seconds s (overshoots). z damping (0.35 bouncy .. 0.9 calm), w speed
function spring(s, z = 0.7, w = 14) { if (s <= 0) return 0; const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * s) * (Math.cos(wd * s) + (z * w / wd) * Math.sin(wd * s)); }
function rng(seed) { let s = Math.floor(seed) % 2147483647; if (s <= 0) s += 2147483646; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const $ = (h) => { const d = document.createElement("div"); d.innerHTML = h.trim(); return d.firstElementChild; };
function el(tag, cls, parent, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; if (parent) parent.appendChild(e); return e; }
function fx(e, op, blur = 0, tf) { e.style.opacity = (+op).toFixed(4); e.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : "none"; if (tf !== undefined) e.style.transform = tf; }
function vis(e, on, disp = "block") { e.style.display = on ? disp : "none"; return on; }
function txt(e, s) { if (e.textContent !== s) e.textContent = s; }
const fmt = (n, d = 0) => Number(n).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
function splitChars(e, text) { e.innerHTML = ""; return [...text].map(c => { const s = el("span", "", e); s.textContent = c === " " ? " " : c; s.style.display = "inline-block"; return s; }); }
const pad5 = (n) => String(n).padStart(5, "0");

// ---------------------------------------------------------------- layers
const ids = (i) => document.getElementById(i);
const WORLD = ids("world"), BGL = ids("bgL"), VID = ids("vid"), IBL = ids("IB"), CUTL = ids("cut"), IFL = ids("IF"),
  OVL = ids("OV"), TOPL = ids("TOP"), HUD = ids("HUD");
const CB = ids("cb"), CF = ids("cf"), GRAIN = ids("grain");
[CB, CF, GRAIN].forEach(c => { c.width = W; c.height = H; });
const cb = CB.getContext("2d"), cf = CF.getContext("2d");
const VIMG = el("img", "", VID), PLATE = el("img", "", BGL);
const CUTEL = el("div", "person", CUTL);
const TRACK = CFG.track.frames;   // array (reel) or {frame: row} (edit mode: only the frames the effects use)
const DEFTRACK = { head: [540, 560, 120, 860], body: [300, 560, 780, 1920] };
const trackAt = (f) => TRACK[clamp(Math.round(f), 0, SN1)] || TRACK[nearest(f)] || DEFTRACK;
let TKEYS = null;
function nearest(f) { if (Array.isArray(TRACK)) return clamp(Math.round(f), 0, TRACK.length - 1);
  TKEYS = TKEYS || Object.keys(TRACK).map(Number).sort((a, b) => a - b); let best = TKEYS[0];
  for (const x of TKEYS) if (Math.abs(x - f) < Math.abs(best - f)) best = x; return best; }
// CFG.map (optional): timeline frame -> file number, so a clip can be entered at any point and restarted under a full-frame beat
const cf5 = (f) => { f = clamp(Math.round(f), 0, SN1); return pad5((CFG.map ? CFG.map[f] : f) + 1); };
const USED = new Set();   // probe mode: footage frames asked for (s:<f> full frame, c:<f> cut-out)
const srcUrl = (f) => (USED.add("s:" + cf5(f)), `${CFG.src}/${cf5(f)}.jpg`),
  maskUrl = (f) => (USED.add("c:" + cf5(f)), `${CFG.mask}/${cf5(f)}.png`),
  cutUrl = (f) => (USED.add("c:" + cf5(f)), `${CFG.cut}/${cf5(f)}.webp`);   // person with alpha (pre-composited: CSS masks are unreliable)
const footAt = (t) => clamp(Math.floor(t * CFG.srcFps + 1e-6), 0, CFG.srcN - 1);

// ---------------------------------------------------------------- registry
const DEFS = {};
const FX = { def(id, d) { d.id = id; DEFS[id] = d; } };
window.FX = FX;
window.FX_META = () => Object.fromEntries(Object.values(DEFS).map(d => [d.id, { name: d.name, cat: d.cat, desc: d.desc || "", use: d.use || "",
  needs: d.needs || [], sfx: d.sfx || [], params: d.params || {}, pre: d.pre ?? 0.06, post: d.post ?? 0.08, dur: d.dur ?? 1.2 }]));

let R;            // per-frame state
let NEED = [];    // urls to have decoded before the screenshot
let BGCHG = false;   // a CSS background image changed this frame: give the compositor an extra frame to paint it
const loaded = new Map();
function need(u) { NEED.push(u); }
async function decodeAll() {
  await Promise.all([...new Set(NEED)].map(u => { if (loaded.has(u)) return loaded.get(u);
    const im = new Image(); im.src = u; const p = im.decode().catch(() => {}); loaded.set(u, p); return p; }));
}

function mkL(item) {
  const box = (parent, cls = "fx") => { const d = el("div", cls, parent); d.dataset.fx = item.id; return d; };
  const L = {
    BG: box(BGL), IB: box(IBL), IF: box(IFL), OV: box(OVL), TOP: box(TOPL),
    cb, cf, W, H, item,
    cam(o) { const c = R.cam; if (o.s) { c.s *= o.s; if (o.ox !== undefined) { c.ox = o.ox; c.oy = o.oy; } }
      c.x += o.x || 0; c.y += o.y || 0; c.r += o.r || 0; c.blur += o.blur || 0; },
    foot(f) { R.ft = clamp(Math.round(f), 0, CFG.srcN - 1); },
    video(o) { Object.assign(R.vid, o); },
    cut(on = true, o = {}) { R.cut.on = on; Object.assign(R.cut, o); },
    plate(on = true, filter = "") { R.plate = on; R.plateF = filter; },
    hud(m) { R.hud = m; },
    grade(o) { Object.assign(R.grade, o); },
    person(e, f) { f = f === undefined ? R.ft : f; const a = cutUrl(f); need(a);
      if (e.dataset.f != f) { e.style.backgroundImage = `url("${a}")`; e.dataset.f = f; BGCHG = true; } },
    frameEl(e, f) { f = f === undefined ? R.ft : f; const a = srcUrl(f); need(a);
      if (e.dataset.f != f) { e.style.backgroundImage = `url("${a}")`; e.style.backgroundSize = "100% 100%"; e.dataset.f = f; BGCHG = true; } },
    altUrl: (bg, f) => ((CFG.alt || {})[bg] && !EDIT) ? `${CFG.alt[bg]}/${cf5(f)}.jpg` : srcUrl(f),
    wm() {},
    srcUrl, maskUrl, cutUrl, plateUrl: CFG.plate, need,
    track: (f) => trackAt(f === undefined ? R.ft : f),
  };
  L.boxes = [L.BG, L.IB, L.IF, L.OV, L.TOP];
  return L;
}

// ---------------------------------------------------------------- reel + HUD
const ITEMS = CFG.reel.items;   // [{id, name, cat, t0, t1}]
let INST = [];   // built in window.ready, after every effect script has registered
function buildInst() { INST = ITEMS.map((it, i) => {
  const d = DEFS[it.id];
  if (!d) { console.error("missing effect", it.id); return null; }
  const L = mkL(it);
  let st = null;
  // per-use params (edit mode): the effect sees its defaults overridden by the item's params as this.params
  const dd = it.params ? Object.assign(Object.create(d), { params: Object.assign({}, d.params || {}, it.params) }) : d;
  try { st = dd.setup ? dd.setup.call(dd, L) : null; } catch (e) { console.error("setup", it.id, e); }
  return { it, d: dd, L, st, i };
}); }

const hudBar = ids("hudBar"), hudCount = ids("hudCount"), hudName = ids("hudName"), hudCat = ids("hudCat");
ITEMS.forEach(() => el("i", "", hudBar, "<b></b>"));
const BARS = [...hudBar.children].map(i => i.firstChild);
const NAMES = ITEMS.map(it => { const n = el("div", "nm", hudName); const w = it.name.split(" ");
  n.innerHTML = w.length > 1 ? `${w.slice(0, -1).join(" ")} <i>${w[w.length - 1]}</i>` : `<i>${it.name}</i>`; return n; });
const CATN = CFG.categories;
ids("hudBrand").innerHTML = `<span class="dot"></span>${CFG.brand || "VIBE FX"}`;

function hudUpdate(t, mode) {
  vis(HUD, mode !== false);
  if (mode === false) return;
  let cur = -1; ITEMS.forEach((it, i) => { if (t >= it.t0 - 0.04) cur = i; });
  BARS.forEach((b, i) => { const it = ITEMS[i]; const p = t >= it.t1 ? 1 : t < it.t0 ? 0 : (t - it.t0) / (it.t1 - it.t0);
    b.style.transform = `scaleX(${p.toFixed(4)})`; });
  const n = Math.max(cur, 0);
  hudCount.innerHTML = `VOL.${CFG.reel.vol} — <b>${String(n + 1).padStart(2, "0")}</b> / ${String(ITEMS.length).padStart(2, "0")}`;
  const full = mode !== "min";
  vis(hudName, full); vis(hudCat, full);
  NAMES.forEach((nm, i) => {
    const it = ITEMS[i]; const a = t - (i === 0 ? it.t0 : it.t0 + 0.07), b = t - (it.t1 - 0.05);
    if (!full || a < 0 || b > 0.14) { nm.style.display = "none"; return; }
    nm.style.display = "block";
    // masked vertical push: the new name rises in as the old one leaves upward
    const pin = oExpo(clamp(a / 0.4)), pout = iCubic(clamp(b / 0.12));
    const y = (1 - pin) * 118 - pout * 118;
    fx(nm, i === 0 ? Math.min(clamp(a / 0.12), 1 - pout) : 1, 0, `translateY(${y.toFixed(1)}px)`);
  });
  const it = ITEMS[n]; txt(hudCat, `${String(n + 1).padStart(2, "0")} · ${CATN[it.cat] || it.cat}`);
  const ca = clamp((t - it.t0) / 0.3); fx(hudCat, oCubic(ca) * (t > it.t1 - 0.06 ? 0 : 1), 0, `translateX(${((1 - oExpo(ca)) * -24).toFixed(1)}px)`);
}

// ---------------------------------------------------------------- grain
const GTILES = [0, 1, 2, 3].map(s => { const c = document.createElement("canvas"); c.width = c.height = 256;
  const g = c.getContext("2d"), im = g.createImageData(256, 256), r = rng(101 + s * 977);
  for (let i = 0; i < im.data.length; i += 4) { const v = 128 + (r() - .5) * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0); return c; });
const gctx = GRAIN.getContext("2d");
function drawGrain(F, amt) {
  gctx.clearRect(0, 0, W, H); if (amt <= 0) return;
  const tile = GTILES[F % 4], r = rng(F * 13 + 7), ox = Math.floor(r() * 256), oy = Math.floor(r() * 256);
  gctx.globalAlpha = 1; for (let y = -oy; y < H; y += 256) for (let x = -ox; x < W; x += 256) gctx.drawImage(tile, x, y);
  GRAIN.style.opacity = (0.2 * amt).toFixed(3);
}

// ---------------------------------------------------------------- frame
let F = 0;
window.renderAt = async (t) => {
  F = Math.round(t * FPS);
  NEED = [];
  R = { cam: { s: 1, x: 0, y: 0, r: 0, blur: 0, ox: null, oy: null }, ft: footAt(t),
        vid: { filter: "", opacity: 1, hide: false, blur: 0 }, plateF: "", cut: { on: false, filter: "", opacity: 1, transform: "" },
        plate: false, hud: "full", grade: { grain: 1, vignette: 1 } };
  const tr0 = trackAt(R.ft);
  cb.setTransform(1, 0, 0, 1, 0, 0); cf.setTransform(1, 0, 0, 1, 0, 0); cb.clearRect(0, 0, W, H); cf.clearRect(0, 0, W, H);
  cb.globalAlpha = cf.globalAlpha = 1; cb.globalCompositeOperation = cf.globalCompositeOperation = "source-over"; cb.filter = cf.filter = "none";
  for (const ins of INST) {
    if (!ins) continue;
    const { it, d, L } = ins, pre = d.pre ?? 0.06, post = d.post ?? 0.08;
    const on = t >= it.t0 - pre && t < it.t1 + post;
    L.boxes.forEach(b => { if ((b.style.display === "block") !== on) b.style.display = on ? "block" : "none"; });
    if (!on) continue;
    const dd = it.t1 - it.t0, lt = t - it.t0;
    const ft = R.ft, tr = trackAt(ft) || tr0;
    // CFG.steady: graphics hang off one fixed head / body position per item (the median over its window), never off
    // the live track, so they do not follow every nod. k.live has the moving track for things that must stick.
    if (CFG.steady && !ins.fixed) { const a = [], b = []; for (let q = footAt(it.t0); q <= footAt(it.t1); q += 3) { a.push(trackAt(q).head); b.push(trackAt(q).body); }
      const md = (r) => [0, 1, 2, 3].map(j => { const v = r.map(z => z[j]).sort((x, y) => x - y); return v[v.length >> 1]; }); ins.fixed = { head: md(a), body: md(b) }; }
    const k = { t, lt, d: dd, t0: it.t0, t1: it.t1, idx: ins.i, p: clamp(lt / dd), F, ft,
      head: ins.fixed ? ins.fixed.head : tr.head, body: ins.fixed ? ins.fixed.body : tr.body, live: tr.head,
      inn: (s, e = oCubic) => e(clamp(lt / s)),
      out: (s, e = iCubic) => e(clamp((t - (it.t1 - s)) / s)),
      env: (a = 0.22, b = 0.18, ea = oCubic, eb = iCubic) => Math.min(ea(clamp(lt / a)), 1 - eb(clamp((t - (it.t1 - b)) / b))) };
    try { d.frame(k, L, ins.st); } catch (e) { console.error("frame", it.id, e); }
  }
  // footage + plate + cut
  const fa = srcUrl(R.ft); need(fa);
  if (VIMG.dataset.u !== fa) { VIMG.src = fa; VIMG.dataset.u = fa; }
  VIMG.style.opacity = R.vid.hide ? 0 : R.vid.opacity; VIMG.style.filter = [R.vid.filter, R.vid.blur > 0.05 ? `blur(${R.vid.blur.toFixed(2)}px)` : ""].filter(Boolean).join(" ") || "none";
  vis(PLATE, R.plate); if (R.plate) { need(CFG.plate); if (!PLATE.src) PLATE.src = CFG.plate; PLATE.style.filter = [R.plateF, R.vid.filter].filter(Boolean).join(" ") || "none"; }
  vis(CUTL, R.cut.on);
  if (R.cut.on) {
    const a = cutUrl(R.ft); need(a);
    if (CUTEL.dataset.f != R.ft) { CUTEL.style.backgroundImage = `url("${a}")`; CUTEL.dataset.f = R.ft; BGCHG = true; }
    CUTEL.style.filter = [R.cut.filter, R.vid.filter].filter(Boolean).join(" ") || "none";
    CUTEL.style.opacity = R.cut.opacity; CUTEL.style.transform = R.cut.transform || "none";
  }
  // camera
  const c = R.cam, tr = trackAt(R.ft) || tr0, ox = c.ox ?? tr.head[0], oy = c.oy ?? (tr.head[1] + tr.head[3]) / 2;
  WORLD.style.transform = (c.s !== 1 || c.x || c.y || c.r)
    ? `translate(${(c.x + ox).toFixed(2)}px, ${(c.y + oy).toFixed(2)}px) rotate(${c.r.toFixed(3)}deg) scale(${c.s.toFixed(5)}) translate(${(-ox).toFixed(2)}px, ${(-oy).toFixed(2)}px)`
    : "none";
  WORLD.style.filter = c.blur > 0.05 ? `blur(${c.blur.toFixed(2)}px)` : "none";
  hudUpdate(t, EDIT ? false : R.hud);
  ids("grade").style.opacity = EDIT ? 0 : R.grade.vignette;
  drawGrain(F, EDIT ? 0 : R.grade.grain);
  if (window.PROBE) return;
  await decodeAll();
  // decode the elements actually on screen too (a separate Image warms the cache but the <img> can paint a frame late)
  await Promise.all([VIMG, PLATE].filter(e => e.src && e.style.display !== "none").map(e => e.decode().catch(() => {})));
  await document.fonts.ready;
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  if (BGCHG) { BGCHG = false; await new Promise(r => setTimeout(r, 30)); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); }
};
window.probeUsed = () => [...USED];
window.ready = (async () => {
  if (document.readyState === "loading") await new Promise(r => document.addEventListener("DOMContentLoaded", r));
  buildInst();
  await Promise.all(["400 96px Serif", "italic 400 96px Serif", "500 22px Mono", "700 22px Mono", "400 40px Fraunces",
    "italic 400 40px Fraunces", "400 40px DMSerif", "italic 400 40px DMSerif", "400 40px Hand", "400 40px Condensed",
    "400 40px SpaceMono", "700 40px SpaceMono", "800 40px 'Inter Display'", "600 40px Inter"]
    .map(f => document.fonts.load(f).catch(() => {})));
  await document.fonts.ready;
})();

// =============================================================================================
// MOTION FX kit (appended to the shared VIBE FX runtime: every helper is a pure function of its inputs)
//   hex2rgb(h) -> [r,g,b]   rgba(h, a) -> css   mixHex(a, b, p) -> hex   lighten(h, p) / darken(h, p)
//   seg(x, a, b) -> 0..1 progress of x through [a, b]       bell(p) -> 0..1..0 (sin)
//   mblur(el, sx, sy)  directional motion blur on any DOM element (SVG gaussian, per element, axis-aligned)
//   mblurRot(el, s, deg) motion blur along an angle: blur in a rotated frame (wrap el in a rotated parent first)
//   glow(h, k)  -> CSS drop-shadow chain for neon bloom (k = 0..1 strength)
//   MK.light(on) dark HUD ink for bright footage (reset every frame)
//   MK.svg(parent, w, h) -> <svg> element sized and positioned at 0,0
// =============================================================================================
const hex2rgb = (h) => { h = String(h).replace("#", ""); if (h.length === 3) h = [...h].map(c => c + c).join("");
  return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const rgba = (h, a) => { const [r, g, b] = hex2rgb(h); return `rgba(${r}, ${g}, ${b}, ${(+a).toFixed(3)})`; };
const toHex = (c) => "#" + c.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("").toUpperCase();
const mixHex = (a, b, p) => toHex(mix(hex2rgb(a), hex2rgb(b), p));
const lighten = (h, p) => mixHex(h, "#FFFFFF", p), darken = (h, p) => mixHex(h, "#000000", p);
const seg = (x, a, b) => clamp((x - a) / (b - a));
const bell = (p) => Math.sin(clamp(p) * Math.PI);
const glow = (h, k = 1) => k <= 0.01 ? "none" :
  `drop-shadow(0 0 ${(6 * k).toFixed(1)}px ${rgba(h, 0.9 * k)}) drop-shadow(0 0 ${(22 * k).toFixed(1)}px ${rgba(h, 0.7 * k)}) drop-shadow(0 0 ${(60 * k).toFixed(1)}px ${rgba(h, 0.45 * k)})`;
const MK_DEFS = (() => { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("width", 0); s.setAttribute("height", 0); s.style.cssText = "position:absolute;left:0;top:0;width:0;height:0";
  s.innerHTML = "<defs></defs>"; document.body.appendChild(s); return s.firstChild; })();
let MK_N = 0;
function mblur(e, sx, sy = 0, extra = "") {
  if (!e._mb) { const id = "mkb" + (MK_N++); const f = document.createElementNS("http://www.w3.org/2000/svg", "filter");
    f.setAttribute("id", id); f.setAttribute("x", "-50%"); f.setAttribute("y", "-50%"); f.setAttribute("width", "200%"); f.setAttribute("height", "200%");
    f.innerHTML = '<feGaussianBlur stdDeviation="0 0"/>'; MK_DEFS.appendChild(f); e._mb = { id, g: f.firstChild }; }
  sx = Math.abs(sx); sy = Math.abs(sy);
  if (sx < 0.3 && sy < 0.3) { e.style.filter = extra || "none"; return; }
  e._mb.g.setAttribute("stdDeviation", `${sx.toFixed(2)} ${sy.toFixed(2)}`);
  e.style.filter = `url(#${e._mb.id})${extra ? " " + extra : ""}`;
}
const MK = {
  _light: false,
  light(on = true) { MK._light = on; },
  svg(parent, w = W, h = H) { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("width", w); s.setAttribute("height", h); s.setAttribute("viewBox", `0 0 ${w} ${h}`);
    s.style.cssText = "position:absolute;left:0;top:0;overflow:visible"; parent.appendChild(s); return s; },
};
window.MK = MK;
(() => { const base = window.renderAt;
  window.renderAt = async (t) => { MK._light = false; const r0 = base(t);
    HUD.classList.toggle("light", MK._light); return r0; };
  // the Motion FX fonts are loaded before the first frame (the shared runtime only waits for the VIBE FX ones)
  const r = window.ready;
  window.ready = r.then(() => Promise.all(["800 60px 'Inter Display'", "900 60px 'Inter Display'", "500 60px 'Inter Display'",
    "60px Script", "700 60px Tall", "500 60px Tall", "800 60px Shoulders", "700 60px Grotesk", "500 60px Grotesk",
    "500 60px Mono", "700 60px Mono", "560 60px Pixel", "400 60px Pixel", "700 60px Pixel", "60px Editorial", "italic 60px Editorial"].map(f => document.fonts.load(f).catch(() => {})))).then(() => document.fonts.ready);
})();
// behind-the-person placement (Motion FX in-scene edits): effects with params.behind draw on IB and show the cut-out
MK.host = (L, d) => (d.params && d.params.behind) ? L.IB : L.IF;
MK.behind = (L, d) => { if (d.params && d.params.behind) L.cut(true); };
