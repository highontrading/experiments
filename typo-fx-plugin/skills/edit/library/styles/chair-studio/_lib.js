// Chair Studio shared helpers. Everything lives under window.CS (never calls VFX.style).
(function () {
  const CS = {};
  // palette: graphite ink, walnut, slate, off-white, one signal colour
  CS.ink = "#1b2227";
  CS.ink2 = "#46525b";
  CS.walnut = "#8a5a3c";
  CS.walnutDk = "#5e3a24";
  CS.slate = "#6f8597";
  CS.slateDk = "#3d5163";
  CS.paper = "#f5f3ef";
  CS.orange = "#ff4f1a";     // international orange, used sparingly
  CS.cobalt = "#1d44c8";

  // ---- scene anchors in RAW clip coords (camera is static) -------------------
  CS.SC = {
    seatL: [424, 1222], seatR: [776, 1200],          // seat top front edge (left), seat right end
    seatY: 1212,
    backTop: [802, 926],                               // top of chair back rail
    legFL: [639, 1577], legBL: [570, 1471], legBR: [830, 1506], legLF: [400, 1520],
    floorY: 1500,                                      // a mean floor contact line (chair feet)
    footTip: [205, 1612],
  };
  // chair leg polygons (raw coords) for re-drawing the legs over text placed on the floor
  CS.LEGS = [
    [[616, 1262], [661, 1262], [650, 1578], [629, 1578]],
    [[562, 1262], [594, 1262], [579, 1472], [560, 1472]],
    [[786, 1250], [814, 1250], [840, 1507], [821, 1507]],
    [[790, 1215], [820, 1215], [818, 1262], [786, 1262]],
  ];
  // redraw scene footage inside raw-coord polygons (occlusion of chair parts over text)
  CS.occlude = (c, S, polys, pad = 0) => {
    c.save(); c.beginPath();
    for (const poly of polys) poly.forEach(([x, y], i) => { const [a, b] = S.map(x, y); i ? c.lineTo(a, b) : c.moveTo(a, b); });
    c.clip(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(S.footage, 0, 0); c.restore();
  };

  // ---- timing ------------------------------------------------------------------
  CS.exit = S => 1 - U.inCubic(S.outP);                 // 1 -> 0 over the last 0.28 s
  CS.seen = (w, S, lead = 0.04) => S.lt >= w.t0 - lead;  // has the word started
  CS.act = (S) => U.activeIdx(S.words, S.lt);
  // 0..1 how "active" (currently spoken) a word is, smooth on both edges
  CS.live = (w, S, next) => {
    const a = U.smooth(w.t0 - 0.06, w.t0 + 0.08, S.lt);
    const endT = next ? next.t0 : w.t1 + 0.25;
    return a * (1 - U.smooth(endT - 0.06, endT + 0.1, S.lt));
  };
  CS.clean = s => s.replace(/[*]/g, "");

  // pages that fit a line-length budget: groups words into pages <= chars, honours punctuation
  CS.pages = (S, max = 4, chars = 22) => U.pages(S.words, { max, chars });
  CS.page = (S, max = 4, chars = 22) => U.pageAt(CS.pages(S, max, chars), S.lt);

  // fit-size: largest size (<= size) such that text width <= maxW. fontFn(size) -> font
  CS.fitSize = (c, text, maxW, size, fontFn, min = 12) => {
    c.font = fontFn(size); const w = c.measureText(text).width;
    if (w <= maxW) return size;
    let s = Math.max(min, Math.floor(size * maxW / w)); c.font = fontFn(s);
    while (s > min && c.measureText(text).width > maxW) { s -= 1; c.font = fontFn(s); }
    return s;
  };

  // wrap with letterSpacing support: returns lines like U.lines
  CS.wrap = (c, words, maxW, gap) => U.lines(c, words, maxW, gap);

  // amplitude history sampler (voice): array of n values going back dt seconds each
  CS.ampHist = (S, n, dt) => { const out = []; for (let i = 0; i < n; i++) out.push(S.amp(S.t - i * dt)); return out; };

  // ---- person matte helpers ------------------------------------------------------
  // left-most matte column per row band (downsampled). returns fn(y) -> screen x of person's left edge (or W if none)
  CS.matteProfile = (S, cols = 108, rows = 192) => {
    const m = S.matte; if (!m) return null;
    const L = U.layer("cs-mprof", cols, rows);
    L.c.drawImage(m, 0, 0, cols, rows);
    const d = L.c.getImageData(0, 0, cols, rows).data;
    const left = new Array(rows).fill(cols), right = new Array(rows).fill(-1);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { if (d[(y * cols + x) * 4 + 3] > 60) { if (left[y] === cols) left[y] = x; right[y] = x; } }
    const sx = S.W / cols, sy = S.H / rows;
    const band = (arr, y0, y1, fn, init) => { let v = init; for (let r = Math.max(0, Math.floor(y0 / sy)); r <= Math.min(rows - 1, Math.floor(y1 / sy)); r++) v = fn(v, arr[r]); return v; };
    return {
      left: (y0, y1 = y0) => band(left, y0, y1, Math.min, cols) * sx,
      right: (y0, y1 = y0) => (band(right, y0, y1, Math.max, -1) + 1) * sx,
    };
  };
  // person's left edge for a y band, falling back to the body box when no matte
  CS.personLeft = (S, prof, y0, y1) => {
    if (prof) { const x = prof.left(y0, y1); return x >= S.W ? S.W : x; }
    return (y1 < S.head.y0) ? S.W : S.body.x0;
  };

  // ---- drawing helpers ------------------------------------------------------------
  CS.hair = (c, x0, y0, x1, y1, w = 2, col = CS.ink, a = 1) => { c.save(); c.globalAlpha *= a; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.restore(); };
  // architectural arrow tick (45 deg slash) at a point
  CS.tick = (c, x, y, s = 10, w = 2, col = CS.ink) => { c.save(); c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x - s, y + s); c.lineTo(x + s, y - s); c.stroke(); c.restore(); };
  // small meta text, letter-spaced caps
  CS.meta = (c, s, x, y, { size = 18, col = CS.ink, a = 0.7, sp = 3, align = "left", fam = "IBM Plex Mono", wt = 500 } = {}) => {
    c.save(); c.globalAlpha *= a; c.fillStyle = col; c.font = U.font(size, fam, wt); c.textBaseline = "alphabetic";
    const w = U.spaced(c, s, x, y, sp, align); c.restore(); return w;
  };
  // deterministic tiny "spec" numbers for meta text
  CS.num = (seed, a, b, dec = 0) => U.rnd(seed, a, b).toFixed(dec);


  // ---- person geometry -------------------------------------------------------------
  // raw-clip estimate of the seated man's left silhouette edge: [yTop, yBottom, x]
  CS.RAW_LEFT = [[515, 575, 600], [575, 715, 566], [715, 760, 505], [760, 800, 462], [800, 1015, 438], [1015, 1090, 296],
    [1090, 1200, 132], [1200, 1300, 280], [1300, 1540, 240], [1540, 1625, 196]];
  CS.RAW_RIGHT = 838;   // chair right edge
  // true when the engine had no meta.json and S.head / S.body are its centred placeholders
  CS.noMeta = S => { const f = S.map(0.43 * 1080, 0.12 * 1920); return Math.abs(S.head.x0 - f[0]) < 0.5 && Math.abs(S.head.y0 - f[1]) < 0.5; };
  const boxOf = (S, b) => { const [x0, y0] = S.map(b[0], b[1]), [x1, y1] = S.map(b[2], b[3]); return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 }; };
  CS.head = S => CS.noMeta(S) ? boxOf(S, [566, 520, 742, 716]) : S.head;
  CS.body = S => CS.noMeta(S) ? boxOf(S, [132, 520, 838, 1625]) : S.body;
  // edge(S) -> fn(y0, y1) giving the screen x where the person starts (left edge) inside that band
  CS.edge = S => {
    const prof = S.matte ? CS.matteProfile(S) : null;
    return (y0, y1 = y0) => {
      if (prof) { const x = prof.left(y0, y1); return x >= S.W ? S.W : x; }
      let x = S.W;
      for (const [a, b, rx] of CS.RAW_LEFT) {
        const ya = S.map(0, a)[1], yb = S.map(0, b)[1];
        if (yb >= y0 && ya <= y1) x = Math.min(x, S.map(rx, 0)[0]);
      }
      return x;
    };
  };

  // flow words into lines whose width shrinks where the person is (runaround).
  // opts: x0, y0 (first baseline), lh, maxW, size (cap height ~ 0.72*size), gap, font(w) -> font string, space
  CS.flow = (c, S, words, o) => {
    const edge = o.edge || CS.edge(S);
    const out = []; let i = 0, y = o.y0, guard = 0;
    while (i < words.length && guard++ < 40) {
      const avail = Math.max(o.minW || 160, Math.min(o.maxW, edge(y - o.size * 0.8, y + o.size * 0.25) - (o.gap || 40) - o.x0));
      const ln = { words: [], width: 0, y, avail };
      while (i < words.length) {
        const w = words[i]; c.font = o.font(w);
        const ww = c.measureText(w.w).width, x = ln.words.length ? ln.width + o.space : 0;
        if (ln.words.length && x + ww > avail) break;
        ln.words.push({ ...w, x, width: ww }); ln.width = x + ww; i++;
      }
      out.push(ln); y += o.lh;
    }
    return out;
  };

  // inner bevel rim on a text layer. T: layer {cv,c} to shade (already has content), shape: canvas of the glyph mask.
  // shades the part of the shape NOT covered by the shape shifted by (dx,dy): i.e. the rim on the opposite side.
  CS.rim = (T, shape, dx, dy, color, alpha = 0.6, blur = 1.5) => {
    const E = U.layer("cs-rim", shape.width, shape.height);
    E.c.fillStyle = color; E.c.fillRect(0, 0, E.cv.width, E.cv.height);
    E.c.globalCompositeOperation = "destination-out"; E.c.drawImage(shape, dx, dy);
    T.c.save(); T.c.globalCompositeOperation = "source-atop"; T.c.globalAlpha = alpha;
    if (blur) T.c.filter = `blur(${blur}px)`;
    T.c.drawImage(E.cv, 0, 0); T.c.restore();
  };

  // scale (0.5..1) so the longest word, set with fontAt(w, size), fits beside the person in the band y0-size .. y0+lines*lh
  CS.fitScale = (c, S, words, { x0, y0, size, lh, lines = 3, gap = 46, maxW = 900, fontAt, edge }) => {
    edge = edge || CS.edge(S);
    let avail = maxW;
    for (let y = y0; y <= y0 + lh * (lines - 1); y += lh) avail = Math.min(avail, edge(y - size * 0.8, y + size * 0.25) - gap - x0);
    let longest = 0; words.forEach(w => { c.font = fontAt(w, size); longest = Math.max(longest, c.measureText(w.w).width); });
    return U.clamp(avail / Math.max(1, longest), 0.5, 1);
  };

  window.CS = CS;
})();
