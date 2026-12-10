// Poster / living-room shared helpers (window.PLR). Loaded for every render: no VFX.style here.
// Mixed-media scrapbook kit: torn paper, tape, textures, hand-drawn doodles, poster layouts.
(function () {
  const P = {};
  P.T = "assets/tex/poster-living-room/";
  P.A = (...names) => names.map(n => P.T + n);
  P.img = (S, n) => S.img(P.T + n);

  P.C = {
    cream: "#f3e9d4", paper: "#efe3c8", kraft: "#b88a5a", sage: "#8fa585", sageDk: "#4f6148",
    tomato: "#e04a2c", mustard: "#e8b13a", ink: "#1b1612", sky: "#6cb4e4", blue: "#2c5cae",
    pink: "#ef9aa8", olive: "#6b6a3a", white: "#fbf7ee",
  };

  // scene anchors measured in the raw 1080x1920 clip (static camera). Boxes: [x0,y0,x1,y1]
  P.SCENE = {
    frames: {
      A: { outer: [250, 100, 450, 357], print: [301, 147, 405, 300] },
      B: { outer: [485, 142, 687, 340], print: [525, 185, 649, 302] },
      E: { outer: [250, 395, 475, 700], print: [305, 461, 429, 636] },
      F: { outer: [507, 372, 674, 595], print: [545, 415, 642, 560] },
      G: { outer: [712, 256, 795, 376], print: [732, 280, 776, 352] },
      H: { outer: [699, 392, 812, 545], print: [732, 427, 782, 512] },
      D: { outer: [100, 282, 222, 462], print: [128, 318, 196, 428] },
      I: { outer: [103, 511, 222, 660], print: [128, 538, 196, 632] },
      K: { outer: [513, 625, 655, 735], print: [540, 650, 630, 720] },
      L: { outer: [108, 120, 205, 258], print: [118, 132, 196, 246] },
    },
    lampOrange: { shade: [85, 720, 270, 785], glow: [180, 770], base: [178, 850] },
    lampWhite: { shade: [718, 608, 895, 745], glow: [806, 690] },
    sideboardTop: 930, sofaTop: 1100, wallRight: 915,
  };
  P.box = (S, b) => {
    const [x0, y0] = S.map(b[0], b[1]), [x1, y1] = S.map(b[2], b[3]);
    return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
  };
  P.out = S => 1 - U.inCubic(S.outP);
  P.j = (seed, amp = 1) => (U.hash(seed) * 2 - 1) * amp;
  P.show = (w, lt, len = 0.22, lead = 0.05) => U.inv(w.t0 - lead, w.t0 - lead + len, lt);
  P.bare = s => s.replace(/[.,!?;:"]+$/, "");
  P.keyIdx = words => { const e = words.findIndex(w => w.emph); if (e >= 0) return e; let b = 0; words.forEach((w, i) => { if (w.w.length > words[b].w.length) b = i; }); return b; };
  P.shadow = (c, blur = 18, a = 0.5, oy = 6, ox = 0, col = "14,8,3") => { c.shadowColor = `rgba(${col},${a})`; c.shadowBlur = blur; c.shadowOffsetX = ox; c.shadowOffsetY = oy; };
  P.noShadow = c => { c.shadowColor = "transparent"; c.shadowBlur = 0; c.shadowOffsetX = 0; c.shadowOffsetY = 0; };
  P.segKey = S => S.text + "|" + S.seed;

  // ------------------------------------------------------------- caches ----
  // persistent canvases keyed by a stable string (content must depend only on the key)
  const cache = new Map();
  P.cache = (key, w, h, draw) => {
    w = Math.max(1, Math.ceil(w)); h = Math.max(1, Math.ceil(h));
    const e = cache.get(key);
    if (e && e.width === w && e.height === h) return e;
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    draw(cv.getContext("2d"), cv);
    cache.set(key, cv);
    if (cache.size > 220) cache.delete(cache.keys().next().value);
    return cv;
  };
  const memo = new Map();
  P.memo = (key, fn) => { if (memo.has(key)) return memo.get(key); const v = fn(); memo.set(key, v); if (memo.size > 400) memo.delete(memo.keys().next().value); return v; };

  // pattern from an image with offset/scale/rotation in the current transform
  P.pat = (c, img, s = 1, ox = 0, oy = 0, rot = 0) => {
    const p = c.createPattern(img, "repeat");
    if (p && p.setTransform) p.setTransform(new DOMMatrix().translate(ox, oy).rotate(rot).scale(s));
    return p;
  };
  // erase by an alpha mask texture (destination-out), current path region or whole canvas
  P.erode = (c, img, a = 1, s = 1, ox = 0, oy = 0, rot = 0) => {
    if (!img) return;
    c.save(); c.globalCompositeOperation = "destination-out"; c.globalAlpha = a;
    c.fillStyle = P.pat(c, img, s, ox, oy, rot);
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    c.restore();
  };
  // overlay a texture onto what is already drawn (source-atop keeps alpha)
  P.texAtop = (c, img, op = "multiply", a = 1, s = 1, ox = 0, oy = 0) => {
    if (!img) return;
    c.save(); c.globalCompositeOperation = op; c.globalAlpha = a;
    c.fillStyle = P.pat(c, img, s, ox, oy); c.fillRect(-4000, -4000, 8000, 8000);
    c.restore();
  };

  // film grain over a region
  P.grain = (c, S, amt = 0.12, x = 0, y = 0, w = 1080, h = 1920) => {
    const g = P.img(S, "grain.jpg"); if (!g) return;
    const f = Math.floor(S.t * 24);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.globalCompositeOperation = "overlay"; c.globalAlpha = amt;
    c.fillStyle = P.pat(c, g, 1, -Math.floor(U.hash(f) * 512), -Math.floor(U.hash(f + 7) * 512));
    c.fillRect(x, y, w, h); c.restore();
  };

  // tint a layer to sit in the lamp-lit room: warm near the lamps, darker toward the bottom/edges
  P.relight = (c, S, a = 1) => {
    c.save(); c.globalCompositeOperation = "source-atop";
    const [ox, oy] = S.map(180, 770), [wx, wy] = S.map(806, 690);
    let g = c.createRadialGradient(ox, oy, 0, ox, oy, 520);
    g.addColorStop(0, `rgba(255,140,50,${0.28 * a})`); g.addColorStop(1, "rgba(255,140,50,0)");
    c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
    g = c.createRadialGradient(wx, wy, 0, wx, wy, 420);
    g.addColorStop(0, `rgba(255,214,150,${0.16 * a})`); g.addColorStop(1, "rgba(255,214,150,0)");
    c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
    g = c.createLinearGradient(0, 300, 0, 1900);
    g.addColorStop(0, "rgba(30,16,6,0)"); g.addColorStop(0.55, `rgba(30,16,6,${0.10 * a})`); g.addColorStop(1, `rgba(20,10,4,${0.42 * a})`);
    c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
    g = c.createLinearGradient(0, 0, 1080, 0);
    g.addColorStop(0, `rgba(20,10,4,${0.10 * a})`); g.addColorStop(0.45, "rgba(20,10,4,0)"); g.addColorStop(1, `rgba(20,10,4,${0.22 * a})`);
    c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
    c.restore();
  };
  P.vignette = (c, a = 0.5) => {
    const g = c.createRadialGradient(540, 860, 300, 540, 900, 1300);
    g.addColorStop(0, "rgba(10,6,3,0)"); g.addColorStop(1, `rgba(10,6,3,${a})`);
    c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
  };
  P.glow = (c, x, y, r, col = "255,170,80", a = 0.5, op = "screen") => {
    c.save(); c.globalCompositeOperation = op;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.4, `rgba(${col},${a * 0.45})`); g.addColorStop(1, `rgba(${col},0)`);
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
  };

  // --------------------------------------------------------- torn paper ----
  P.tornPath = (c, x, y, w, h, seed, o = {}) => {
    const jag = o.jag != null ? o.jag : 5, step = o.step || 7, sides = o.sides || "tblr";
    c.beginPath(); c.moveTo(x, y);
    const edge = (x0, y0, x1, y1, torn, s) => {
      const len = Math.hypot(x1 - x0, y1 - y0) || 1, n = torn ? Math.max(2, Math.round(len / step)) : 1;
      const nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
      for (let i = 1; i <= n; i++) {
        const t = i / n; let d = 0;
        if (torn && i < n) d = (U.noise1(s * 3.7 + i * 0.23) * 0.75 + (U.hash(s * 7.31 + i * 1.7) - 0.5) * 0.7) * jag;
        c.lineTo(x0 + (x1 - x0) * t + nx * d, y0 + (y1 - y0) * t + ny * d);
      }
    };
    edge(x, y, x + w, y, sides.includes("t"), seed + 1);
    edge(x + w, y, x + w, y + h, sides.includes("r"), seed + 2);
    edge(x + w, y + h, x, y + h, sides.includes("b"), seed + 3);
    edge(x, y + h, x, y, sides.includes("l"), seed + 4);
    c.closePath();
  };
  // a piece of paper: rim (white torn core), textured fill, crumple shading, light falloff, shadow
  // o: seed, tex (img), texS, col (base colour, multiplied over tex), sides, jag, shadow [blur,a,oy,ox], rim, crumple(img), crA
  P.paper = (c, x, y, w, h, o = {}) => {
    const seed = o.seed || 1, sides = o.sides != null ? o.sides : "tblr", jag = o.jag != null ? o.jag : 5;
    const sh = o.shadow === false ? null : (o.shadow || [16, 0.45, 6, 2]);
    c.save();
    if (sh) P.shadow(c, sh[0], sh[1], sh[2], sh[3] || 0);
    if (o.rim !== false && sides) {
      P.tornPath(c, x - 2.5, y - 2.5, w + 5, h + 5, seed + 50, { jag: jag * 1.15, step: o.step, sides });
      c.fillStyle = o.rimCol || "#f7f2e6"; c.fill(); P.noShadow(c);
    }
    P.tornPath(c, x, y, w, h, seed, { jag, step: o.step, sides });
    c.fillStyle = o.col || "#efe4cc"; c.fill(); P.noShadow(c);
    c.save(); c.clip();
    if (o.tex) {
      c.globalCompositeOperation = o.col && o.texOp !== "normal" ? (o.texOp || "multiply") : "source-over";
      c.globalAlpha = o.texA != null ? o.texA : 1;
      c.fillStyle = P.pat(c, o.tex, o.texS || 1, x - U.hash(seed) * 600, y - U.hash(seed + 3) * 600);
      c.fillRect(x - 10, y - 10, w + 20, h + 20);
      c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
    }
    if (o.crumple) {
      c.globalCompositeOperation = "overlay"; c.globalAlpha = o.crA != null ? o.crA : 0.35;
      c.fillStyle = P.pat(c, o.crumple, o.crS || 1, x - U.hash(seed + 9) * 700, y - U.hash(seed + 11) * 700);
      c.fillRect(x - 10, y - 10, w + 20, h + 20);
      c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
    }
    if (o.light !== false) {
      const g = c.createLinearGradient(x, y, x + w * 0.5, y + h);
      g.addColorStop(0, "rgba(255,250,235,0.10)"); g.addColorStop(1, "rgba(60,35,15,0.16)");
      c.fillStyle = g; c.fillRect(x, y, w, h);
    }
    c.restore();
    c.restore();
  };

  // washi / masking tape strip centred at (x,y)
  P.tape = (c, x, y, w, h, rot, o = {}) => {
    const seed = o.seed || 3, col = o.col || "rgba(236,222,190,0.78)";
    c.save(); c.translate(x, y); c.rotate(rot);
    P.shadow(c, 4, 0.18, 1.5);
    c.beginPath();
    const n = Math.max(3, Math.round(h / 6));
    c.moveTo(-w / 2, -h / 2); c.lineTo(w / 2, -h / 2);
    for (let i = 1; i <= n; i++) c.lineTo(w / 2 + (i % 2 ? -1 : 1) * (2 + U.hash(seed + i) * 3), -h / 2 + h * i / n);
    c.lineTo(-w / 2, h / 2);
    for (let i = 1; i <= n; i++) c.lineTo(-w / 2 + (i % 2 ? 1 : -1) * (2 + U.hash(seed + 20 + i) * 3), h / 2 - h * i / n);
    c.closePath(); c.fillStyle = col; c.fill(); P.noShadow(c);
    c.save(); c.clip();
    if (o.stripe) { c.fillStyle = o.stripe; for (let k = -w; k < w; k += o.gap || 22) { c.beginPath(); c.moveTo(k, -h / 2); c.lineTo(k + 10, -h / 2); c.lineTo(k + 10 + h * 0.6, h / 2); c.lineTo(k + h * 0.6, h / 2); c.fill(); } }
    if (o.dots) { c.fillStyle = o.dots; for (let k = -w / 2 + 10; k < w / 2; k += 18) for (let r = -1; r <= 1; r++) { c.beginPath(); c.arc(k + (r & 1) * 9, r * h * 0.3, 3, 0, 7); c.fill(); } }
    if (o.grid) { c.strokeStyle = o.grid; c.lineWidth = 1.5; for (let k = -w / 2; k < w / 2; k += 12) { c.beginPath(); c.moveTo(k, -h / 2); c.lineTo(k, h / 2); c.stroke(); } for (let k = -h / 2; k < h / 2; k += 12) { c.beginPath(); c.moveTo(-w / 2, k); c.lineTo(w / 2, k); c.stroke(); } }
    const g = c.createLinearGradient(0, -h / 2, 0, h / 2);
    g.addColorStop(0, "rgba(255,255,255,0.22)"); g.addColorStop(0.5, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(0,0,0,0.06)");
    c.fillStyle = g; c.fillRect(-w / 2 - 6, -h / 2, w + 12, h);
    c.restore(); c.restore();
  };
  // push pin / thumbtack (top view)
  P.pin = (c, x, y, r = 13, col = "#d8432b") => {
    c.save(); P.shadow(c, 6, 0.45, 4, 3);
    c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = col; c.fill(); P.noShadow(c);
    const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, 1, x, y, r);
    g.addColorStop(0, "rgba(255,255,255,0.75)"); g.addColorStop(0.35, "rgba(255,255,255,0.08)"); g.addColorStop(1, "rgba(0,0,0,0.3)");
    c.fillStyle = g; c.fill(); c.restore();
  };

  // ------------------------------------------------------------ layout ----
  P.measure = (c, t, font, ls = 0) => { c.font = font; c.letterSpacing = ls + "px"; const m = c.measureText(t).width; c.letterSpacing = "0px"; return m; };
  // balanced line breaks: words -> arrays of words, about `target` characters per line
  P.breakLines = (words, target, txt = w => w.w, maxLines = 99) => {
    const N = words.length; if (!N) return [];
    const len = words.map(w => txt(w).length);
    const tot = len.reduce((a, b) => a + b, 0) + N - 1;
    const k = Math.max(1, Math.min(N, maxLines, Math.round(tot / target) || 1));
    const tgt = tot / k, INF = 1e9;
    const dp = [], from = [];
    for (let a = 0; a <= k; a++) { dp.push(new Array(N + 1).fill(INF)); from.push(new Array(N + 1).fill(-1)); }
    dp[0][0] = 0;
    for (let a = 1; a <= k; a++) for (let i = 1; i <= N; i++) for (let j = a - 1; j < i; j++) {
      if (dp[a - 1][j] >= INF) continue;
      let L = -1; for (let q = j; q < i; q++) L += len[q] + 1;
      let cost = (L - tgt) * (L - tgt);
      if (i < N && /,$/.test(words[i - 1].w)) cost -= tgt;
      if (i < N && /[.!?;:]$/.test(words[i - 1].w)) cost -= tgt * 2;
      const v = dp[a - 1][j] + cost;
      if (v < dp[a][i]) { dp[a][i] = v; from[a][i] = j; }
    }
    const out = []; let i = N;
    for (let a = k; a > 0; a--) { const j = from[a][i]; out.unshift(words.slice(j, i)); i = j; }
    return out;
  };
  // flow words into lines inside maxW x maxH, shrinking the size until it fits
  // o: maxW, maxH, size, min, font(s,w), lh, gap (em), ls(s,w), txt(w), maxLines
  P.flow = (c, words, o) => {
    const txt = o.txt || (w => w.w);
    const run = s => {
      const gap = s * (o.gap != null ? o.gap : 0.28), lines = []; let cur = { items: [], width: 0 };
      for (const w of words) {
        const t = txt(w), f = o.font(s, w), ls = o.ls ? o.ls(s, w) : 0, ww = P.measure(c, t, f, ls);
        const nx = cur.items.length ? cur.width + gap : 0;
        if (cur.items.length && nx + ww > o.maxW) { lines.push(cur); cur = { items: [], width: 0 }; }
        const x = cur.items.length ? cur.width + gap : 0;
        cur.items.push({ w, t, f, ls, x, width: ww }); cur.width = x + ww;
      }
      if (cur.items.length) lines.push(cur);
      return lines;
    };
    let s = o.size, lines = null;
    for (; s > (o.min || 20); s -= 2) {
      lines = run(s);
      const W = Math.max(...lines.map(l => l.width)), Hh = lines.length * s * (o.lh || 1.05);
      if (W <= o.maxW && Hh <= (o.maxH || 1e9) && (!o.maxLines || lines.length <= o.maxLines)) break;
    }
    if (!lines) lines = run(s);
    const lh = s * (o.lh || 1.05);
    lines.forEach((l, i) => { l.y = i * lh; l.i = i; });
    return { s, lines, lh, height: lines.length * lh, width: Math.max(...lines.map(l => l.width)) };
  };
  // poster stack: lines of words, each line scaled to fill maxW (font size per line), capped by maxSize,
  // then the whole block scaled to fit maxH. o: target chars/line, font(s,w), maxW, maxH, maxSize, lh, gap, ls, txt
  P.stack = (c, words, o) => {
    // fill mode: widen the lines (more characters each) until the block fits maxH without shrinking
    if (o.fill && !o.groups && o.maxH) {
      let best = null;
      for (let t = o.target || 8; t <= 60; t += 1) {
        const r = P.stack(c, words, Object.assign({}, o, { fill: false, target: t, noScale: true }));
        if (r.height <= o.maxH) { best = r; break; }
        if (r.lines.length === 1) break;
      }
      if (best) return best;
    }
    const txt = o.txt || (w => w.w);
    const groups = o.groups || P.breakLines(words, o.target || 10, txt, o.maxLines || 99);
    const lines = groups.map(g => {
      const B = 100, gap = B * (o.gap != null ? o.gap : 0.25);
      let x = 0; const items = g.map((w, k) => { const t = txt(w), ww = P.measure(c, t, o.font(B, w), o.ls ? o.ls(B, w) : 0); const it = { w, t, x, width: ww }; x += ww + (k < g.length - 1 ? gap : 0); return it; });
      const s = Math.min(o.maxSize || 400, B * o.maxW / x);
      const k = s / B;
      items.forEach(it => { it.x *= k; it.width *= k; it.f = o.font(s, it.w); it.ls = o.ls ? o.ls(s, it.w) : 0; });
      return { items, width: x * k, s };
    });
    let H = lines.reduce((a, l) => a + l.s * (o.lh || 0.95), 0);
    let sc = 1;
    if (o.maxH && H > o.maxH && !o.noScale) {
      sc = o.maxH / H;
      lines.forEach(l => { l.s *= sc; l.width *= sc; l.items.forEach(it => { it.x *= sc; it.width *= sc; it.f = o.font(l.s, it.w); it.ls = o.ls ? o.ls(l.s, it.w) : 0; }); });
      H = o.maxH;
    }
    let y = 0;
    lines.forEach((l, i) => { l.i = i; y += l.s * (o.lh || 0.95); l.y = y; });   // l.y = baseline from block top
    return { lines, height: y };
  };
  P.items = L => { const out = []; L.lines.forEach(l => l.items.forEach(it => { it.line = l; out.push(it); })); return out; };

  // baseline y that jumps past his head band (raw y 680..1000 mapped) for two-zone layouts
  P.skipHead = (S, y, lh, a0 = 680, b0 = 1000) => {
    const [, a] = S.map(540, a0), [, b] = S.map(540, b0);
    if (y + lh * 0.12 > a && y - lh * 0.8 < b) return b + lh * 0.82;
    return y;
  };

  // text helpers
  P.text = (c, t, x, y, font, ls = 0) => { c.font = font; c.letterSpacing = ls + "px"; c.fillText(t, x, y); c.letterSpacing = "0px"; };

  // ------------------------------------------------------------ doodles ----
  // polyline drawn up to prog (0..1) of its length
  P.path = (c, pts, prog = 1, move = true) => {
    if (pts.length < 2 || prog <= 0) return;
    let L = 0; const seg = [];
    for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
    let rem = L * U.clamp(prog);
    if (move) c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length && rem > 0; i++) {
      const d = seg[i - 1];
      if (d <= rem) { c.lineTo(pts[i][0], pts[i][1]); rem -= d; }
      else { const f = rem / d; c.lineTo(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f); rem = 0; }
    }
  };
  P.len = pts => { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; };
  // several strokes drawn one after another as prog runs 0..1
  P.strokes = (c, list, prog, o = {}) => {
    const lens = list.map(P.len), tot = lens.reduce((a, b) => a + b, 0) || 1;
    let acc = 0;
    c.save(); c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = o.col || "#1b1612"; c.lineWidth = o.w || 8;
    if (o.a != null) c.globalAlpha = o.a;
    list.forEach((pts, i) => {
      const a0 = acc / tot, a1 = (acc + lens[i]) / tot; acc += lens[i];
      const p = U.inv(a0, a1, prog); if (p <= 0) return;
      c.beginPath(); P.path(c, pts, p); c.stroke();
      if (o.streak) { c.save(); c.globalAlpha = (o.a != null ? o.a : 1) * 0.35; c.lineWidth = (o.w || 8) * 0.35; c.strokeStyle = o.streak; c.translate(-(o.w || 8) * 0.18, -(o.w || 8) * 0.18); c.beginPath(); P.path(c, pts, p); c.stroke(); c.restore(); }
    });
    c.restore();
  };
  // hand-drawn shapes (point lists)
  P.shLoop = (cx, cy, rx, ry, seed, turns = 1.18, start = -2.3) => {
    const pts = [], n = 64 * turns;
    for (let i = 0; i <= n; i++) {
      const t = i / n, a = start + t * turns * Math.PI * 2;
      const wob = 1 + U.noise1(seed + t * 5) * 0.05 + t * 0.05;
      pts.push([cx + Math.cos(a) * rx * wob + t * rx * 0.04, cy + Math.sin(a) * ry * wob - t * ry * 0.06]);
    }
    return pts;
  };
  P.shStar = (cx, cy, r, seed, rot = 0) => {
    const v = []; for (let k = 0; k <= 5; k++) { const a = -Math.PI / 2 + rot + k * Math.PI * 4 / 5; const rr = r * (1 + P.j(seed + k, 0.08)); v.push([cx + Math.cos(a) * rr + P.j(seed + k * 3, r * 0.05), cy + Math.sin(a) * rr + P.j(seed + k * 5, r * 0.05)]); }
    v[5] = [v[5][0] + r * 0.08, v[5][1] - r * 0.03];
    const pts = [];
    for (let k = 0; k < 5; k++) for (let i = 0; i < 8; i++) { const t = i / 8; const b = Math.sin(t * Math.PI) * r * 0.03 * P.j(seed + k * 9, 1); const dx = v[k + 1][0] - v[k][0], dy = v[k + 1][1] - v[k][1], L = Math.hypot(dx, dy) || 1; pts.push([v[k][0] + dx * t - dy / L * b, v[k][1] + dy * t + dx / L * b]); }
    pts.push(v[5]); return pts;
  };
  P.shArrow = (x0, y0, x1, y1, bend = 0.25, seed = 1, head = 34) => {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = x1 - x0, dy = y1 - y0;
    const cx = mx - dy * bend, cy = my + dx * bend;
    const shaft = []; for (let i = 0; i <= 30; i++) { const t = i / 30, u = 1 - t; shaft.push([u * u * x0 + 2 * u * t * cx + t * t * x1 + P.j(seed + i, 1.2), u * u * y0 + 2 * u * t * cy + t * t * y1 + P.j(seed + i * 3, 1.2)]); }
    const tx = x1 - (2 * 0.05 * (cx - x0) + 2 * 0.95 * (x1 - cx)), ty = y1 - (2 * 0.05 * (cy - y0) + 2 * 0.95 * (y1 - cy));
    const a = Math.atan2(-ty, -tx);
    const h1 = [[x1 + Math.cos(a + 0.5) * head, y1 + Math.sin(a + 0.5) * head], [x1, y1]];
    const h2 = [[x1, y1], [x1 + Math.cos(a - 0.45) * head * 0.95, y1 + Math.sin(a - 0.45) * head * 0.95]];
    return [shaft, h1, h2];
  };
  P.shSquig = (x0, x1, y, amp, waves, seed) => {
    const pts = [], n = Math.max(20, waves * 12);
    for (let i = 0; i <= n; i++) { const t = i / n; pts.push([x0 + (x1 - x0) * t, y + Math.sin(t * waves * Math.PI * 2 + seed) * amp * (0.8 + 0.2 * U.noise1(seed + t * 6)) + P.j(seed + i, 0.8)]); }
    return pts;
  };
  P.shUnder = (x0, x1, y, seed, sag = 6) => {
    const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24; pts.push([x0 + (x1 - x0) * t, y + Math.sin(t * Math.PI) * sag + t * P.j(seed, 8) + P.j(seed + i, 0.7)]); }
    const e = pts[pts.length - 1]; pts.push([e[0] - 26, e[1] + 9]); return pts;
  };
  P.shScribble = (x, y, w, h, seed, n = 9) => {
    const pts = []; for (let i = 0; i <= n; i++) { const t = i / n; pts.push([x + (i % 2 ? w : 0) + P.j(seed + i, w * 0.06), y + h * t + P.j(seed + i * 7, h * 0.03)]); }
    return pts;
  };
  P.shSpark = (cx, cy, r, seed) => {
    const out = []; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4 + P.j(seed + k, 0.12); out.push([[cx - Math.cos(a) * r, cy - Math.sin(a) * r], [cx + Math.cos(a) * r, cy + Math.sin(a) * r]]); }
    return out;
  };
  P.shCrown = (cx, by, w, h, seed) => {
    const x0 = cx - w / 2, pts = [[x0, by]];
    const peaks = [[0, -h], [0.25, -h * 0.45], [0.5, -h * 1.1], [0.75, -h * 0.45], [1, -h]];
    peaks.forEach(([t, dy]) => pts.push([x0 + w * t + P.j(seed + t * 9, 4), by + dy + P.j(seed + t * 13, 4)]));
    pts.push([x0 + w, by]); pts.push([x0 - 4, by + 3]);
    return pts;
  };

  // offscreen crayon / pastel stroke text: fill + tooth erosion (cached per key)
  P.waxWord = (S, key, t, font, col, pad = 30, tooth = 0.75, ls = 0) => {
    const ms = U.layer("plr-measure", 8, 8).c; ms.font = font; ms.letterSpacing = ls + "px";
    const m = ms.measureText(t), w = m.width + pad * 2, h = (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) + pad * 2;
    return { cv: P.cache(key, w, h, (c) => {
      c.font = font; c.letterSpacing = ls + "px"; c.textBaseline = "alphabetic"; c.fillStyle = col;
      c.fillText(t, pad, pad + m.actualBoundingBoxAscent);
      const tt = P.img(S, "tooth.png"); if (tt) P.erode(c, tt, tooth, 0.8, U.hash(key.length) * 300, 0);
    }), ox: pad, oy: pad + m.actualBoundingBoxAscent, w: m.width };
  };

  window.PLR = P;
})();
