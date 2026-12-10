// POSTER / ROUGE RED shared helpers (namespace window.PRR). Never calls VFX.style.
// Bold street & sports poster kit: paint, paper, tape, marker, halftone, grain.
(function () {
  const C = {
    ox: "#4a0a12", wine: "#250509", tomato: "#ec4a2c", red: "#c8161d", cream: "#f1e3c8",
    bone: "#f7efdf", ink: "#141012", black: "#0a0809", acid: "#e2f43a", cobalt: "#2448d8", kraft: "#b88a5a",
  };
  const P = { C };
  const DIR = "assets/tex/poster-rouge-red/";
  P.T = n => DIR + n;
  P.ALL = ["paper.jpg", "wrinkle.jpg", "erode.png", "grain.jpg", "cardboard.jpg", "cloth.jpg", "spray.png", "chenille.jpg"].map(n => DIR + n);
  P.img = (S, n) => S.img(DIR + n);

  // ------------------------------------------------------------ text basics
  P.up = ws => ws.map(w => ({ ...w, w: w.w.toUpperCase() }));
  P.on = (w, lt, lead = 0.03) => lt >= w.t0 - lead;
  P.k = (w, lt, len = 0.22, lead = 0.04) => U.inv(w.t0 - lead, w.t0 - lead + len, lt);
  P.out = S => 1 - U.inCubic(S.outP);
  P.cap = (c, s = "H") => c.measureText(s).actualBoundingBoxAscent;
  P.strip = s => s.replace(/[*]/g, "");
  P.bare = s => s.replace(/[.,!?:;]+$/, "");

  // largest size <= size at which words wrap into <= maxLines of maxW
  P.fit = (c, words, maxW, maxLines, size, fontFn, min = 28, gapK = null) => {
    let s = size;
    for (;;) {
      c.font = fontFn(s);
      const lines = U.lines(c, words, maxW, gapK != null ? s * gapK : null);
      const widest = Math.max(...lines.map(l => l.width));
      if ((lines.length <= maxLines && widest <= maxW) || s <= min) return { size: s, lines };
      s -= 3;
    }
  };

  // largest size whose wrapped lines fit a w x h box; returns { size, lines, asc, lh }
  P.fitBox = (c, words, w, h, fontFn, maxSize = 200, lead = 1.12, minSize = 26, gapK = 0.24) => {
    let s = maxSize;
    for (;;) {
      c.font = fontFn(s);
      const lines = U.lines(c, words, w, s * gapK);
      const asc = c.measureText("H").actualBoundingBoxAscent, lh = asc * lead;
      const widest = Math.max(...lines.map(l => l.width));
      if ((widest <= w && asc + (lines.length - 1) * lh <= h) || s <= minSize) return { size: s, lines, asc, lh };
      s -= 3;
    }
  };
  // outlines of text that pass over the person (draw AFTER S.person): build with draw(g), kept only over the matte
  P.ghost = (c, S, draw, a = 1, noHead = false) => {
    const m = S.matte; if (!m) return;
    const L = U.layer("prr-ghost"); draw(L.c);
    L.c.setTransform(1, 0, 0, 1, 0, 0); L.c.globalCompositeOperation = "destination-in"; L.c.drawImage(m, 0, 0);
    if (noHead) {
      L.c.globalCompositeOperation = "destination-out";
      const h = S.head, gr = L.c.createLinearGradient(0, h.y1 - 10, 0, h.y1 + 50);
      gr.addColorStop(0, "#000"); gr.addColorStop(1, "rgba(0,0,0,0)"); L.c.fillStyle = gr; L.c.fillRect(h.x0 - 80, 0, h.w + 160, h.y1 + 50);
    }
    c.save(); c.globalAlpha = a; c.drawImage(L.cv, 0, 0); c.restore();
  };

  // split words into n lines, balancing characters
  P.split = (words, n) => {
    const tot = words.reduce((a, w) => a + w.w.length + 1, 0);
    const out = []; let cur = [], acc = 0, k = 1;
    words.forEach((w, i) => {
      const left = words.length - i;
      const need = n - out.length - 1;           // lines still to open after this one
      const L = w.w.length + 1;
      if (cur.length && out.length < n - 1 && (acc + L / 2 > tot * k / n || left <= need)) { out.push(cur); cur = []; k++; }
      cur.push(w); acc += L;
    });
    if (cur.length) out.push(cur);
    return out;
  };

  // justified mega stack: every line is sized to fill width W. Returns { lines:[{words,size,w,asc,y}], h }
  // fontFn(size), capK = line advance in cap heights, maxSize cap per line
  P.stack = (c, words, W, Hmax, fontFn, { gap = 0.22, lead = 0.16, maxSize = 520, minLines = 1, maxLines = 6 } = {}) => {
    let best = null;
    for (let n = Math.max(1, minLines); n <= Math.min(maxLines, words.length); n++) {
      const groups = P.split(words, n);
      let h = 0; const lines = [];
      for (const g of groups) {
        c.font = fontFn(100);
        const sp = 100 * gap;
        const w100 = g.reduce((a, w, i) => a + c.measureText(w.w).width + (i ? sp : 0), 0);
        let s = Math.min(maxSize, 100 * W / w100);
        c.font = fontFn(s);
        const asc = c.measureText("H").actualBoundingBoxAscent;
        let x = 0; const ws = g.map((w, i) => { const ww = c.measureText(w.w).width; const o = { ...w, x, width: ww }; x += ww + s * gap; return o; });
        lines.push({ words: ws, size: s, w: x - s * gap, asc });
        h += asc * (1 + lead);
      }
      h -= lines[lines.length - 1].asc * lead;
      if (h <= Hmax || !best) best = { lines, h };
      if (h > Hmax) break;
    }
    let y = 0; best.lines.forEach(l => { y += l.asc; l.y = y; y += l.asc * lead; });
    return best;
  };

  // ------------------------------------------------------------ caches
  const cache = new Map();
  // a canvas built once per key (pure function of key); bounded
  P.cached = (key, w, h, draw) => {
    let cv = cache.get(key);
    if (cv) return cv;
    cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    draw(cv.getContext("2d"), cv);
    cache.set(key, cv);
    if (cache.size > 90) cache.delete(cache.keys().next().value);
    return cv;
  };
  P.pat = (c, src, ox = 0, oy = 0, sc = 1, rot = 0) => {
    const p = c.createPattern(src, "repeat");
    if (p && p.setTransform) p.setTransform(new DOMMatrix().translate(ox, oy).rotate(rot).scale(sc));
    return p;
  };
  // a texture image tinted to a colour (keeps its alpha)
  P.tint = (S, name, color) => {
    const im = P.img(S, name); if (!im) return null;
    return P.cached("tint:" + name + color, im.width, im.height, g => {
      g.drawImage(im, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = color; g.fillRect(0, 0, im.width, im.height);
    });
  };

  // ------------------------------------------------------------ surface FX
  // film / print grain over everything (overlay), boiling at 12 fps
  P.grain = (c, S, a = 0.22, mode = "overlay", sc = 1) => {
    const im = P.img(S, "grain.jpg"); if (!im) return;
    const f = Math.floor(S.t * 12);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = a; c.globalCompositeOperation = mode;
    c.fillStyle = P.pat(c, im, -U.hash(f) * 512, -U.hash(f + 7) * 512, sc); c.fillRect(0, 0, S.W, S.H); c.restore();
  };
  // eat holes into whatever is on g (dry brush / chalk / worn print). n passes, sc scale
  P.erode = (g, S, seed = 1, n = 1, sc = 1, a = 1, box = null) => {
    const im = P.img(S, "erode.png"); if (!im) return;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "destination-out"; g.globalAlpha = a;
    for (let i = 0; i < n; i++) {
      g.fillStyle = P.pat(g, im, U.hash(seed + i * 3.1) * 512, U.hash(seed * 1.7 + i) * 512, sc * (1 + i * 0.37), i * 37);
      if (box) g.fillRect(box[0], box[1], box[2], box[3]); else g.fillRect(0, 0, S.W, S.H);
    }
    g.restore();
  };
  // texture multiplied/overlaid only onto existing pixels of g
  P.texOn = (g, S, name, mode = "multiply", a = 1, sc = 1, ox = 0, oy = 0, rot = 0) => {
    const im = P.img(S, name); if (!im) return;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    // draw into a temp so we can keep g's alpha
    const T = U.layer("prr-texon"); T.c.drawImage(g.canvas, 0, 0);
    T.c.globalCompositeOperation = mode; T.c.globalAlpha = a; T.c.fillStyle = P.pat(T.c, im, ox, oy, sc, rot); T.c.fillRect(0, 0, S.W, S.H);
    T.c.globalAlpha = 1; T.c.globalCompositeOperation = "destination-in"; T.c.drawImage(g.canvas, 0, 0);
    g.globalCompositeOperation = "copy"; g.drawImage(T.cv, 0, 0); g.restore();
  };
  // studio light falloff on a layer (things painted on the wall get darker away from the key light)
  P.light = (g, S, a = 0.45, cy = 0.42) => {
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-atop";
    const r = g.createRadialGradient(S.W * 0.5, S.H * cy, S.H * 0.12, S.W * 0.5, S.H * cy, S.H * 0.72);
    r.addColorStop(0, "rgba(0,0,0,0)"); r.addColorStop(1, `rgba(10,0,2,${a})`);
    g.fillStyle = r; g.fillRect(0, 0, S.W, S.H); g.restore();
  };
  // the person's soft shadow falling onto the layer g (only where g has pixels)
  P.personShadow = (g, S, dx = 26, dy = 18, blur = 22, a = 0.5) => {
    const m = S.matte; if (!m) return;
    const T = U.layer("prr-pshadow", 540, 960);
    T.c.filter = `blur(${blur / 2}px)`; T.c.drawImage(m, dx / 2, dy / 2, 540, 960); T.c.filter = "none";
    T.c.globalCompositeOperation = "source-in"; T.c.fillStyle = "#000"; T.c.fillRect(0, 0, 540, 960);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-atop"; g.globalAlpha = a; g.drawImage(T.cv, 0, 0, S.W, S.H); g.restore();
  };
  // composite a layer, then the person on top (text behind him)
  P.behind = (c, S, L, alpha = 1, personFilter = null) => {
    c.save(); c.globalAlpha = alpha; c.drawImage(L.cv, 0, 0); c.restore();
    if (personFilter) { c.save(); c.filter = personFilter; c.drawImage(S.personCanvas, 0, 0); c.restore(); }
    else S.person(c);
  };
  // re-draw the footage graded
  P.grade = (c, S, filter) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = filter; c.drawImage(S.footage, 0, 0); c.restore(); };
  // duotone of the footage (or of a canvas): shadows -> dark, highlights -> light
  P.duotone = (c, S, dark, light, src = null, filter = "grayscale(1) contrast(1.35)") => {
    const L = U.layer("prr-duo");
    L.c.filter = filter; L.c.drawImage(src || S.footage, 0, 0); L.c.filter = "none";
    L.c.globalCompositeOperation = "multiply"; L.c.fillStyle = light; L.c.fillRect(0, 0, S.W, S.H);
    L.c.globalCompositeOperation = "screen"; L.c.fillStyle = dark; L.c.fillRect(0, 0, S.W, S.H);
    if (src) { L.c.globalCompositeOperation = "destination-in"; L.c.drawImage(src, 0, 0); }
    c.drawImage(L.cv, 0, 0);
  };
  P.vignette = (c, S, a = 0.5, cy = 0.45) => {
    const g = c.createRadialGradient(S.W / 2, S.H * cy, S.H * 0.2, S.W / 2, S.H * cy, S.H * 0.8);
    g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, `rgba(0,0,0,${a})`);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = g; c.fillRect(0, 0, S.W, S.H); c.restore();
  };
  // halftone dots of a source canvas (small sampled grid, one dot per cell)
  P.halftone = (c, S, src, cell, ink, { angle = 0.26, gain = 1.0, invert = false, x0 = 0, y0 = 0, w = 1080, h = 1920 } = {}) => {
    const gw = Math.ceil(w / cell) + 4, gh = Math.ceil(h / cell) + 4;
    const sm = U.layer("prr-ht-small", gw, gh);
    sm.c.drawImage(src, x0, y0, w, h, 0, 0, gw - 4, gh - 4);
    const d = sm.c.getImageData(0, 0, gw, gh).data;
    c.save(); c.fillStyle = ink; c.beginPath();
    const ca = Math.cos(angle), sa = Math.sin(angle), cx = x0 + w / 2, cy = y0 + h / 2, R = Math.hypot(w, h) / 2;
    for (let v = -R; v < R; v += cell) for (let u = -R; u < R; u += cell) {
      const X = cx + u * ca - v * sa, Y = cy + u * sa + v * ca;
      if (X < x0 - cell || Y < y0 - cell || X > x0 + w + cell || Y > y0 + h + cell) continue;
      const ix = Math.min(gw - 1, Math.max(0, Math.floor((X - x0) / cell))), iy = Math.min(gh - 1, Math.max(0, Math.floor((Y - y0) / cell)));
      const o = (iy * gw + ix) * 4; if (d[o + 3] < 20) continue;
      let lum = (d[o] * 0.3 + d[o + 1] * 0.59 + d[o + 2] * 0.11) / 255;
      let k = invert ? lum : 1 - lum; k = Math.pow(U.clamp(k * gain), 0.9);
      const r = cell * 0.72 * Math.sqrt(k); if (r < 0.5) continue;
      c.moveTo(X + r, Y); c.arc(X, Y, r, 0, Math.PI * 2);
    }
    c.fill(); c.restore();
  };

  // ------------------------------------------------------------ paper & edges
  // torn rectangle path (jagged, deterministic)
  P.tornPath = (c, x, y, w, h, seed = 1, jag = 5, step = 9, sides = [1, 1, 1, 1]) => {
    c.beginPath();
    const edge = (ax, ay, bx, by, on, k) => {
      const L = Math.hypot(bx - ax, by - ay), n = Math.max(2, Math.round(L / step));
      const nx = -(by - ay) / L, ny = (bx - ax) / L;
      for (let i = 0; i < n; i++) {
        const t = i / n, j = on ? (U.hash(seed * 13 + k * 101 + i * 1.37) - 0.5) * 2 * jag + U.noise1(seed + k * 7 + i * 0.21) * jag * 1.2 : 0;
        const px = ax + (bx - ax) * t + nx * j, py = ay + (by - ay) * t + ny * j;
        if (i === 0 && k === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
    };
    edge(x, y, x + w, y, sides[0], 0); edge(x + w, y, x + w, y + h, sides[1], 1);
    edge(x + w, y + h, x, y + h, sides[2], 2); edge(x, y + h, x, y, sides[3], 3);
    c.closePath();
  };
  // a sheet of poster paper: torn edges, texture, wrinkles, shadow. ctx is already transformed.
  P.sheet = (c, S, x, y, w, h, { seed = 1, color = null, jag = 4, wrinkle = 0.55, shadow = 0.45, sides = [1, 1, 1, 1], paper = 1 } = {}) => {
    c.save();
    c.shadowColor = `rgba(8,0,2,${shadow})`; c.shadowBlur = 26; c.shadowOffsetX = 6; c.shadowOffsetY = 14;
    P.tornPath(c, x, y, w, h, seed, jag, 8, sides);
    const im = P.img(S, "paper.jpg");
    c.fillStyle = color || "#efe2c8"; c.fill();
    c.shadowColor = "transparent";
    c.clip();
    if (im && paper) { c.globalCompositeOperation = "multiply"; c.globalAlpha = paper; c.fillStyle = P.pat(c, im, seed * 97, seed * 31, 0.9); c.fillRect(x - 10, y - 10, w + 20, h + 20); }
    const wr = P.img(S, "wrinkle.jpg");
    if (wr && wrinkle) { c.globalCompositeOperation = "overlay"; c.globalAlpha = wrinkle; c.fillStyle = P.pat(c, wr, seed * 211, seed * 53, 0.8); c.fillRect(x - 10, y - 10, w + 20, h + 20); }
    c.restore();
  };
  // pre-paint content that lives ON a sheet (multiply ink into the paper)
  P.inkMode = c => { c.globalCompositeOperation = "multiply"; };

  // ------------------------------------------------------------ hand-drawn marks
  // polyline length-progress stroke; pts [[x,y],...]
  P.drawPath = (c, pts, p) => {
    if (p <= 0 || pts.length < 2) return;
    let L = 0; const seg = [];
    for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
    let rem = L * U.clamp(p);
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length && rem > 0; i++) {
      const d = seg[i - 1];
      if (rem >= d) { c.lineTo(pts[i][0], pts[i][1]); rem -= d; }
      else { const t = rem / d; c.lineTo(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t); rem = 0; }
    }
    c.stroke();
  };
  // hand-drawn loop around an ellipse (overshoots, wobbles)
  P.loop = (cx, cy, rx, ry, seed = 1, turns = 1.18, n = 90) => {
    const pts = [], a0 = -2.4 + U.hash(seed) * 0.6;
    for (let i = 0; i <= n; i++) {
      const t = i / n, a = a0 + t * turns * Math.PI * 2;
      const wob = 1 + U.noise1(seed * 3 + t * 5) * 0.06 + t * 0.05;
      pts.push([cx + Math.cos(a) * rx * wob, cy + Math.sin(a) * ry * wob + U.noise1(seed + t * 9) * 3]);
    }
    return pts;
  };
  // curved hand arrow from a to b; returns [shaft, headL, headR]
  P.arrow = (ax, ay, bx, by, bend = 0.25, seed = 1, head = 34) => {
    const mx = (ax + bx) / 2, my = (ay + by) / 2, dx = bx - ax, dy = by - ay;
    const qx = mx - dy * bend, qy = my + dx * bend;
    const shaft = [];
    for (let i = 0; i <= 30; i++) {
      const t = i / 30, u = 1 - t;
      shaft.push([u * u * ax + 2 * u * t * qx + t * t * bx + U.noise1(seed + t * 6) * 2.5, u * u * ay + 2 * u * t * qy + t * t * by + U.noise1(seed + 4 + t * 6) * 2.5]);
    }
    const a = Math.atan2(by - shaft[27][1], bx - shaft[27][0]);
    const hl = [[bx + Math.cos(a + 2.6) * head, by + Math.sin(a + 2.6) * head], [bx, by]];
    const hr = [[bx, by], [bx + Math.cos(a - 2.6) * head * 0.9, by + Math.sin(a - 2.6) * head * 0.9]];
    return [shaft, hl, hr];
  };
  // zigzag scribble filling a box (marker shading)
  P.zigzag = (x, y, w, h, step = 26, seed = 1, slope = 0.4) => {
    const pts = []; let i = 0;
    for (let xx = x; xx < x + w; xx += step * (0.8 + U.hash(seed + i) * 0.4), i++) {
      const top = y + U.hash(seed * 3 + i) * 10, bot = y + h - U.hash(seed * 5 + i) * 10;
      pts.push(i % 2 ? [xx + h * slope, top] : [xx, bot]);
    }
    return pts;
  };
  // hand-drawn lightning bolt polygon centred at x,y
  P.bolt = (c, x, y, s, rot = 0) => {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s / 100, s / 100);
    c.beginPath(); c.moveTo(-8, -52); c.lineTo(26, -52); c.lineTo(8, -12); c.lineTo(30, -12); c.lineTo(-22, 56); c.lineTo(-6, 4); c.lineTo(-28, 4); c.closePath();
    c.restore();
  };
  // star burst points
  P.star = (c, x, y, r1, r2, n = 5, rot = -Math.PI / 2) => {
    c.beginPath();
    for (let i = 0; i < n * 2; i++) { const r = i % 2 ? r2 : r1, a = rot + i * Math.PI / n; i ? c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
    c.closePath();
  };

  // ------------------------------------------------------------ paint
  // spray overspray cloud (tinted droplet texture) centred at x,y radius r
  P.spray = (c, S, x, y, r, color, a = 1) => {
    const t = P.tint(S, "spray.png", color); if (!t) return;
    c.save(); c.globalAlpha *= a; c.drawImage(t, x - r, y - r, r * 2, r * 2); c.restore();
  };
  // paint drips hanging under a text run (grow with k)
  P.drips = (c, x0, x1, y, k, seed, color, n = 5, maxL = 140, wdt = 9) => {
    c.save(); c.fillStyle = color;
    for (let i = 0; i < n; i++) {
      const x = x0 + (x1 - x0) * U.hash(seed * 7 + i * 1.3), L = maxL * (0.25 + 0.75 * U.hash(seed + i * 5.1)) * U.outCubic(k);
      const w = wdt * (0.6 + U.hash(seed + i) * 0.8);
      if (L < 2) continue;
      c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - w * 0.32, y + L); c.arc(x, y + L, w * 0.42, Math.PI, 0, true); c.lineTo(x + w / 2, y); c.closePath(); c.fill();
    }
    c.restore();
  };
  // impact shake offset
  P.shake = (lt, hits, amp = 14, len = 0.26, seed = 1) => {
    let dx = 0, dy = 0;
    hits.forEach((h, k) => {
      const x = (lt - h) / len; if (x < 0 || x > 1) return;
      const e = Math.pow(1 - x, 2) * amp;
      dx += U.noise1(lt * 60 + k * 7 + seed) * e; dy += U.noise1(lt * 60 + 33 + k * 5 + seed) * e;
    });
    return [dx, dy];
  };
  // 12 fps "boil" for hand-drawn things
  P.boil = (S, fps = 10) => Math.floor(S.t * fps);

  // half-resolution copy of the matte (540x960) for cheap silhouette work
  P.halfMatte = S => { const H = U.layer("prr-hm", 540, 960); if (S.matte) H.c.drawImage(S.matte, 0, 0, 540, 960); return H.cv; };
  // outline ring around the person (matte dilated) in a colour; returns a 540x960 canvas (draw it at S.W x S.H)
  P.ring = (S, color, wpx = 10, seed = 0, jit = 0) => {
    const L = U.layer("prr-ring-" + color, 540, 960);
    if (!S.matte) return L.cv;
    const hm = P.halfMatte(S), n = 12;
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, j = jit ? (1 + U.noise1(seed + i * 1.7) * jit) : 1;
      L.c.drawImage(hm, Math.cos(a) * wpx * j / 2, Math.sin(a) * wpx * j / 2);
    }
    L.c.globalCompositeOperation = "source-in"; L.c.fillStyle = color; L.c.fillRect(0, 0, 540, 960);
    L.c.globalCompositeOperation = "destination-out"; L.c.drawImage(hm, 0, 0);
    return L.cv;
  };
  // matte grown by r px (ragged when jit > 0), at half resolution (540x960 layer; draw it at S.W x S.H)
  P.dilate = (S, r, key = "prr-dil", jit = 0, seed = 1, n = 16) => {
    const L = U.layer(key, 540, 960);
    if (!S.matte) return L;
    const hm = P.halfMatte(S);
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, rr = r * (1 + (jit ? (U.hash(seed * 7 + i * 1.91) - 0.5) * 2 * jit : 0)) / 2;
      L.c.drawImage(hm, Math.cos(a) * rr, Math.sin(a) * rr);
    }
    L.c.drawImage(hm, 0, 0);
    return L;
  };
  // fill a solid colour into the existing alpha of layer L
  P.fillAlpha = (L, color) => { L.c.save(); L.c.setTransform(1, 0, 0, 1, 0, 0); L.c.globalCompositeOperation = "source-in"; L.c.fillStyle = color; L.c.fillRect(0, 0, L.cv.width, L.cv.height); L.c.restore(); };

  // ------------------------------------------------------------ tape alphabet
  // strokes on a 2 x 4 grid (x 0..2, y 0..4 from the top); each stroke = one strip of tape
  const O = [[0, 0, 2, 0], [2, 0, 2, 4], [2, 4, 0, 4], [0, 4, 0, 0]];
  P.TAPE = {
    A: [[0, 4, 0, 0], [0, 0, 2, 0], [2, 0, 2, 4], [0, 2, 2, 2]], B: [[0, 0, 0, 4], [0, 0, 1.6, 0], [1.6, 0, 1.6, 2], [0, 2, 2, 2], [2, 2, 2, 4], [2, 4, 0, 4]],
    C: [[2, 0, 0, 0], [0, 0, 0, 4], [0, 4, 2, 4]], D: [[0, 0, 0, 4], [0, 0, 1.3, 0], [1.3, 0, 2, 0.9], [2, 0.9, 2, 3.1], [2, 3.1, 1.3, 4], [1.3, 4, 0, 4]],
    E: [[2, 0, 0, 0], [0, 0, 0, 4], [0, 4, 2, 4], [0, 2, 1.5, 2]], F: [[0, 4, 0, 0], [0, 0, 2, 0], [0, 2, 1.5, 2]],
    G: [[2, 0, 0, 0], [0, 0, 0, 4], [0, 4, 2, 4], [2, 4, 2, 2], [2, 2, 1, 2]], H: [[0, 0, 0, 4], [2, 0, 2, 4], [0, 2, 2, 2]],
    I: [[1, 0, 1, 4], [0.3, 0, 1.7, 0], [0.3, 4, 1.7, 4]], J: [[2, 0, 2, 4], [2, 4, 0, 4], [0, 4, 0, 2.8]], K: [[0, 0, 0, 4], [0, 2.2, 2, 0], [0.7, 1.5, 2, 4]],
    L: [[0, 0, 0, 4], [0, 4, 2, 4]], M: [[0, 4, 0, 0], [0, 0, 1, 2.2], [1, 2.2, 2, 0], [2, 0, 2, 4]], N: [[0, 4, 0, 0], [0, 0, 2, 4], [2, 4, 2, 0]],
    O, P: [[0, 4, 0, 0], [0, 0, 2, 0], [2, 0, 2, 2], [2, 2, 0, 2]], Q: [...O, [1.1, 2.9, 2.3, 4.4]], R: [[0, 4, 0, 0], [0, 0, 2, 0], [2, 0, 2, 2], [2, 2, 0, 2], [0.8, 2, 2, 4]],
    S: [[2, 0, 0, 0], [0, 0, 0, 2], [0, 2, 2, 2], [2, 2, 2, 4], [2, 4, 0, 4]], T: [[0, 0, 2, 0], [1, 0, 1, 4]], U: [[0, 0, 0, 4], [0, 4, 2, 4], [2, 4, 2, 0]],
    V: [[0, 0, 1, 4], [1, 4, 2, 0]], W: [[0, 0, 0.4, 4], [0.4, 4, 1, 1.8], [1, 1.8, 1.6, 4], [1.6, 4, 2, 0]], X: [[0, 0, 2, 4], [2, 0, 0, 4]],
    Y: [[0, 0, 1, 2], [2, 0, 1, 2], [1, 2, 1, 4]], Z: [[0, 0, 2, 0], [2, 0, 0, 4], [0, 4, 2, 4]],
    0: [...O, [2, 0, 0, 4]], 1: [[1, 0, 1, 4], [0.3, 0.8, 1, 0]], 2: [[0, 0, 2, 0], [2, 0, 2, 2], [2, 2, 0, 2], [0, 2, 0, 4], [0, 4, 2, 4]],
    3: [[0, 0, 2, 0], [2, 0, 2, 4], [0, 4, 2, 4], [0.6, 2, 2, 2]], 4: [[0, 0, 0, 2], [0, 2, 2, 2], [2, 0, 2, 4]], 5: [[2, 0, 0, 0], [0, 0, 0, 2], [0, 2, 2, 2], [2, 2, 2, 4], [2, 4, 0, 4]],
    6: [[2, 0, 0, 0], [0, 0, 0, 4], [0, 4, 2, 4], [2, 4, 2, 2], [2, 2, 0, 2]], 7: [[0, 0, 2, 0], [2, 0, 0.8, 4]], 8: [...O, [0, 2, 2, 2]], 9: [[2, 2, 0, 2], [0, 2, 0, 0], [0, 0, 2, 0], [2, 0, 2, 4], [2, 4, 0, 4]],
    ".": [[0.5, 3.6, 0.5, 4]], ",": [[0.6, 3.5, 0.3, 4.5]], "!": [[0.5, 0, 0.5, 2.8], [0.5, 3.6, 0.5, 4]], "?": [[0, 0, 2, 0], [2, 0, 2, 2], [2, 2, 1, 2], [1, 2, 1, 2.8], [1, 3.6, 1, 4]],
    "'": [[0.5, 0, 0.5, 1]], "’": [[0.5, 0, 0.5, 1]], "-": [[0.2, 2, 1.6, 2]], ":": [[0.5, 0.9, 0.5, 1.3], [0.5, 3.6, 0.5, 4]], ";": [[0.5, 0.9, 0.5, 1.3], [0.6, 3.5, 0.3, 4.5]],
  };
  // advance width (grid units) of a glyph
  P.tapeW = ch => { const g = P.TAPE[ch]; if (!g) return 1.2; let m = 0; g.forEach(s => { m = Math.max(m, s[0], s[2]); }); return m < 1.1 ? 1.0 : 2; };

  // top of the "legs" zone (below the tee hem), where light type reads on the black trousers
  P.legsTop = (S, min = 1040) => Math.min(1260, Math.max(S.map(0, 1235)[1], S.head.y1 + 600, min));

  // runaround layout for type BEHIND him in the top band: rows above his head use the full width, rows level
  // with his head split into a left and a right column around it. Geometry is taken from fixed clip
  // coordinates (mapped through the segment zoom) so the layout does not jitter frame to frame.
  // measure(word, size) -> width. Returns { size, rows:[{y, items:[{w, x, width}]}], asc, lh }
  P.flowHead = (c, S, words, fontFn, { top = 290, maxSize = 240, minSize = 40, lead = 1.08, gapK = 0.24, pad = 26, L = 60, R = 1020, bottomRaw = 640, measure = null, ascK = null } = {}) => {
    const [hx0, hy0] = S.map(436, 345), [hx1, hy1] = S.map(652, 600), yMax = Math.min(S.map(0, bottomRaw)[1], 1000);
    const asc0 = s => { if (ascK) return s * ascK; c.font = fontFn(s); return c.measureText("H").actualBoundingBoxAscent; };
    const mw = (w, s) => { if (measure) return measure(w, s); c.font = fontFn(s); return c.measureText(w.w).width; };
    for (let s = maxSize; s >= minSize; s -= 4) {
      if (fontFn) c.font = fontFn(s);
      const asc = asc0(s), lh = asc * lead, gap = s * gapK;
      const rows = []; let wi = 0, y = top + asc, ok = true;
      while (wi < words.length) {
        if (y > yMax) { ok = false; break; }
        const [bx0] = S.map(262, 0), [bx1] = S.map(862, 0);
        const onBody = y > hy1 + 40, blocked = onBody || (y > hy0 - 10 && y - asc < hy1 + 30);
        const cols = onBody ? [[L, bx0 - pad, "right"], [bx1 + pad, R, "left"]] : blocked ? [[L, hx0 - pad, "right"], [hx1 + pad, R, "left"]] : [[L, R, "center"]];
        const row = { y, items: [] };
        for (const [a, b, al] of cols) {
          if (b - a < s * 0.9) continue;
          const its = []; let x = 0;
          while (wi < words.length) {
            const ww = mw(words[wi], s);
            const nx = its.length ? x + gap : 0;
            if (nx + ww > b - a) break;
            its.push({ w: words[wi], x: nx, width: ww }); x = nx + ww; wi++;
          }
          const off = al === "right" ? b - x : al === "left" ? a : a + (b - a - x) / 2;
          its.forEach(it => { it.x += off; row.items.push(it); });
        }
        if (!row.items.length && !blocked) { ok = false; break; }
        rows.push(row); y += lh;
      }
      if (ok) return { size: s, rows, asc, lh };
    }
    // fallback: minSize, rows continue regardless
    const asc = asc0(minSize), lh = asc * lead;
    if (!fontFn) { const rows = []; let x = 0, row = { y: top + asc, items: [] }; words.forEach(w => { const ww = mw(w, minSize); if (row.items.length && x + ww > R - L) { rows.push(row); row = { y: row.y + lh, items: [] }; x = 0; } row.items.push({ w, x: L + x, width: ww }); x += ww + minSize * gapK; }); rows.push(row); return { size: minSize, asc, lh, rows }; }
    c.font = fontFn(minSize);
    const fit = U.lines(c, words, R - L, minSize * gapK);
    return { size: minSize, asc, lh, rows: fit.map((ln, i) => ({ y: top + asc + i * lh, items: ln.words.map(w => ({ w, x: L + (R - L - ln.width) / 2 + w.x, width: w.width })) })) };
  };

  window.PRR = P;
})();
