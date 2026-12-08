// POSTER-VIOLET shared helpers (window.PVI). Loaded for every render: no VFX.style here.
// Surreal festival / psychedelic poster kit: poster stacks, cached textured word bitmaps,
// inflated-3D shading, film grain, doodles, arc text.
(function () {
  const P = {};
  P.T = "assets/tex/poster-violet/";
  P.A = (...names) => names.map(n => P.T + n);
  P.C = {
    indigo: "#1b1150", deep: "#0d0826", violet: "#5b3fd6", lav: "#c9b8ff", lilac: "#e6dcff",
    acid: "#e6ff3a", tang: "#ff7a1f", mint: "#5ef2c2", pink: "#ff3d9a", cream: "#fff4e2", white: "#ffffff",
  };
  P.out = S => 1 - U.outCubic(S.outP);
  P.k = (w, lt, len = 0.3, lead = 0.05) => U.clamp(U.inv(w.t0 - lead, w.t0 - lead + len, lt));
  P.txt = (w, upper) => ((typeof upper === "function" ? upper(w) : upper) ? w.w.toUpperCase() : w.w);
  P.key = S => S.text + "|" + S.words.length + "|" + (S.words[0] ? S.words[0].t0.toFixed(2) : "");

  // ---------------------------------------------------------------- cache ----
  // persistent offscreen canvases (deterministic content keyed by a stable string)
  const CACHE = new Map();
  P.cache = (key, w, h, draw) => {
    let cv = CACHE.get(key);
    if (cv) return cv;
    cv = document.createElement("canvas"); cv.width = Math.max(1, Math.ceil(w)); cv.height = Math.max(1, Math.ceil(h));
    draw(cv.getContext("2d"), cv);
    CACHE.set(key, cv);
    if (CACHE.size > 140) CACHE.delete(CACHE.keys().next().value);
    return cv;
  };
  const MEMO = new Map();
  P.memo = (key, fn) => { if (MEMO.has(key)) return MEMO.get(key); const v = fn(); MEMO.set(key, v); if (MEMO.size > 300) MEMO.delete(MEMO.keys().next().value); return v; };

  // ---------------------------------------------------------- poster stack ----
  // Lay the WHOLE line out as a poster stack: words partitioned into lines, every line scaled to
  // fill maxW (capped by maxSize), total height <= maxH. font(size, w) -> font string.
  // o: { font, maxW, maxH, maxSize, minSize, lh, ls (tracking in em), upper, gap (em), maxLines, cx, x, top, cy, align }
  // returns { lines:[{ words:[{...w, t, x, width}], size, base, top, width, x0 }], top, bottom }
  P.stack = (c, words, o) => {
    const key = "stk|" + words.map(w => w.w + (w.emph ? "*" : "")).join(" ") + "|" + JSON.stringify([o.id || "", o.maxW, o.maxH, o.maxSize, o.minSize, o.lh, o.ls, o.upper, o.gap, o.maxLines, o.minLines, o.cx, o.x, o.top, o.cy, o.align, o.capH, typeof o.upper === "function" ? "fn" : 0]);
    return P.memo(key, () => {
      const maxW = o.maxW || 920, maxH = o.maxH || 1000, maxSize = o.maxSize || 400, lhK = o.lh || 0.92;
      const ls = o.ls || 0, gapK = o.gap != null ? o.gap : 0.26, capH = o.capH || 0.74;
      const ws = words.map(w => ({ ...w, t: P.txt(w, o.upper) }));
      const wid = ws.map(w => { c.font = o.font(100, w); c.letterSpacing = (ls * 100) + "px"; const m = c.measureText(w.t).width; c.letterSpacing = "0px"; return m; });
      const N = ws.length, maxL = Math.min(N, o.maxLines || 6), minL = Math.min(N, o.minLines || 1);
      let best = null;
      for (let L = minL; L <= maxL; L++) {
        // DP partition minimising squared deviation from equal line widths
        const pre = [0]; wid.forEach((v, i) => pre.push(pre[i] + v + (i ? gapK * 100 : 0)));
        const lw = (a, b) => pre[b] - pre[a] - (a ? gapK * 100 : 0);
        const target = lw(0, N) / L;
        const memo = {};
        const go = (a, k) => {
          const mk = a + "," + k; if (memo[mk]) return memo[mk];
          if (k === 1) { const d = lw(a, N) - target; return (memo[mk] = [d * d, [N]]); }
          let r = [1e18, []];
          for (let b = a + 1; b <= N - k + 1; b++) { const d = lw(a, b) - target; const s = go(b, k - 1); const cost = d * d + s[0]; if (cost < r[0]) r = [cost, [b].concat(s[1])]; }
          return (memo[mk] = r);
        };
        const cuts = go(0, L)[1]; let a = 0; const lines = [];
        for (const b of cuts) { const w100 = lw(a, b); lines.push({ a, b, w100, size: Math.min(maxSize, 100 * maxW / w100) }); a = b; }
        let H = lines.reduce((s, l) => s + l.size * lhK, 0);
        const f = H > maxH ? maxH / H : 1;
        lines.forEach(l => (l.size *= f));
        const sizes = lines.map(l => l.size), mean = sizes.reduce((s, v) => s + v, 0) / L;
        const minS = Math.min(...sizes);
        const score = mean * 0.6 + minS * 0.6 - (o.minSize && minS < o.minSize ? 1000 : 0) - (L > 1 ? (Math.max(...sizes) / minS - 1) * 18 : 0);
        if (!best || score > best.score) best = { score, lines };
      }
      const lines = best.lines;
      const H = lines.reduce((s, l) => s + l.size * lhK, 0);
      let y = o.top != null ? o.top : (o.cy != null ? o.cy - H / 2 : 960 - H / 2);
      const top = y;
      const out = lines.map(l => {
        const size = l.size, s = size / 100, width = l.w100 * s;
        const cx = o.cx != null ? o.cx : 540;
        const x0 = o.align === "left" ? (o.x != null ? o.x : 80) : o.align === "right" ? (o.x != null ? o.x : 1000) - width : cx - width / 2;
        const base = y + size * (capH + (lhK - capH) * 0.5);
        let x = x0;
        const lw = [];
        for (let i = l.a; i < l.b; i++) { lw.push({ ...ws[i], x, width: wid[i] * s, size, base, line: lines.indexOf(l) }); x += wid[i] * s + gapK * size; }
        const line = { words: lw, size, base, top: y, width, x0 };
        y += size * lhK;
        return line;
      });
      return { lines: out, top, bottom: y, all: out.flatMap(l => l.words) };
    });
  };
  // set the font + tracking for a stacked word
  P.setFont = (c, o, w) => { c.font = o.font(w.size, w); c.letterSpacing = ((o.ls || 0) * w.size) + "px"; };

  // ---------------------------------------------------------------- grain ----
  P.grain = (c, S, a = 0.12, mode = "overlay") => {
    const img = S.img(P.T + "grain.png"); if (!img) return;
    const f = Math.floor(S.t * 24), ox = Math.floor(U.hash(f * 1.7) * 512), oy = Math.floor(U.hash(f * 3.1 + 5) * 512);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = mode; c.globalAlpha = a;
    c.fillStyle = c.createPattern(img, "repeat"); c.translate(-ox, -oy); c.fillRect(ox, oy, 1080, 1920); c.restore();
  };
  // grain on an opaque layer (overlay)
  P.grainIn = (lc, S, a = 0.25, w = 1080, h = 1920) => {
    const img = S.img(P.T + "grain.png"); if (!img) return;
    lc.save(); lc.globalCompositeOperation = "overlay"; lc.globalAlpha = a;
    lc.fillStyle = lc.createPattern(img, "repeat"); lc.fillRect(0, 0, w, h); lc.restore();
  };
  // speckle: grain turned into alpha holes (for ink / paint coverage). thr 0..255: higher = fewer holes
  P.speckle = (S, thr = 150) => {
    const img = S.img(P.T + "grain.png"); if (!img) return null;
    return P.cache("pvi-speckle|" + thr, 512, 512, (cc) => {
      cc.drawImage(img, 0, 0); const id = cc.getImageData(0, 0, 512, 512), d = id.data;
      for (let i = 0; i < d.length; i += 4) { const v = d[i]; d[i] = d[i + 1] = d[i + 2] = 0; d[i + 3] = Math.max(0, Math.min(255, (v - thr) * 4)); }
      cc.putImageData(id, 0, 0);
    });
  };
  // knock speckled holes out of a transparent layer's paint
  P.erode = (lc, S, a = 0.8, thr = 150, w = 1080, h = 1920) => {
    const sp = P.speckle(S, thr); if (!sp) return;
    lc.save(); lc.globalCompositeOperation = "destination-out"; lc.globalAlpha = a;
    lc.fillStyle = lc.createPattern(sp, "repeat"); lc.fillRect(0, 0, w, h); lc.restore();
  };
  // luminance -> alpha in place (for thresholded black/white mattes on small canvases)
  P.lumaToAlpha = (cv) => {
    const cc = cv.getContext("2d"), id = cc.getImageData(0, 0, cv.width, cv.height), d = id.data;
    for (let i = 0; i < d.length; i += 4) { const a = Math.max(d[i], d[i + 1], d[i + 2]); if (a < 8) { d[i + 3] = 0; continue; } const k = 255 / a; d[i] = Math.min(255, d[i] * k); d[i + 1] = Math.min(255, d[i + 1] * k); d[i + 2] = Math.min(255, d[i + 2] * k); d[i + 3] = a; }
    cc.putImageData(id, 0, 0); return cv;
  };
  // tint / grade the footage: redraw it with a canvas filter
  P.grade = (c, S, filter, alpha = 1) => { c.save(); c.filter = filter; c.globalAlpha = alpha; c.drawImage(S.footage, 0, 0); c.restore(); };
  P.vignette = (c, a = 0.5, col = "13,6,40") => {
    const g = c.createRadialGradient(540, 860, 300, 540, 960, 1250);
    g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${a})`);
    c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
  };

  // ------------------------------------------------------ inflate shading ----
  function boxBlur(src, w, h, r) {
    const tmp = new Float32Array(w * h), dst = new Float32Array(w * h), inv = 1 / (2 * r + 1);
    for (let y = 0; y < h; y++) {
      let acc = 0; const row = y * w;
      for (let x = -r; x <= r; x++) acc += src[row + Math.min(w - 1, Math.max(0, x))];
      for (let x = 0; x < w; x++) {
        tmp[row + x] = acc * inv;
        acc += src[row + Math.min(w - 1, x + r + 1)] - src[row + Math.max(0, x - r)];
      }
    }
    for (let x = 0; x < w; x++) {
      let acc = 0;
      for (let y = -r; y <= r; y++) acc += tmp[Math.min(h - 1, Math.max(0, y)) * w + x];
      for (let y = 0; y < h; y++) {
        dst[y * w + x] = acc * inv;
        acc += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x];
      }
    }
    return dst;
  }
  P.blurField = (a, w, h, r) => { let f = a; for (let i = 0; i < 3; i++) f = boxBlur(f, w, h, Math.max(1, Math.round(r))); return f; };
  // mask canvas (alpha = shape) -> new canvas shaded as an inflated / domed surface.
  // shade(nx, ny, nz, hgt, x, y) -> [r, g, b] (0..255). r = dome radius px, depth = normal strength
  P.inflate = (mask, r, shade, depth = 1) => {
    const w = mask.width, h = mask.height, mc = mask.getContext("2d");
    const id = mc.getImageData(0, 0, w, h), d = id.data;
    const a = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) a[i] = d[i * 4 + 3] / 255;
    const b = P.blurField(a, w, h, r / 2.2);
    const hg = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) { const v = Math.min(1, b[i] * 1.25); hg[i] = Math.sqrt(Math.max(0, 1 - (1 - v) * (1 - v))) * 0.7 + b[i] * 0.3; }
    const k = r * 0.9 * depth;
    const out = mc.createImageData(w, h), o = out.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (a[i] <= 0.002) continue;
      const xl = x > 0 ? hg[i - 1] : hg[i], xr = x < w - 1 ? hg[i + 1] : hg[i];
      const yu = y > 0 ? hg[i - w] : hg[i], yd = y < h - 1 ? hg[i + w] : hg[i];
      let nx = (xl - xr) * k, ny = (yu - yd) * k, nz = 1;
      const L = Math.hypot(nx, ny, nz); nx /= L; ny /= L; nz /= L;
      const col = shade(nx, ny, nz, hg[i], x, y);
      o[i * 4] = col[0]; o[i * 4 + 1] = col[1]; o[i * 4 + 2] = col[2]; o[i * 4 + 3] = d[i * 4 + 3];
    }
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    cv.getContext("2d").putImageData(out, 0, 0);
    return cv;
  };
  // colour ramp helper: stops [[t, [r,g,b]], ...]
  P.ramp = (t, st) => {
    if (t <= st[0][0]) return st[0][1];
    for (let i = 1; i < st.length; i++) if (t <= st[i][0]) { const a = st[i - 1], b = st[i], f = (t - a[0]) / (b[0] - a[0]); return [a[1][0] + (b[1][0] - a[1][0]) * f, a[1][1] + (b[1][1] - a[1][1]) * f, a[1][2] + (b[1][2] - a[1][2]) * f]; }
    return st[st.length - 1][1];
  };
  P.rgb = hex => { const n = parseInt(hex.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  // violet studio chrome: reflect the view vector into a sky / horizon / floor environment
  P.chromeEnv = (tint) => {
    const sky = [[-1, [255, 255, 255]], [-0.5, [236, 228, 255]], [-0.2, [170, 150, 245]], [-0.04, [120, 96, 220]], [0.0, [255, 236, 250]], [0.03, [30, 16, 70]], [0.22, [44, 24, 100]], [0.55, [150, 70, 190]], [1, [255, 150, 210]]];
    return (nx, ny, nz, x = 0) => {
      const rx = 2 * nz * nx, ry = 2 * nz * ny + 0.06 * Math.sin(x * 0.012) + 0.05;
      let col = P.ramp(ry, sky).slice();
      // softbox highlights
      const sb = Math.exp(-(((rx + 0.45) / 0.22) ** 2) - (((ry + 0.62) / 0.16) ** 2)) + 0.7 * Math.exp(-(((rx - 0.55) / 0.12) ** 2) - (((ry + 0.35) / 0.3) ** 2));
      col = col.map(v => Math.min(255, v + sb * 255));
      if (tint) col = col.map((v, j) => v * 0.75 + tint[j] * 0.25);
      return col;
    };
  };

  // -------------------------------------------------------------- doodles ----
  // hand-drawn wobbly polyline from points, drawn on up to progress p (0..1)
  P.drawOn = (c, pts, p) => {
    if (p <= 0 || pts.length < 2) return;
    let tot = 0; const seg = [];
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); tot += l; }
    let rem = tot * U.clamp(p);
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length && rem > 0; i++) {
      const l = seg[i - 1], f = Math.min(1, rem / l);
      c.lineTo(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f); rem -= l;
    }
    c.stroke();
  };
  P.wobble = (pts, amt, seed) => pts.map((q, i) => [q[0] + U.noise1(i * 0.7 + seed) * amt, q[1] + U.noise1(i * 0.7 + seed + 50) * amt]);
  P.starPts = (cx, cy, r, n = 5, inner = 0.45, rot = -Math.PI / 2) => {
    const pts = [];
    for (let i = 0; i <= n * 2; i++) { const a = rot + i * Math.PI / n, rr = i % 2 ? r * inner : r; pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
    return pts;
  };
  P.circlePts = (cx, cy, rx, ry, turns = 1.08, n = 60, a0 = -2.2) => { const pts = []; for (let i = 0; i <= n; i++) { const a = a0 + i / n * Math.PI * 2 * turns; pts.push([cx + Math.cos(a) * rx * (1 + 0.04 * Math.sin(i)), cy + Math.sin(a) * ry]); } return pts; };
  // 4-point sparkle (filled)
  P.sparkle = (c, x, y, r, rot = 0) => {
    c.save(); c.translate(x, y); c.rotate(rot); c.beginPath();
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; c.quadraticCurveTo(Math.cos(a + Math.PI / 4) * r * 0.12, Math.sin(a + Math.PI / 4) * r * 0.12, Math.cos(a + Math.PI / 2) * r, Math.sin(a + Math.PI / 2) * r); }
    c.closePath(); c.fill(); c.restore();
  };
  P.sparkleStart = (c, x, y, r) => { c.save(); c.translate(x, y); c.beginPath(); c.moveTo(r, 0); for (let i = 1; i <= 4; i++) { const a = i * Math.PI / 2, m = a - Math.PI / 4; c.quadraticCurveTo(Math.cos(m) * r * 0.14, Math.sin(m) * r * 0.14, Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.restore(); };
  // filled star polygon
  P.star = (c, x, y, r, n = 5, inner = 0.45, rot = -Math.PI / 2) => { const p = P.starPts(x, y, r, n, inner, rot); c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); };

  // --------------------------------------------------------------- arc text ----
  // per-character placement along a circle; returns [{ch, a, w}] with a = centre angle (clockwise from +x)
  P.arcLayout = (c, str, r, a0, tracking = 0) => {
    const out = []; let a = a0;
    for (const ch of str) { const w = c.measureText(ch).width + tracking; const da = w / r; out.push({ ch, a: a + da / 2, w }); a += da; }
    return out;
  };

  window.PVI = P;
})();
