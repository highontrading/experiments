// Shared kit for art-style reels: helpers, the five-pass HUD, the post pass
// (grade, flash, light leak, title, grain, vignette) and renderAt(t).
// A style file sets window.STYLE = { names, PH, title, caption, accent, text, setup(), draw(ctx, t) }.
"use strict";

const W = 1080, H = 1920, DUR = 12, FPS = 30;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const prog = (t, a, b) => clamp((t - a) / (b - a));
const eio = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const eout = (t) => 1 - Math.pow(1 - t, 3);
const eback = (t) => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function noise1(x) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u) * 2 - 1; }
function rng(seed) {
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const mix = (c1, c2, t) => c1.map((v, i) => lerp(v, c2[i], t));
const rgba = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
function mk(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; }
// smooth 2D value noise (3 octaves)
const VN = (() => { const r = rng(77), g = []; for (let i = 0; i < 4096; i++) g.push(r() * 2 - 1); return g; })();
function noise2(x, y) { let v = 0, a = 1; for (let o = 0; o < 3; o++) { const X = x + o * 17, Y = y + o * 31, i = Math.floor(X), j = Math.floor(Y), u = X - i, w = Y - j, su = u * u * (3 - 2 * u), sw = w * w * (3 - 2 * w);
  const G = (p, q) => VN[((q & 63) << 6) + (p & 63)]; v += a * lerp(lerp(G(i, j), G(i + 1, j), su), lerp(G(i, j + 1), G(i + 1, j + 1), su), sw); a *= 0.5; x *= 2.3; y *= 2.3; } return v; }
function poly(c, pts, close = true) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); if (close) c.closePath(); }
function quad(p0, cp, p1, n = 14) { const r = []; for (let i = 0; i <= n; i++) { const u = i / n, a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, d = u * u; r.push([a * p0[0] + b * cp[0] + d * p1[0], a * p0[1] + b * cp[1] + d * p1[1]]); } return r; }
// stroke the first fraction f of a polyline's length
function partial(c, pts, f, close = false) {
  if (f <= 0) return; const P = close ? [...pts, pts[0]] : pts;
  let total = 0; for (let i = 1; i < P.length; i++) total += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
  let left = total * clamp(f); c.beginPath(); c.moveTo(P[0][0], P[0][1]);
  for (let i = 1; i < P.length && left > 0; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
    if (l <= left) c.lineTo(P[i][0], P[i][1]); else { const u = left / l; c.lineTo(lerp(P[i - 1][0], P[i][0], u), lerp(P[i - 1][1], P[i][1], u)); } left -= l; }
  c.stroke();
}

