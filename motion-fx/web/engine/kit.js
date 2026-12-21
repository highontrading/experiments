// Motion FX kit 2: shared pieces for the grid videos (loaded after runtime.js; everything is a pure function of time).
"use strict";
const NSVG = "http://www.w3.org/2000/svg";
const INK = (p) => p.theme === "light" ? "#0D0E11" : "#F6F6F8";
const INV = (p) => p.theme === "light" ? "#F6F6F8" : "#0D0E11";
const HX = (c) => c ? (c[0] === "#" ? c : "#" + c) : c;
const lumOf = (h) => { const [r, g, b] = hex2rgb(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
const onCol = (h) => lumOf(HX(h)) > 0.55 ? "#0D0E11" : "#F8F8FA";          // readable ink on any colour
const FNT = {
  grot: "font-family:var(--sans);font-weight:800;letter-spacing:-.055em", med: "font-family:var(--sans);font-weight:600;letter-spacing:-.03em",
  book: "font-family:var(--sans);font-weight:500;letter-spacing:-.02em", serif: "font-family:var(--serif);font-style:italic;letter-spacing:-.02em", roman: "font-family:var(--serif);letter-spacing:-.03em",
  mono: "font-family:var(--mono);font-weight:500;letter-spacing:.06em", pixel: "font-family:var(--pixel);font-weight:560;letter-spacing:-.03em", tall: "font-family:var(--tall);font-weight:700;letter-spacing:-.02em",
  tech: "font-family:var(--grot);font-weight:600;letter-spacing:-.04em", script: "font-family:var(--script)" };
const GLASS = (p) => p.theme === "light" ? "mc-glass-l" : "mc-glass-d";
const box = (parent, css, html = "", cls = "") => { const e = el("div", "abs " + cls, parent, html); e.style.cssText += ";" + css; return e; };
const full = (parent, css = "") => box(parent, "left:0;top:0;width:1080px;height:1920px;" + css);
const SV = (tag, at, parent) => { const e = document.createElementNS(NSVG, tag); for (const a in at) e.setAttribute(a, at[a]); if (parent) parent.appendChild(e); return e; };
const AT = (e, at) => { for (const a in at) e.setAttribute(a, typeof at[a] === "number" ? at[a].toFixed(2) : at[a]); };
const outro = (k, d = 0.4, delay = 0) => iCubic(seg(k.t, k.t1 - d + delay, k.t1 + delay));
const setT = (e, tf, op) => { e.style.transform = tf; if (op !== undefined) e.style.opacity = clamp(op).toFixed(3); };
// text that rises out of its own mask. lineOf(parent, text, css) -> m; rise(m, in 0..1, out 0..1)
const lineOf = (parent, text, css = "", size = 100) => { const o = el("div", "", parent); o.style.cssText = `overflow:hidden;white-space:pre;line-height:1.3;margin:-.07em 0;padding:0 .06em;font-size:${size}px;${css}`;
  const i = el("div", "", o, text); i.style.cssText = "display:inline-block;will-change:transform"; o._i = i; o._s = size; return o; };
const rise = (o, a, b = 0) => { o._i.style.transform = `translateY(${((1 - a) * 116 - b * 116).toFixed(2)}%)`; };
// shrink a one-line text to a maximum width (measured once, on its first visible frame)
const fitW = (e, max, s0, inner = e) => { if (e._fit) return e._fit; const w = inner.offsetWidth || 1; const s = Math.min(s0, s0 * max / w); e.style.fontSize = s.toFixed(1) + "px"; return e._fit = s; };
// the free band above the head: returns {y, s} for a block of height h (top edge and the scale that makes it fit)
const above = (k, h, gap = 46, min = 92) => { const av = Math.max(120, k.head[1] - gap - min), s = Math.min(1, av / h); return { y: k.head[1] - gap - h * s, s, av }; };
// soft blur-in used for small labels
const soft = (e, a, b = 0, dy = 18) => { e.style.opacity = (a * (1 - b)).toFixed(3); e.style.transform = `translateY(${((1 - a) * dy - b * dy * .6).toFixed(2)}px)`; const q = (1 - a) * 9 + b * 8; e.style.filter = q > .15 ? `blur(${q.toFixed(2)}px)` : "none"; };
const pop = (t, z = 0.62, w = 15) => spring(t, z, w);
// smooth value noise 0..1
const vnoise = (seed) => { const r = rng(seed), v = [...Array(256)].map(() => r()); return (x) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(v[((i % 256) + 256) % 256], v[(((i + 1) % 256) + 256) % 256], u); }; };
// full-frame beats enter and leave through one of these shapes, fully covering the shot in between
const COVER = { iris: (u) => `circle(${(u * 1160).toFixed(1)}px at 540px 960px)`, up: (u) => `inset(${((1 - u) * 100).toFixed(3)}% 0 0 0)`, down: (u) => `inset(0 0 ${((1 - u) * 100).toFixed(3)}% 0)`,
  left: (u) => `inset(0 0 0 ${((1 - u) * 100).toFixed(3)}%)`, right: (u) => `inset(0 ${((1 - u) * 100).toFixed(3)}% 0 0)`, doors: (u) => `inset(0 ${((1 - u) * 50).toFixed(3)}%)`, barn: (u) => `inset(${((1 - u) * 50).toFixed(3)}% 0)`,
  card: (u) => `inset(${((1 - u) * 42).toFixed(3)}% ${((1 - u) * 42).toFixed(3)}% round ${((1 - u) * 180).toFixed(1)}px)`,
  diag: (u) => { const x = u * 2100 - 300; return `polygon(0 0, ${(x + 300).toFixed(1)}px 0, ${(x - 300).toFixed(1)}px 1920px, 0 1920px)`; } };
const cover = (root, k, p, din = 0.55, dout = 0.5) => { const a = ioQuint(seg(k.lt, 0, din)), b = ioQuint(seg(k.t, k.t1 - dout, k.t1)); const vis_ = a > .0005 && b < .9995;
  root.style.scale = (1 + .0075 * Math.max(0, k.lt)).toFixed(5);      // one slow push, so a held frame never stands still
  root.style.visibility = vis_ ? "visible" : "hidden"; root.style.clipPath = b > 0 ? COVER[p.exit || "up"](1 - b) : a < 1 ? COVER[p.enter || "iris"](a) : "none"; return { a, b }; };
// duotone filter: maps a picture's brightness between two colours, alpha kept
const duotone = (dark, light) => { const d = hex2rgb(dark).map(v => v / 255), l = hex2rgb(light).map(v => v / 255), id = "duo" + (MK_N++);
  const f = SV("filter", { id, "color-interpolation-filters": "sRGB", x: 0, y: 0, width: 1, height: 1 }, MK_DEFS), L = [.299, .587, .114];
  SV("feColorMatrix", { type: "matrix", values: [0, 1, 2].map(c => L.map(q => (q * (l[c] - d[c])).toFixed(4)).join(" ") + ` 0 ${d[c].toFixed(4)}`).join(" ") + " 0 0 0 1 0" }, f); return `url(#${id})`; };
// line icons on a 24 grid
const ICON = { check: "M4 12.5l5 5L20 6.5", plus: "M12 4v16M4 12h16", arrow: "M4 12h15M13 6l6 6-6 6", up: "M12 20V5M6 11l6-6 6 6", play: "M7 4.5v15l12-7.5z", heart: "M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.2 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z",
  star: "M12 3.5l2.6 5.6 6 .700-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6-4.5-4.1 6-.700z", bolt: "M13 3L5 13.5h6L10.5 21 19 10.5h-6z", bell: "M6 16.5V11a6 6 0 1 1 12 0v5.5l1.5 2h-15zM10 21h4", mail: "M3.5 6h17v12h-17zM4 6.5l8 6.5 8-6.5",
  clock: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM12 7.5V12l3 2", user: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4.5 20c.800-4 3.8-6 7.5-6s6.7 2 7.5 6", mic: "M12 3.5a3 3 0 0 0-3 3V12a3 3 0 0 0 6 0V6.5a3 3 0 0 0-3-3zM5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3",
  spark: "M12 3c.700 5 3.5 8 9 9-5.5 1-8.3 4-9 9-.700-5-3.5-8-9-9 5.5-1 8.3-4 9-9z", grid: "M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z", lock: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3", globe: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM3.5 12h17M12 3.5c5 5 5 12 0 17M12 3.5c-5 5-5 12 0 17",
  moon: "M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z", sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4", drop: "M12 3.5s6.5 6.5 6.5 11a6.5 6.5 0 0 1-13 0c0-4.5 6.5-11 6.5-11z", flame: "M12 3s6 4.5 6 11a6 6 0 0 1-12 0c0-2.5 1.5-4 2.5-5.5.500 1.5 1.5 2 1.5 2S10 6 12 3z" };
const icon = (n, size, col, sw = 2, fill = "none") => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" style="display:block;flex:none"><path d="${ICON[n] || ICON.spark}" fill="${fill}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
// the arrow cursor used by every UI beat
const cursorSVG = (s = 74) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" style="display:block;filter:drop-shadow(0 8px 14px rgba(0,0,0,.35))"><path d="M5 3l14.5 7.6-6.3 1.9-3 6z" fill="#0D0E11" stroke="#fff" stroke-width="1.7" stroke-linejoin="round"/></svg>`;
const FACES = ["white", "navy", "crimson", "grey", "sage", "amber", "lilac", "noir", "cobalt", "sand", "emerald", "coral"];
const faceBg = (i) => `background:url(/assets/faces/${FACES[((i % 12) + 12) % 12]}.jpg) center/cover`;
const face = (parent, i, size, ring = "#fff", w = 5) => box(parent, `left:0;top:0;width:${size}px;height:${size}px;border-radius:50%;border:${w}px solid ${ring};${faceBg(i)};box-shadow:0 14px 34px rgba(0,0,0,.28)`);
window.ready = window.ready.then(() => Promise.all(["100 60px Tall", "400 60px Tall", "600 60px 'Inter Display'", "700 60px 'Inter Display'", "600 60px Grotesk", "600 60px Mono"].map(f => document.fonts.load(f).catch(() => {}))))
  .then(() => Promise.all(FACES.map(f => { const i = new Image(); i.src = `/assets/faces/${f}.jpg`; return i.decode().catch(() => {}); }))).then(() => document.fonts.ready);
