// Motion kit for the v2 edit: bold condensed type, footage in shapes, scribbles, stickers, whips.
(function () {
const { clamp, lerp, win, ss, outCubic, outQuint, inOut, inCubic, spring, rnd } = K;
const P = { blue: "#0A6FD6", blueDeep: "#0552A8", sky: "#8ED1FC", pale: "#EAF4FD", navy: "#0B2545",
  navy2: "#071A33", yellow: "#FFD43B", white: "#FFFFFF", ink: "#0B2545" };
const D = (px) => `400 ${px}px AntonD`;
const S = (px, w = 700) => `${w} ${px}px InterL`;

let kb = null;
function kbuf(W, H) {
  if (!kb || kb.width !== W || kb.height !== H) { kb = document.createElement("canvas"); kb.width = W; kb.height = H; }
  const g = kb.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = "none";
  g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, W, H);
  return g;
}

// footage covering the whole frame. o: zoom, fx, fy, dx, dy (px), alpha, blur, dim (0..1 navy overlay)
function full(c, img, W, H, o = {}) {
  if (!img) return;
  c.save();
  c.globalAlpha = o.alpha ?? 1;
  if (o.blur > 0.3) c.filter = `blur(${o.blur.toFixed(1)}px)`;
  c.translate(o.dx || 0, o.dy || 0);
  const z = o.zoom || 1;
  c.translate(W / 2, H / 2); c.rotate(((o.rot || 0) * Math.PI) / 180); c.translate(-W / 2, -H / 2);
  K.cover(c, img, W / 2, H / 2, W, H, z, o.fx ?? 0.5, o.fy ?? 0.5);
  c.restore();
  if (o.dim) { c.save(); c.globalAlpha = o.dim; c.fillStyle = P.navy2; c.fillRect(0, 0, W, H); c.restore(); }
}
// a dark gradient so type reads over footage (from y0 down)
function shade(c, W, H, y0, a = 0.85, top = false) {
  const g = top ? c.createLinearGradient(0, y0, 0, 0) : c.createLinearGradient(0, y0, 0, H);
  g.addColorStop(0, "rgba(7,26,51,0)"); g.addColorStop(1, `rgba(7,26,51,${a})`);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}
// footage in a circle with a white ring
function circle(c, img, x, y, r, o = {}) {
  if (!img || r < 1) return;
  c.save(); c.globalAlpha = o.alpha ?? 1;
  if (o.shadow !== false) { c.shadowColor = "rgba(4,20,50,0.35)"; c.shadowBlur = 40; c.shadowOffsetY = 16; }
  c.fillStyle = o.ring || P.white; c.beginPath(); c.arc(x, y, r + (o.border ?? 10), 0, Math.PI * 2); c.fill();
  c.shadowColor = "transparent";
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.clip();
  K.cover(c, img, x, y, 2 * r * 1.0, 2 * r, o.zoom || 1.15, o.fx ?? 0.5, o.fy ?? 0.5);
  c.restore();
}
// a polaroid with a strip of tape
function polaroid(c, img, x, y, w, h, o = {}) {
  if (!img) return;
  const a = o.alpha ?? 1; if (a <= 0) return;
  c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(((o.rot || 0) * Math.PI) / 180); c.scale(o.scale || 1, o.scale || 1);
  const b = 18, bb = 70;
  c.shadowColor = "rgba(4,20,50,0.28)"; c.shadowBlur = 46; c.shadowOffsetY = 22;
  c.fillStyle = "#fff"; c.fillRect(-w / 2 - b, -h / 2 - b, w + 2 * b, h + b + bb); c.shadowColor = "transparent";
  c.save(); c.beginPath(); c.rect(-w / 2, -h / 2, w, h); c.clip();
  K.cover(c, img, 0, 0, w, h, o.zoom || 1, o.fx ?? 0.5, o.fy ?? 0.5); c.restore();
  if (o.caption) { c.font = `700 ${o.capSize || 40}px CaveatV`; c.fillStyle = P.navy; c.textAlign = "center"; c.fillText(o.caption, 0, h / 2 + 52); }
  // tape
  c.rotate(-0.06); c.fillStyle = "rgba(255,236,170,0.78)"; c.fillRect(-90, -h / 2 - b - 26, 180, 52);
  c.restore();
}
// boiling hand-drawn energy strokes radiating out of a circle (white scribbles)
function scribbles(c, cx, cy, r0, r1, t, o = {}) {
  const n = o.n || 14, boil = Math.floor(t * 8), p = o.p ?? 1;
  if (p <= 0) return;
  c.save(); c.strokeStyle = o.color || "rgba(255,255,255,0.9)"; c.lineWidth = o.lw || 5; c.lineCap = c.lineJoin = "round";
  for (let i = 0; i < n; i++) {
    const r = rnd((o.seed || 1) * 977 + i * 31 + boil * 7);
    const a = (i / n) * Math.PI * 2 + (r() - 0.5) * 0.4;
    const L = lerp(r0, r1, 0.55 + r() * 0.45) * p, start = r0 + r() * 20;
    const zig = 5 + Math.floor(r() * 4), amp = 16 + r() * 18;
    c.beginPath();
    for (let k = 0; k <= zig; k++) {
      const u = k / zig, d = start + (L - start) * u, side = (k % 2 ? 1 : -1) * amp * (1 - u * 0.4);
      const x = cx + Math.cos(a) * d - Math.sin(a) * side, y = cy + Math.sin(a) * d + Math.cos(a) * side;
      if (k === 0) c.moveTo(x, y); else c.lineTo(x, y);
    }
    c.stroke();
  }
  c.restore();
}
// marker highlight bar sweeping in behind a rect
function bar(c, x, y, w, h, p, color = P.yellow, skew = -0.04) {
  if (p <= 0) return;
  c.save(); c.fillStyle = color; c.beginPath();
  const ww = w * outCubic(clamp(p));
  c.moveTo(x, y + h * 0.08); c.lineTo(x + ww, y + h * skew); c.lineTo(x + ww - 6, y + h); c.lineTo(x - 4, y + h * 0.96); c.closePath(); c.fill();
  c.restore();
}
// slam-in condensed type. lines: "WORD *YELLOW* _BOXED_"; times per word.
// o: x, y, size (or sizes per line), lh, align, color, accent, boxColor, boxText, times, out:[a,b], stroke
function parse(s) {
  // *several words* = accent colour, _several words_ = yellow box; markers may span words
  const out = []; let k = "";
  for (let w of s.split(" ").filter(Boolean)) {
    let kk = k, end = false;
    if (w.startsWith("*")) { kk = "acc"; w = w.slice(1); }
    else if (w.startsWith("_")) { kk = "box"; w = w.slice(1); }
    if (w.endsWith("*") || w.endsWith("_")) { w = w.slice(0, -1); end = true; }
    out.push({ w, k: kk });
    k = end ? "" : kk;
  }
  return out;
}
function slam(c, t, o) {
  const sizes = Array.isArray(o.size) ? o.size : o.lines.map(() => o.size);
  const outQ = o.out ? ss(o.out[0], o.out[1], t) : 0;
  if (outQ >= 1) return;
  let wi = 0, y = o.y;
  c.save(); c.textBaseline = "alphabetic";
  o.lines.forEach((line, li) => {
    const size = sizes[li], words = parse(line);
    c.font = D(size); if (o.tracking) c.letterSpacing = o.tracking + "px";
    const sp = size * 0.22;
    const ws = words.map((w) => c.measureText(w.w).width);
    const total = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
    let x = o.align === "left" ? o.x : o.align === "right" ? o.x - total : o.x - total / 2;
    if (li > 0) y += (o.lh ? o.lh[li - 1] ?? o.lh : size * 0.98);
    words.forEach((w, k) => {
      const wt = o.times ? o.times[Math.min(wi, o.times.length - 1)] : (o.start || 0) + wi * (o.stagger ?? 0.06);
      wi++;
      const p = win(wt, wt + 0.26, t);
      if (p > 0) {
        const e = spring(t, wt, 0.42, 6, 9);
        const sc = lerp(1.55, 1, clamp(e, 0, 1.2)) * (1 + 0.02 * (e - 1));
        const a = clamp(p * 4) * (1 - outQ);
        const cx = x + ws[k] / 2, cy = y - size * 0.36;
        c.save();
        c.translate(cx, cy - outQ * size * 0.4); c.scale(sc, sc); c.translate(-cx, -cy);
        c.globalAlpha = a;
        const bl = (1 - clamp(p * 1.6)) * 10 + outQ * 10;
        if (bl > 0.4) c.filter = `blur(${bl.toFixed(1)}px)`;
        if (w.k === "box") {
          bar(c, x - size * 0.1, y - size * 0.93, ws[k] + size * 0.2, size * 1.06, win(wt, wt + 0.3, t), o.boxColor || P.yellow);
        }
        if (o.stroke) { c.lineWidth = o.stroke; c.strokeStyle = o.strokeColor || P.navy; c.lineJoin = "round"; c.strokeText(w.w, x, y); }
        c.fillStyle = w.k === "acc" ? (o.accent || P.yellow) : w.k === "box" ? (o.boxText || P.navy) : (o.color || P.white);
        c.textAlign = "left"; c.fillText(w.w, x, y);
        c.restore();
      }
      x += ws[k] + sp;
    });
  });
  c.restore();
}
// small caps label with tracking
function caps(c, s, x, y, o = {}) {
  K.label(c, s, x, y, { font: S(o.size || 34, o.weight || 800), color: o.color || P.white, tracking: o.tracking ?? 4, align: o.align || "center", alpha: o.alpha ?? 1 });
}
// text filled with footage (knockout)
function knock(c, W, H, img, text, x, y, size, o = {}) {
  if (!img) return;
  const g = kbuf(W, H);
  g.font = D(size); g.textAlign = "center"; g.textBaseline = "alphabetic";
  g.save(); g.translate(x, y); g.scale(o.scale || 1, o.scale || 1); g.fillStyle = "#fff"; g.fillText(text, 0, 0); g.restore();
  g.globalCompositeOperation = "source-in";
  K.cover(g, img, W / 2, H / 2, W, H, o.zoom || 1, o.fx ?? 0.5, o.fy ?? 0.5);
  g.globalCompositeOperation = "source-over";
  if (o.stroke) {
    g.save(); g.translate(x, y); g.scale(o.scale || 1, o.scale || 1);
    g.lineWidth = o.stroke; g.strokeStyle = o.strokeColor || "#fff"; g.lineJoin = "round"; g.strokeText(text, 0, 0); g.restore();
  }
  c.save(); c.globalAlpha = o.alpha ?? 1; c.drawImage(kb, 0, 0); c.restore();
}
// decaying camera shake
function shake(t, at, amp = 16, dur = 0.4) {
  if (t < at || t > at + dur) return [0, 0];
  const k = 1 - (t - at) / dur, r = rnd(Math.floor(t * 60) + 7);
  return [(r() - 0.5) * 2 * amp * k * k, (r() - 0.5) * 2 * amp * k * k];
}
function flash(c, W, H, t, at, dur = 0.14, a = 0.85, color = "#fff") {
  const q = win(at, at + dur, t);
  if (q <= 0 || q >= 1) return;
  c.save(); c.globalAlpha = a * (1 - q) ** 2; c.fillStyle = color; c.fillRect(0, 0, W, H); c.restore();
}
// a round sticker that pops on
function sticker(c, x, y, r, p, rot, fill, draw) {
  if (p <= 0) return;
  c.save(); c.translate(x, y); c.rotate((rot * Math.PI) / 180); const s = clamp(p, 0, 1.25); c.scale(s, s);
  c.shadowColor = "rgba(4,20,50,0.3)"; c.shadowBlur = 30; c.shadowOffsetY = 12;
  c.fillStyle = fill; c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill(); c.shadowColor = "transparent";
  draw(c); c.restore();
}
// rounded pill sticker
function pill(c, x, y, w, h, p, rot, fill, draw) {
  if (p <= 0) return;
  c.save(); c.translate(x, y); c.rotate((rot * Math.PI) / 180); const s = clamp(p, 0, 1.25); c.scale(s, s);
  c.shadowColor = "rgba(4,20,50,0.3)"; c.shadowBlur = 30; c.shadowOffsetY = 12;
  c.fillStyle = fill; K.rrect(c, -w / 2, -h / 2, w, h, h / 2); c.fill(); c.shadowColor = "transparent";
  draw(c); c.restore();
}
// hand-drawn loop around a point
function loop(c, x, y, rx, ry, p, color = P.yellow, lw = 8, seed = 2) {
  if (p <= 0) return;
  const r = rnd(seed); c.save(); c.strokeStyle = color; c.lineWidth = lw; c.lineCap = "round";
  c.beginPath(); const N = 60, m = Math.floor(N * 1.15 * clamp(p));
  for (let i = 0; i <= m; i++) {
    const a = -Math.PI / 2 + (i / N) * Math.PI * 2, j = 1 + Math.sin(i * 0.5 + seed) * 0.04 + (r() - 0.5) * 0.02;
    const px = x + Math.cos(a) * rx * j * (1 + i / N * 0.06), py = y + Math.sin(a) * ry * j;
    if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.stroke(); c.restore();
}
// eighth notes floating up
function note(c, x, y, s, color, a) {
  if (a <= 0) return;
  c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s, s); c.fillStyle = color; c.strokeStyle = color; c.lineWidth = 5; c.lineCap = "round";
  c.beginPath(); c.ellipse(-10, 18, 12, 9, -0.4, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.moveTo(0, 16); c.lineTo(0, -26); c.quadraticCurveTo(14, -18, 18, -4); c.stroke();
  c.restore();
}
// white braille dots with a soft shadow (for use over footage or colour)
function wdot(c, x, y, r, h, color = "#fff") {
  if (h <= 0.01) return;
  c.save(); c.globalAlpha = clamp(h);
  c.shadowColor = "rgba(4,20,50,0.45)"; c.shadowBlur = r * 0.9; c.shadowOffsetY = r * 0.35 * clamp(h);
  c.fillStyle = color; c.beginPath(); c.arc(x, y, r * (0.7 + 0.3 * clamp(h, 0, 1.2)), 0, Math.PI * 2); c.fill();
  c.restore();
}
window.FX = { P, D, S, full, shade, circle, polaroid, scribbles, bar, slam, caps, knock, shake, flash, sticker, pill, loop, note, wdot };
})();
