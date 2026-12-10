// Living-room shared helpers (window.LR). Loaded for every render: no VFX.style here.
(function () {
  const LR = {};
  LR.C = {
    cream: "#fff4e3", paper: "#f3e7d3", amber: "#ffb45a", lamp: "#ff8a2a", sage: "#9db08f",
    sageDark: "#43523d", walnut: "#4a2f1d", ink: "#1c140c", subY: "#ffd84a", red: "#b5432f",
  };

  // Scene anchors measured in the raw 1080x1920 clip (static camera). Boxes: [x0,y0,x1,y1].
  LR.SCENE = {
    // gallery wall: outer frame, mat (white card), print (picture)
    frames: {
      A: { outer: [250, 100, 450, 357], mat: [270, 117, 440, 345], print: [301, 147, 405, 300] },
      B: { outer: [485, 142, 687, 340], mat: [495, 155, 675, 327], print: [525, 185, 649, 302] },
      E: { outer: [250, 395, 475, 700], mat: [268, 408, 465, 685], print: [305, 461, 429, 636] },
      F: { outer: [507, 372, 674, 595], mat: [517, 385, 662, 585], print: [545, 415, 642, 560] },
      G: { outer: [712, 256, 795, 376], mat: [722, 265, 785, 365], print: [732, 280, 776, 352] },
      H: { outer: [699, 392, 812, 545], mat: [708, 402, 803, 535], print: [732, 427, 782, 512] },
      D: { outer: [100, 282, 222, 462], mat: [108, 292, 214, 452], print: [128, 318, 196, 428] },
      I: { outer: [103, 511, 222, 660], mat: [111, 520, 214, 651], print: [128, 538, 196, 632] },
    },
    lampOrange: { shade: [85, 720, 270, 785], glow: [180, 770], base: [178, 850] },
    lampWhite: { shade: [718, 608, 895, 745], glow: [806, 690] },
    sideboardTop: 930,
  };
  // map a raw box to screen box
  LR.box = (S, b) => {
    const [x0, y0] = S.map(b[0], b[1]), [x1, y1] = S.map(b[2], b[3]);
    return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
  };

  // exit envelope 1 -> 0 over the last 0.28 s
  LR.out = S => 1 - U.inCubic(S.outP);

  // deterministic film grain tile (generated once; content depends on nothing but the hash)
  let grainTiles = null;
  LR.grainTiles = () => {
    if (grainTiles) return grainTiles;
    grainTiles = [];
    for (let k = 0; k < 4; k++) {
      const cv = document.createElement("canvas"); cv.width = cv.height = 256;
      const c = cv.getContext("2d"); const id = c.createImageData(256, 256);
      for (let i = 0; i < 256 * 256; i++) {
        const v = (U.hash(i * 0.731 + k * 9173.1) + U.hash(i * 1.37 + k * 31.7)) * 127;
        id.data[i * 4] = id.data[i * 4 + 1] = id.data[i * 4 + 2] = v; id.data[i * 4 + 3] = 255;
      }
      c.putImageData(id, 0, 0); grainTiles.push(cv);
    }
    return grainTiles;
  };
  // overlay grain on region (default full frame). amount 0..1
  LR.grain = (c, S, amount = 0.12, x = 0, y = 0, w = 1080, h = 1920) => {
    const tiles = LR.grainTiles(); const f = Math.floor(S.t * 24);
    const tile = tiles[f % 4];
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.globalCompositeOperation = "overlay"; c.globalAlpha = amount;
    const ox = Math.floor(U.hash(f) * 256), oy = Math.floor(U.hash(f + 7) * 256);
    const pat = c.createPattern(tile, "repeat");
    c.translate(-ox, -oy); c.fillStyle = pat; c.fillRect(x, y, w + 256, h + 256);
    c.restore();
  };

  // paper fibre tile for cards
  let paperTile = null;
  LR.paperTile = () => {
    if (paperTile) return paperTile;
    const cv = document.createElement("canvas"); cv.width = cv.height = 256;
    const c = cv.getContext("2d"); const id = c.createImageData(256, 256);
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
      const i = y * 256 + x;
      const n = U.hash(i * 0.917) * 0.6 + U.noise1(x * 0.08 + y * 0.31) * 0.2 + U.noise1(y * 0.9 + x * 0.02) * 0.2;
      const v = 128 + n * 60;
      id.data[i * 4] = id.data[i * 4 + 1] = id.data[i * 4 + 2] = v; id.data[i * 4 + 3] = 255;
    }
    c.putImageData(id, 0, 0); paperTile = cv; return cv;
  };
  // paper card. clip path should be set by caller if rounded; this fills rect
  LR.paper = (c, x, y, w, h, base = "#f3e7d3", tex = 0.18, r = 0) => {
    c.save();
    if (r) { U.rr(c, x, y, w, h, r); c.clip(); }
    c.fillStyle = base; c.fillRect(x, y, w, h);
    const g = c.createLinearGradient(x, y, x + w * 0.4, y + h);
    g.addColorStop(0, "rgba(255,255,255,0.18)"); g.addColorStop(1, "rgba(120,80,40,0.10)");
    c.fillStyle = g; c.fillRect(x, y, w, h);
    c.globalCompositeOperation = "multiply"; c.globalAlpha = tex;
    c.fillStyle = c.createPattern(LR.paperTile(), "repeat"); c.fillRect(x, y, w, h);
    c.restore();
  };

  // soft warm vignette / darken band for legibility
  LR.band = (c, y0, y1, a = 0.5, col = "16,10,6") => {
    const g = c.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(0.35, `rgba(${col},${a})`);
    g.addColorStop(0.65, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`);
    c.fillStyle = g; c.fillRect(0, y0, 1080, y1 - y0);
  };
  LR.vignette = (c, a = 0.5, inner = 0.45) => {
    const g = c.createRadialGradient(540, 900, 1920 * inner * 0.5, 540, 900, 1250);
    g.addColorStop(0, "rgba(10,6,3,0)"); g.addColorStop(1, `rgba(10,6,3,${a})`);
    c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
  };
  LR.glow = (c, x, y, r, col = "255,170,80", a = 0.5, op = "screen") => {
    c.save(); c.globalCompositeOperation = op;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.4, `rgba(${col},${a * 0.45})`); g.addColorStop(1, `rgba(${col},0)`);
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
  };
  LR.shadow = (c, blur = 18, a = 0.55, oy = 3, col = "12,7,3") => {
    c.shadowColor = `rgba(${col},${a})`; c.shadowBlur = blur; c.shadowOffsetX = 0; c.shadowOffsetY = oy;
  };
  LR.noShadow = c => { c.shadowColor = "transparent"; c.shadowBlur = 0; c.shadowOffsetX = 0; c.shadowOffsetY = 0; };

  // Pages + per-page wrapped lines with a fitted font size.
  // fontFn(size, w) -> font string for word w. Returns {pages, layout(page) -> {size, lines, lh}}
  LR.layout = (c, words, maxW, size, fontFn, maxLines = 2, min = 30, gapEm = null) => {
    let s = size;
    for (; s >= min; s -= 2) {
      c.font = fontFn(s, null);
      const lines = U.lines(c, words, maxW, gapEm != null ? s * gapEm : null, w => fontFn(s, w));
      const widest = Math.max(...lines.map(l => l.width));
      if (lines.length <= maxLines && widest <= maxW) return { size: s, lines };
    }
    c.font = fontFn(min, null);
    return { size: min, lines: U.lines(c, words, maxW, gapEm != null ? min * gapEm : null, w => fontFn(min, w)) };
  };

  // strip a word's trailing punctuation for display tricks
  LR.bare = s => s.replace(/[.,!?;:"]+$/, "");
  // seeded jitter
  LR.j = (seed, amp = 1) => (U.hash(seed) * 2 - 1) * amp;
  // first emph word or longest word index (for one-word callouts)
  LR.keyIdx = words => { const e = words.findIndex(w => w.emph); if (e >= 0) return e; let b = 0; words.forEach((w, i) => { if (w.w.length > words[b].w.length) b = i; }); return b; };

  // peak voice amplitude of a word (sampled through its duration) -- deterministic
  LR.wordPeak = (S, w, upto) => {
    const segT0 = S.t - S.lt; let pk = 0;
    const end = Math.min(w.t1, upto);
    for (let tt = w.t0; tt <= end; tt += 0.03) pk = Math.max(pk, S.amp(segT0 + tt));
    return pk;
  };

  // text drawn with a matte-aware "behind the person" pass helper: draws fn into layer then knocks out person
  LR.behind = (c, S, key, fn) => {
    const L = U.layer(key);
    fn(L.c);
    const m = S.matte;
    if (m) { L.c.globalCompositeOperation = "destination-out"; L.c.drawImage(m, 0, 0); L.c.globalCompositeOperation = "source-over"; }
    c.drawImage(L.cv, 0, 0);
  };

  // Balanced caption pages: split at sentence ends first, then split long sentences into
  // evenly sized pages (DP), avoiding page ends on little words like "a", "the", "your".
  const STOP = new Set(["a", "an", "the", "of", "to", "in", "on", "and", "or", "but", "your", "my", "our", "his", "her", "their", "its", "for", "with", "at", "by", "from", "is", "it", "i", "you", "we", "that", "this", "as", "so", "if", "be", "like"]);
  LR.pages = (words, { chars = 30, max = 8, punct = true } = {}) => {
    if (!words.length) return [];
    const L = w => w.w.length;
    // 1. sentence chunks
    const chunks = []; let cur = [];
    words.forEach((w, i) => { cur.push(w); if (punct && /[.!?:;]["']?$/.test(w.w) && i < words.length - 1) { chunks.push(cur); cur = []; } });
    if (cur.length) chunks.push(cur);
    // 2. split each chunk into the fewest balanced pages
    const out = [];
    const lenOf = (ws, a, b) => { let n = -1; for (let k = a; k < b; k++) n += ws[k].w.length + 1; return n; };
    chunks.forEach(ws => {
      const N = ws.length, tot = lenOf(ws, 0, N);
      let parts = Math.max(Math.ceil(tot / (chars * 1.08)), Math.ceil(N / max));
      for (; parts <= N; parts++) {
        const tgt = tot / parts;
        // dp[k][i]: best cost to cover first i words with k pages
        const INF = 1e9, dp = [], from = [];
        for (let k = 0; k <= parts; k++) { dp.push(new Array(N + 1).fill(INF)); from.push(new Array(N + 1).fill(-1)); }
        dp[0][0] = 0;
        for (let k = 1; k <= parts; k++) for (let i = 1; i <= N; i++) for (let j = k - 1; j < i; j++) {
          if (dp[k - 1][j] >= INF) continue;
          const len = lenOf(ws, j, i), cnt = i - j;
          if (len > chars * 1.08 && cnt > 1) continue;
          if (cnt > max) continue;
          let cost = (len - tgt) * (len - tgt);
          const last = ws[i - 1].w.toLowerCase().replace(/[^a-z']/g, "");
          if (i < N && STOP.has(last)) cost += 60 + tgt * 2;
          if (i < N && /,$/.test(ws[i - 1].w)) cost -= tgt * 1.5;
          if (cnt === 1 && N > 1) cost += tgt * 2;
          const v = dp[k - 1][j] + cost;
          if (v < dp[k][i]) { dp[k][i] = v; from[k][i] = j; }
        }
        if (dp[parts][N] >= INF) continue;
        const cuts = []; let i = N;
        for (let k = parts; k > 0; k--) { const j = from[k][i]; cuts.unshift([j, i]); i = j; }
        cuts.forEach(([j, i2]) => out.push(ws.slice(j, i2)));
        return;
      }
      out.push(ws);
    });
    // 3. glue a lonely final word onto the previous page if it still fits
    if (out.length > 1 && out[out.length - 1].length === 1) {
      const a2 = out[out.length - 2], b2 = out[out.length - 1];
      if (lenOf(a2.concat(b2), 0, a2.length + 1) <= chars * 1.12 && a2.length < max) { out.pop(); out[out.length - 1] = a2.concat(b2); }
    }
    return out.map((ws, i) => ({ i, words: ws, t0: ws[0].t0, t1: ws[ws.length - 1].t1 }));
  };
  LR.pageAt = (pages, lt, lead = 0.04) => { let p = pages[0]; for (const q of pages) if (lt >= q.t0 - lead) p = q; return p; };

  window.LR = LR;
})();