const REEL = (() => {
  const out = document.getElementById("c"), octx = out.getContext("2d");
  const [scene, ctx] = mk(W, H);
  const grain = [];
  for (let k = 0; k < 6; k++) { const [c, x] = mk(540, 960), r = rng(100 + k), img = x.createImageData(540, 960), d = img.data;
    for (let i = 0; i < d.length; i += 4) { const v = 128 + (r() - 0.5) * 120; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; } x.putImageData(img, 0, 0); grain.push(c); }

  function phaseIndex(S, t) { for (let i = S.names.length - 1; i >= 0; i--) if (t >= S.PH[i]) return i; return 0; }

  // top row "A -> B -> C -> D -> E" with a progress bar, and the big handwritten word bottom left
  function hud(c, S, t) {
    const hudA = 1 - eio(prog(t, S.PH[4] + 0.05, S.PH[4] + 0.45)); if (hudA <= 0) return;
    const intro = eout(prog(t, 0, 0.5)), col = S.text, accent = S.accent;
    c.save(); c.globalAlpha = hudA * intro; c.textBaseline = "middle"; c.font = "600 25px 'Archivo Expanded'";
    const items = S.names.map((n) => n.toUpperCase()), gap = 22, arrowW = 30;
    const widths = items.map((s) => c.measureText(s).width), total = widths.reduce((a, b) => a + b, 0) + (items.length - 1) * (gap * 2 + arrowW);
    let x = (W - total) / 2; const y = 150 - (1 - intro) * 20, pi = phaseIndex(S, t);
    for (let i = 0; i < items.length; i++) {
      const a = S.PH[i], b = i < 4 ? S.PH[i + 1] : DUR, p = prog(t, a, b);
      c.fillStyle = rgba(i === pi ? accent : col, i < pi ? 0.62 : i === pi ? 1 : 0.3); c.fillText(items[i], x, y);
      if (i <= pi) { c.fillStyle = rgba(i === pi ? accent : col, i === pi ? 1 : 0.5); c.fillRect(x, y + 24, widths[i] * (i === pi ? eio(p) : 1), 3); }
      x += widths[i];
      if (i < items.length - 1) { c.fillStyle = rgba(col, 0.35); c.fillText("→", x + gap, y); x += gap * 2 + arrowW; }
    }
    for (let i = 0; i < 4; i++) {
      const a = S.PH[i], b = S.PH[i + 1], inA = eout(prog(t, a + 0.05, a + 0.45)), outA = eio(prog(t, b - 0.25, b + 0.05)), al = inA * (1 - outA);
      if (al <= 0) continue;
      c.globalAlpha = hudA * al; c.shadowColor = "rgba(0,0,0,0.5)"; c.shadowBlur = 20;
      c.fillStyle = rgba(accent); c.font = "800 30px 'Archivo Expanded'"; c.fillText("0" + (i + 1), 90, 1690 - (1 - inA) * 30);
      c.fillStyle = rgba(col); c.font = "600 150px 'Caveat'"; c.fillText(S.names[i] + ".", 160, 1680 + (1 - inA) * 40 - outA * 30);
    }
    c.restore();
  }

  function title(c, S, t) {
    const t0 = S.PH[4] + 0.3; if (t < t0) return;
    c.save(); c.textBaseline = "alphabetic"; c.font = "600 112px 'Caveat'";
    const n = S.names, lines = [[`${n[0][0].toUpperCase() + n[0].slice(1)} → ${n[1]} → ${n[2]}`, 1515], [`→ ${n[3]} → ${n[4]}.`, 1650]];
    lines.forEach(([s, y], i) => {
      const w = c.measureText(s).width, x = (W - w) / 2, f = eio(prog(t, t0 + i * 0.55, t0 + 0.6 + i * 0.6)); if (f <= 0) return;
      c.save(); c.beginPath(); c.rect(x - 20, y - 130, (w + 40) * f, 180); c.clip();
      c.shadowColor = rgba(S.glowText || [255, 190, 110], 0.85); c.shadowBlur = 28; c.fillStyle = "#fff3dd"; c.fillText(s, x, y); c.restore();
      if (f < 1) { c.fillStyle = "rgba(255,240,210,0.9)"; c.beginPath(); c.arc(x - 20 + (w + 40) * f, y - 30, 6, 0, Math.PI * 2); c.fill(); }
    });
    const cap = eout(prog(t, 10.95, 11.4));
    if (cap > 0) { c.globalAlpha = cap; c.font = "600 24px 'Archivo Expanded'"; c.fillStyle = "rgba(255,236,205,0.85)";
      c.shadowColor = "rgba(0,0,0,0.6)"; c.shadowBlur = 12; c.fillText(S.caption, (W - c.measureText(S.caption).width) / 2, 1745 + (1 - cap) * 14); }
    c.restore();
  }

  function renderAt(t) {
    const S = window.STYLE; t = clamp(t, 0, DUR - 1e-4);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; ctx.filter = "none";
    S.draw(ctx, t);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; ctx.filter = "none";
    hud(ctx, S, t);
    const post = eio(prog(t, S.PH[4], S.PH[4] + 0.6));
    octx.globalCompositeOperation = "source-over"; octx.globalAlpha = 1;
    octx.filter = post > 0 ? `contrast(${1 + 0.14 * post}) saturate(${1 + 0.25 * post}) brightness(${1 - 0.05 * post})` : "none";
    octx.drawImage(scene, 0, 0); octx.filter = "none";
    if (post > 0) {
      const flash = Math.exp(-Math.max(0, t - S.PH[4]) * 9) * prog(t, S.PH[4] - 0.02, S.PH[4]);
      if (flash > 0.01) { octx.fillStyle = `rgba(255,236,210,${0.8 * flash})`; octx.fillRect(0, 0, W, H); }
      const lx = lerp(-200, 900, prog(t, S.PH[4], DUR)), g = octx.createRadialGradient(lx, 260, 10, lx, 260, 700);
      g.addColorStop(0, `rgba(255,140,60,${0.2 * post})`); g.addColorStop(1, "rgba(255,140,60,0)");
      octx.globalCompositeOperation = "screen"; octx.fillStyle = g; octx.fillRect(0, 0, W, H); octx.globalCompositeOperation = "source-over";
      title(octx, S, t);
    }
    octx.globalCompositeOperation = "overlay"; octx.globalAlpha = 0.08 + 0.09 * post;
    octx.drawImage(grain[Math.floor(t * 24) % grain.length], 0, 0, W, H);
    octx.globalCompositeOperation = "source-over"; octx.globalAlpha = 1;
    const v = octx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75);
    v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, `rgba(0,0,0,${(S.vignette ?? 0.35) + 0.1 * post})`);
    octx.fillStyle = v; octx.fillRect(0, 0, W, H);
  }

  function start() {
    const S = window.STYLE; if (S.setup) S.setup();
    window.renderAt = renderAt; window.stageInfo = { style: S.id, names: S.names, PH: S.PH, DUR, FPS };
    return document.fonts.load("600 40px Caveat").then(() => document.fonts.load("600 20px 'Archivo Expanded'"))
      .then(() => document.fonts.load("800 20px 'Archivo Expanded'")).then(() => { renderAt(0); return true; });
  }
  return { start, renderAt };
})();
window.REEL = REEL;
