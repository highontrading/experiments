// Shared drawing kit for the film and the carousel.
// Everything is drawn on a 2D canvas from renderAt(t), so any frame can be rendered on its own.
(function () {
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, u) => a + (b - a) * u;
const win = (a, b, t) => clamp((t - a) / (b - a));
const smooth = (x) => x * x * (3 - 2 * x);
const ss = (a, b, t) => smooth(win(a, b, t));
const outCubic = (x) => 1 - Math.pow(1 - x, 3);
const outQuint = (x) => 1 - Math.pow(1 - x, 5);
const inCubic = (x) => x * x * x;
const inOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const outBack = (x, s = 1.6) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
// damped spring 0 -> 1 starting at `at`
const spring = (t, at, dur = 0.8, k = 6, w = 7.5) => {
  const x = win(at, at + dur, t);
  return x >= 1 ? 1 : 1 - Math.exp(-k * x) * Math.cos(w * x);
};
function rnd(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

const C = {
  paper: "#F5F7FA", paper2: "#EEF3F8", sky: "#D3EAFB", sky2: "#8ED1FC", skyDeep: "#5DB4EE",
  blue: "#046BD2", blueDeep: "#03509E", navy: "#0B2545", ink: "#12233F", muted: "#5B6B82",
  mari: "#FFB23F", white: "#FFFFFF",
};
const F = {
  serif: (px) => `400 ${px}px DMSerif`,
  serifI: (px) => `italic 400 ${px}px DMSerif`,
  sans: (px, w = 500) => `${w} ${px}px InterL`,
  hand: (px, w = 600) => `${w} ${px}px CaveatV`,
};

// ---------------------------------------------------------------- assets --
const IMG = {};
function loadImages(map) {
  return Promise.all(Object.entries(map).map(([k, src]) => new Promise((ok, no) => {
    const i = new Image();
    i.onload = () => { IMG[k] = i; ok(); };
    i.onerror = () => no(new Error("image " + src));
    i.src = src;
  })));
}
function loadFonts() {
  return Promise.all([
    F.serif(40), F.serifI(40), F.sans(40, 500), F.sans(40, 600), F.sans(40, 700), F.sans(40, 800), F.hand(40),
  ].map((f) => document.fonts.load(f))).then(() => document.fonts.ready);
}

// --------------------------------------------------------------- braille --
// Grade 1 (uncontracted) English Braille. Dots: 1 2 3 down the left column, 4 5 6 down the right.
const BR = {
  a: [1], b: [1, 2], c: [1, 4], d: [1, 4, 5], e: [1, 5], f: [1, 2, 4], g: [1, 2, 4, 5], h: [1, 2, 5],
  i: [2, 4], j: [2, 4, 5], k: [1, 3], l: [1, 2, 3], m: [1, 3, 4], n: [1, 3, 4, 5], o: [1, 3, 5],
  p: [1, 2, 3, 4], q: [1, 2, 3, 4, 5], r: [1, 2, 3, 5], s: [2, 3, 4], t: [2, 3, 4, 5], u: [1, 3, 6],
  v: [1, 2, 3, 6], w: [2, 4, 5, 6], x: [1, 3, 4, 6], y: [1, 3, 4, 5, 6], z: [1, 3, 5, 6],
  ",": [2], ";": [2, 3], ":": [2, 5], ".": [2, 5, 6], "!": [2, 3, 5], "?": [2, 3, 6], "'": [3], "-": [3, 6],
};
const NUM_SIGN = [3, 4, 5, 6];
function brailleCells(str) {
  const out = [];
  let num = false;
  for (const ch of String(str).toLowerCase()) {
    if (ch === " ") { out.push({ ch, dots: [] }); num = false; continue; }
    if (ch >= "0" && ch <= "9") {
      if (!num) { out.push({ ch: "#", dots: NUM_SIGN }); num = true; }
      out.push({ ch, dots: BR["jabcdefghi"[+ch]] });
      continue;
    }
    num = false;
    out.push({ ch, dots: BR[ch] || [] });
  }
  return out;
}
// dot n (1..6) offset inside a cell, in units of the dot pitch
const dotXY = (n) => [n <= 3 ? 0 : 1, (n - 1) % 3];
// Lay out lines of braille centred on (cx, cy). pitch = dot spacing in px.
// Real proportions: cells 2.4 pitches apart, lines 4 pitches apart.
function brailleLayout(lines, cx, cy, pitch, opt = {}) {
  const cellW = (opt.cellGap || 2.4) * pitch, lineH = (opt.lineGap || 4) * pitch;
  const rows = lines.map((s) => brailleCells(s));
  const H = (rows.length - 1) * lineH + 2 * pitch;
  const dots = [];
  rows.forEach((cells, li) => {
    const Wd = (cells.length - 1) * cellW + pitch;
    const x0 = opt.align === "left" ? cx : cx - Wd / 2, y0 = cy - H / 2 + li * lineH;
    cells.forEach((cell, ci) => {
      for (let n = 1; n <= 6; n++) {
        const [dx, dy] = dotXY(n);
        dots.push({ x: x0 + ci * cellW + dx * pitch, y: y0 + dy * pitch, on: cell.dots.includes(n),
          line: li, cell: ci, n, ch: cell.ch, cx: x0 + ci * cellW + pitch / 2, cy0: y0 });
      }
    });
  });
  return { dots, H, rows, cellW, lineH };
}

// --------------------------------------------------------- embossed dots --
// A raised paper dot, lit from the top left. Sprites are drawn once per colourway.
const DOTWAYS = {
  paper: { base: "#F3F5F8", light: "#FFFFFF", dark: "#C6D0DD", shadow: "20,40,80", sh: 0.38 },
  sky:   { base: "#D3EAFB", light: "#F7FBFF", dark: "#9CC3E3", shadow: "10,40,90", sh: 0.32 },
  blue:  { base: "#0A6FD4", light: "#5BA6F0", dark: "#024C99", shadow: "0,18,55", sh: 0.55 },
  navy:  { base: "#0D2A4E", light: "#2A4D7C", dark: "#061730", shadow: "0,5,20", sh: 0.6 },
  ink:   { base: "#046BD2", light: "#6DB3F5", dark: "#023F7D", shadow: "4,40,100", sh: 0.35 },
  mari:  { base: "#FFB23F", light: "#FFE2A8", dark: "#D9861A", shadow: "120,60,0", sh: 0.35 },
  gold:  { base: "#E3B35E", light: "#FFF3CF", dark: "#9C6B22", shadow: "0,0,0", sh: 0.6 },
};
const SPR = {};
const R0 = 64;
function sprites(way) {
  if (SPR[way]) return SPR[way];
  const d = DOTWAYS[way];
  const dome = document.createElement("canvas"); dome.width = dome.height = 2 * R0 + 4;
  let g = dome.getContext("2d");
  const cx = R0 + 2, cy = R0 + 2;
  let gr = g.createRadialGradient(cx - 0.36 * R0, cy - 0.42 * R0, 0.04 * R0, cx + 0.05 * R0, cy + 0.06 * R0, R0 * 1.02);
  gr.addColorStop(0, d.light); gr.addColorStop(0.42, d.base); gr.addColorStop(0.82, d.base); gr.addColorStop(1, d.dark);
  g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, R0, 0, Math.PI * 2); g.fill();
  // crisp rim light on the top-left edge
  g.strokeStyle = "rgba(255,255,255,0.55)"; g.lineWidth = R0 * 0.05;
  g.beginPath(); g.arc(cx, cy, R0 * 0.965, Math.PI * 0.95, Math.PI * 1.6); g.stroke();
  const shadow = document.createElement("canvas"); shadow.width = shadow.height = 4 * R0;
  g = shadow.getContext("2d");
  gr = g.createRadialGradient(2 * R0, 2 * R0, R0 * 0.5, 2 * R0, 2 * R0, R0 * 1.55);
  gr.addColorStop(0, `rgba(${d.shadow},${d.sh})`); gr.addColorStop(1, `rgba(${d.shadow},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 4 * R0, 4 * R0);
  return (SPR[way] = { dome, shadow });
}
// h: 0 = flat (invisible), 1 = fully raised. Small overshoot (>1) reads as a springy pop.
function dot(c, x, y, r, h, way = "paper") {
  if (h <= 0.004) return;
  const s = sprites(way), k = r / R0, hh = clamp(h, 0, 1.3);
  const off = r * 0.26 * hh;
  c.globalAlpha = clamp(hh) * 0.95;
  c.drawImage(s.shadow, x - 2 * R0 * k + off, y - 2 * R0 * k + off * 1.25, 4 * R0 * k, 4 * R0 * k);
  c.globalAlpha = clamp(hh * 1.4);
  const rr = r * (0.94 + 0.06 * hh);
  c.drawImage(s.dome, x - rr - 2 * k, y - rr - 2 * k, 2 * rr + 4 * k, 2 * rr + 4 * k);
  c.globalAlpha = 1;
}
// flat printed dot (for diagrams), with an optional soft glow
function ink(c, x, y, r, color, alpha = 1, glow = 0) {
  if (alpha <= 0.003 || r <= 0.2) return;
  c.save(); c.globalAlpha = alpha;
  if (glow) { c.shadowColor = color; c.shadowBlur = glow; }
  c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
  c.restore();
}

// ------------------------------------------------------- paper and grain --
const TEX = {};
function paperTex(w, h) {
  const key = w + "x" + h;
  if (TEX[key]) return TEX[key];
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const g = cv.getContext("2d");
  const id = g.createImageData(w, h), px = id.data, r = rnd(11);
  // low-frequency mottling (coarse grid, bilinear) + fine fibre noise
  const gw = Math.ceil(w / 60) + 2, gh = Math.ceil(h / 60) + 2, grid = new Float32Array(gw * gh);
  for (let i = 0; i < grid.length; i++) grid[i] = r() - 0.5;
  for (let y = 0; y < h; y++) {
    const gy = y / 60, iy = gy | 0, fy = gy - iy;
    for (let x = 0; x < w; x++) {
      const gx = x / 60, ix = gx | 0, fx = gx - ix;
      const a = grid[iy * gw + ix], b = grid[iy * gw + ix + 1], cc = grid[(iy + 1) * gw + ix], d = grid[(iy + 1) * gw + ix + 1];
      const m = lerp(lerp(a, b, fx), lerp(cc, d, fx), fy);
      const v = 128 + m * 22 + (r() - 0.5) * 16;
      const o = (y * w + x) * 4;
      px[o] = px[o + 1] = px[o + 2] = v; px[o + 3] = 255;
    }
  }
  g.putImageData(id, 0, 0);
  // a few long faint fibres
  g.globalAlpha = 0.07; g.strokeStyle = "#000"; g.lineWidth = 1;
  for (let i = 0; i < 260; i++) {
    const x = r() * w, y = r() * h, a = r() * Math.PI, l = 20 + r() * 70;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + (r() - 0.5) * 10, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  return (TEX[key] = cv);
}
function paper(c, W, H, strength = 0.16) {
  c.save(); c.globalCompositeOperation = "overlay"; c.globalAlpha = strength;
  c.drawImage(paperTex(W, H), 0, 0); c.restore();
}
const GRAIN = [];
function grainTiles() {
  if (GRAIN.length) return GRAIN;
  const r = rnd(5);
  for (let k = 0; k < 6; k++) {
    const cv = document.createElement("canvas"); cv.width = cv.height = 384;
    const g = cv.getContext("2d"), id = g.createImageData(384, 384), p = id.data;
    for (let i = 0; i < p.length; i += 4) { const v = 128 + (r() + r() + r() - 1.5) * 120; p[i] = p[i + 1] = p[i + 2] = v; p[i + 3] = 255; }
    g.putImageData(id, 0, 0); GRAIN.push(cv);
  }
  return GRAIN;
}
function grain(c, W, H, t, alpha = 0.07) {
  const tile = grainTiles()[Math.floor(t * 24) % 6];
  c.save(); c.globalCompositeOperation = "overlay"; c.globalAlpha = alpha;
  const ox = (Math.floor(t * 24) * 97) % 384, oy = (Math.floor(t * 24) * 61) % 384;
  for (let y = -oy; y < H; y += 384) for (let x = -ox; x < W; x += 384) c.drawImage(tile, x, y);
  c.restore();
}
function vignette(c, W, H, a = 0.18, color = "11,37,69") {
  const g = c.createRadialGradient(W / 2, H * 0.46, Math.min(W, H) * 0.35, W / 2, H / 2, Math.hypot(W, H) * 0.62);
  g.addColorStop(0, `rgba(${color},0)`); g.addColorStop(1, `rgba(${color},${a})`);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}
// soft paper background with a sky wash from the top
function bgPaper(c, W, H, wash = 0.65) {
  c.fillStyle = C.paper; c.fillRect(0, 0, W, H);
  const g = c.createRadialGradient(W * 0.5, -H * 0.15, 0, W * 0.5, -H * 0.15, H * 0.95);
  g.addColorStop(0, `rgba(190,226,250,${wash})`); g.addColorStop(1, "rgba(190,226,250,0)");
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  paper(c, W, H);
}
function bgSky(c, W, H) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#C4E3FA"); g.addColorStop(0.55, "#DDEFFC"); g.addColorStop(1, "#EEF7FD");
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  paper(c, W, H, 0.14);
}
function bgFlat(c, W, H, top, bottom, tex = 0.12) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top); g.addColorStop(1, bottom);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  paper(c, W, H, tex);
}

// ------------------------------------------------------------------ text --
// A text block whose words arrive one by one (rise + unblur).
// lines: [ "plain words *italic accent* more", ... ]  times: one time per word (or a start + stagger)
function parseLine(s) {
  const out = []; let it = false;
  for (const raw of s.split(" ")) {
    let w = raw, a = false, b = false;
    if (w.startsWith("*")) { it = true; w = w.slice(1); a = true; }
    if (w.endsWith("*")) { w = w.slice(0, -1); b = true; }
    out.push({ w, it });
    if (b) it = false;
  }
  return out;
}
function textBlock(c, t, o) {
  // o: {lines, x, y, size, lh, align, color, accent, font:'serif'|'sans', weight, times:[...] | start, stagger,
  //     dur, out:[a,b], rise, blur, tracking, alpha}
  const size = o.size, lh = o.lh || size * 1.08, align = o.align || "center";
  const fontN = o.fontN ? o.fontN(size) : o.font === "sans" ? F.sans(size, o.weight || 600) : F.serif(size);
  const fontI = o.fontI ? o.fontI(size) : o.font === "sans" ? F.sans(size, o.weight || 600) : F.serifI(size);
  const dur = o.dur || 0.6, rise = o.rise ?? size * 0.32, blurMax = o.blur ?? 12;
  const outQ = o.out ? ss(o.out[0], o.out[1], t) : 0;
  if (outQ >= 1) return;
  let wi = 0;
  c.save(); c.textBaseline = "alphabetic";
  o.lines.forEach((line, li) => {
    const words = parseLine(line);
    c.font = fontN; const sp = c.measureText(" ").width;
    const widths = words.map((w) => { c.font = w.it ? fontI : fontN; return c.measureText(w.w).width; });
    const total = widths.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
    let x = align === "center" ? o.x - total / 2 : align === "right" ? o.x - total : o.x;
    const y = o.y + li * lh;
    words.forEach((w, k) => {
      const wt = o.times ? (o.times[wi] ?? o.times[o.times.length - 1]) : (o.start || 0) + wi * (o.stagger ?? 0.08);
      wi++;
      const p = win(wt, wt + dur, t);
      if (p > 0) {
        const e = outQuint(p);
        let a = e * (1 - outQ) * (o.alpha ?? 1);
        const bl = (1 - e) * blurMax + outQ * 14;
        const dy = (1 - e) * rise - outQ * size * 0.25;
        if (a > 0.003) {
          c.globalAlpha = a;
          c.filter = bl > 0.4 ? `blur(${bl.toFixed(1)}px)` : "none";
          c.font = w.it ? fontI : fontN;
          c.fillStyle = w.it ? (o.accent || C.blue) : (o.color || C.navy);
          c.textAlign = "left";
          c.fillText(w.w, x, y + dy);
        }
      }
      x += widths[k] + sp;
    });
  });
  c.restore();
}
function label(c, s, x, y, o = {}) {
  c.save();
  c.font = o.font || F.sans(o.size || 26, o.weight || 700);
  c.fillStyle = o.color || C.muted; c.globalAlpha = o.alpha ?? 1;
  c.textAlign = o.align || "center"; c.textBaseline = o.base || "alphabetic";
  if (o.tracking) c.letterSpacing = o.tracking + "px";
  if (o.blur) c.filter = `blur(${o.blur}px)`;
  c.fillText(s, x, y);
  c.restore();
}
function wrap(c, text, maxW) {
  const out = []; let line = "";
  for (const word of text.split(" ")) {
    const test = line ? line + " " + word : word;
    if (line && c.measureText(test).width > maxW) { out.push(line); line = word; } else line = test;
  }
  out.push(line); return out;
}

// ---------------------------------------------------------------- photos --
// Draw an image to cover a w x h box centred on (cx, cy); zoom > 1 pushes in toward focus (fx, fy).
function cover(c, img, cx, cy, w, h, zoom = 1, fx = 0.5, fy = 0.5) {
  const s = Math.max(w / img.width, h / img.height) * zoom;
  const iw = img.width * s, ih = img.height * s;
  const x = clamp(cx - w / 2 - (iw - w) * fx, cx + w / 2 - iw, cx - w / 2);
  const y = clamp(cy - h / 2 - (ih - h) * fy, cy + h / 2 - ih, cy - h / 2);
  c.drawImage(img, x, y, iw, ih);
}
function rrect(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
// A printed photo: white border, rounded corners, soft shadow.
function photo(c, img, cx, cy, w, h, o = {}) {
  const b = o.border ?? 14, r = o.radius ?? 26, a = o.alpha ?? 1;
  if (a <= 0.003) return;
  c.save();
  c.globalAlpha = a;
  c.translate(cx, cy); c.rotate(((o.rot || 0) * Math.PI) / 180); c.scale(o.scale || 1, o.scale || 1);
  c.shadowColor = o.shadowColor || "rgba(11,37,69,0.30)"; c.shadowBlur = o.shadowBlur ?? 50; c.shadowOffsetY = o.shadowY ?? 22;
  c.fillStyle = o.frame || "#fff";
  rrect(c, -w / 2 - b, -h / 2 - b, w + 2 * b, h + 2 * b, r + b * 0.6); c.fill();
  c.shadowColor = "transparent";
  rrect(c, -w / 2, -h / 2, w, h, r); c.clip();
  cover(c, img, 0, 0, w, h, o.zoom || 1, o.fx ?? 0.5, o.fy ?? 0.5);
  if (o.tint) { c.fillStyle = o.tint; c.fillRect(-w / 2, -h / 2, w, h); }
  c.restore();
}

// ----------------------------------------------------------- transitions --
// Clip to a grid of dots that grow from `origin` and cover the frame at p = 1.
function clipDots(c, W, H, p, o = {}) {
  const cell = o.cell || 96, ox = o.origin ? o.origin[0] : W / 2, oy = o.origin ? o.origin[1] : H;
  const spread = o.spread ?? 0.75, maxD = Math.hypot(Math.max(ox, W - ox), Math.max(oy, H - oy));
  c.beginPath();
  for (let y = cell / 2; y < H + cell; y += cell) {
    for (let x = cell / 2; x < W + cell; x += cell) {
      const d = Math.hypot(x - ox, y - oy) / maxD;
      const q = clamp((p * (1 + spread) - d * spread));
      const r = cell * 0.72 * outCubic(q);
      if (r > 0.5) { c.moveTo(x + r, y); c.arc(x, y, r, 0, Math.PI * 2); }
    }
  }
  c.clip();
}
function clipCircle(c, x, y, r) { c.beginPath(); c.arc(x, y, Math.max(0.1, r), 0, Math.PI * 2); c.clip(); }

// a hand-drawn underline / scribble stroke that draws on with p
function scribble(c, x0, x1, y, p, color, lw = 7, seed = 3) {
  if (p <= 0) return;
  const r = rnd(seed), pts = [];
  const n = 24;
  for (let i = 0; i <= n; i++) pts.push([lerp(x0, x1, i / n), y + Math.sin(i * 0.7 + seed) * 3 + (r() - 0.5) * 2]);
  const m = Math.max(2, Math.floor(pts.length * clamp(p)));
  c.save(); c.strokeStyle = color; c.lineWidth = lw; c.lineCap = c.lineJoin = "round";
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < m; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.stroke(); c.restore();
}
// a hand-drawn arrow from (x0,y0) to (x1,y1), bowed by `bend`
function arrow(c, x0, y0, x1, y1, p, color, lw = 4, bend = 0.25) {
  if (p <= 0) return;
  const mx = (x0 + x1) / 2 - (y1 - y0) * bend, my = (y0 + y1) / 2 + (x1 - x0) * bend;
  c.save(); c.strokeStyle = color; c.lineWidth = lw; c.lineCap = c.lineJoin = "round";
  c.beginPath(); const N = 30, m = Math.floor(N * clamp(p));
  let px = x0, py = y0, qx = x0, qy = y0;
  c.moveTo(x0, y0);
  for (let i = 1; i <= m; i++) {
    const u = i / N; qx = px; qy = py;
    px = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * mx + u * u * x1;
    py = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * my + u * u * y1;
    c.lineTo(px, py);
  }
  c.stroke();
  if (p > 0.85) {
    const a = Math.atan2(py - qy, px - qx), L = 16 * clamp((p - 0.85) / 0.15);
    c.beginPath();
    c.moveTo(px - Math.cos(a - 0.5) * L, py - Math.sin(a - 0.5) * L); c.lineTo(px, py);
    c.lineTo(px - Math.cos(a + 0.5) * L, py - Math.sin(a + 0.5) * L); c.stroke();
  }
  c.restore();
}

// ----------------------------------------------------------------- video --
// Real footage is played from JPEG frame sequences (build/clips/<name>/f0001.jpg, 30 fps),
// so every frame stays exact. A page lists its uses: { name, at } = clip starts at page time `at`.
// renderAt awaits K.vidPreload(uses, t) before drawing; scenes then call K.vidAt(uses, name, t).
const VC = new Map();
let VBASE = "../build/clips/";
function vidIndex(uses, name, t) {
  const u = uses.find((u) => u.name === name && t >= u.at - 0.05 && t < (u.until ?? 1e9));
  if (!u) return null;
  const n = (window.CLIPS || {})[name] || 1;
  return { name, i: Math.max(1, Math.min(n, Math.round((t - u.at) * 30 * (u.speed || 1)) + 1 + (u.skip || 0))) };
}
function vidLoad(name, i) {
  const key = name + "/" + i;
  if (VC.has(key)) return VC.get(key).p;
  const img = new Image();
  img.src = `${VBASE}${name}/f${String(i).padStart(4, "0")}.jpg`;
  const entry = { img, ready: false, p: null };
  entry.p = img.decode().then(() => { entry.ready = true; });
  VC.set(key, entry);
  if (VC.size > 120) VC.delete(VC.keys().next().value);
  return entry.p;
}
function vidPreload(uses, t) {
  const ps = [];
  for (const u of uses) {
    const v = vidIndex(uses, u.name, t);
    if (v) { ps.push(vidLoad(v.name, v.i)); if (v.i < ((window.CLIPS || {})[v.name] || 1)) vidLoad(v.name, v.i + 1); }
  }
  return Promise.all(ps);
}
function vidAt(uses, name, t) {
  const v = vidIndex(uses, name, t);
  if (!v) return null;
  const e = VC.get(v.name + "/" + v.i);
  return e && e.ready ? e.img : null;
}

window.K = { vidPreload, vidAt, clamp, lerp, win, smooth, ss, outCubic, outQuint, inCubic, inOut, outBack, spring, rnd,
  C, F, IMG, loadImages, loadFonts, brailleCells, brailleLayout, dotXY, dot, ink, sprites,
  paper, grain, vignette, bgPaper, bgSky, bgFlat, textBlock, label, wrap, cover, rrect, photo,
  clipDots, clipCircle, scribble, arrow };
})();
