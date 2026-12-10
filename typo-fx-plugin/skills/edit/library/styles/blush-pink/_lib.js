// Blush-pink shared helpers (namespace window.BP). Pure functions only; memo caches are
// deterministic (keyed by their inputs), so no visible state is carried between frames.
(function () {
  const BP = {};
  BP.C = {
    berry: "#4a1026", plum: "#3a0d24", rasp: "#c2185b", cherry: "#c8102e", rose: "#e8879f",
    blush: "#f6c9d2", cream: "#fbf1e6", pearl: "#fffaf5", gold: "#c9a24f", gold2: "#ead7a0",
    lilac: "#c9b4e6", lilacD: "#7b5ea7", white: "#ffffff",
  };
  const memo = {};
  BP.memo = (key, fn) => { if (!(key in memo)) { memo[key] = fn(); const ks = Object.keys(memo); if (ks.length > 400) delete memo[ks[0]]; } return memo[key]; };

  // Lay out the current caption page, centred on (cx, cy) (cy = vertical centre of the block).
  // o: { max, chars, font: w => fontString, maxW, lh, gap, upper, pages }
  // returns { pg, items: [{...w, x, y, width, line}], lines, h, w, top, bottom }
  BP.page = (c, S, o) => {
    const pages = o.pages || U.pages(S.words, { max: o.max || 3, chars: o.chars || 18 });
    const pg = U.pageAt(pages, S.lt);
    if (!pg) return null;
    return BP.block(c, pg.words, o, pg);
  };
  BP.block = (c, words, o, pg = null) => {
    const ws = words.map(w => ({ ...w, w: o.upper ? w.w.toUpperCase() : w.w }));
    const fontOf = typeof o.font === "function" ? o.font : () => o.font;
    c.font = fontOf(ws[0] || {});
    const lines = U.lines(c, ws, o.maxW || 860, o.gap != null ? o.gap : null, fontOf);
    const lh = o.lh || 100;
    const h = lines.length * lh;
    const top = (o.cy != null ? o.cy : 900) - h / 2;
    const cx = o.cx != null ? o.cx : 540;
    const items = [];
    let maxw = 0;
    lines.forEach((ln, li) => {
      maxw = Math.max(maxw, ln.width);
      const x0 = o.align === "left" ? cx : cx - ln.width / 2;
      const y = top + li * lh + lh * (o.base != null ? o.base : 0.72);
      ln.words.forEach(w => items.push({ ...w, x: x0 + w.x, y, line: li, lx0: x0, lw: ln.width }));
    });
    return { pg, items, lines, h, w: maxw, top, bottom: top + h, lh, cx };
  };
  // shrink font size so the longest word fits (returns size)
  BP.fitWords = (c, words, maxW, size, fontFn, min = 30) => {
    let s = size;
    for (const w of words) { c.font = fontFn(s); while (s > min && c.measureText(w.w).width > maxW) { s -= 3; c.font = fontFn(s); } }
    return s;
  };

  // ------------------------------------------------------------ shapes ----
  BP.heartPath = (c, x, y, s) => {   // heart centred at x,y, width ~ 2s
    c.beginPath();
    c.moveTo(x, y + s * 0.95);
    c.bezierCurveTo(x - s * 0.15, y + s * 0.8, x - s * 1.05, y + s * 0.25, x - s * 1.0, y - s * 0.3);
    c.bezierCurveTo(x - s * 0.95, y - s * 0.95, x - s * 0.2, y - s * 1.0, x, y - s * 0.45);
    c.bezierCurveTo(x + s * 0.2, y - s * 1.0, x + s * 0.95, y - s * 0.95, x + s * 1.0, y - s * 0.3);
    c.bezierCurveTo(x + s * 1.05, y + s * 0.25, x + s * 0.15, y + s * 0.8, x, y + s * 0.95);
    c.closePath();
  };
  BP.heart = (c, x, y, s, col, gloss = true) => {
    BP.heartPath(c, x, y, s);
    c.fillStyle = col; c.fill();
    if (gloss) { c.save(); c.globalAlpha *= 0.55; c.fillStyle = "#fff"; c.beginPath(); c.ellipse(x - s * 0.5, y - s * 0.45, s * 0.22, s * 0.13, -0.6, 0, Math.PI * 2); c.fill(); c.restore(); }
  };
  BP.sparkle = (c, x, y, r, col = "#fff", rot = 0) => {
    c.save(); c.translate(x, y); c.rotate(rot); c.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2;
      c.quadraticCurveTo(0, 0, Math.cos(a) * r, Math.sin(a) * r);
      c.quadraticCurveTo(0, 0, Math.cos(a + Math.PI / 2) * r, Math.sin(a + Math.PI / 2) * r);
    }
    c.closePath(); c.fillStyle = col; c.fill(); c.restore();
  };
  BP.pearl = (c, x, y, r, tint = "#fff6f2") => {
    const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
    g.addColorStop(0, "#ffffff"); g.addColorStop(0.35, tint); g.addColorStop(0.8, "#e6cfd2"); g.addColorStop(1, "#b99aa3");
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
  };
  BP.emoji = (c, ch, x, y, size) => {
    c.save(); c.font = `${Math.round(size)}px "Noto Color Emoji"`; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(ch, x, y); c.restore();
  };

  // white die-cut sticker border around text drawn with current font at x,y
  BP.stickerText = (c, s, x, y, fill, border = 14, borderCol = "#fff", shadow = true) => {
    c.save(); c.lineJoin = "round"; c.miterLimit = 2;
    if (shadow) { c.shadowColor = "rgba(74,16,38,0.28)"; c.shadowBlur = 18; c.shadowOffsetY = 8; }
    c.strokeStyle = borderCol; c.lineWidth = border * 2; c.strokeText(s, x, y);
    c.shadowColor = "transparent"; c.fillStyle = borderCol; c.fillText(s, x, y);
    c.fillStyle = fill; c.fillText(s, x, y);
    c.restore();
  };

  // dilated outline of the person matte (sticker edge), built at quarter res.
  // BP.outlineLayer(S, r, col) -> 270x480 canvas (or null); BP.personOutline draws it full-size.
  BP.outlineLayer = (S, r, col = "#fff", key = "bp_outline") => {
    const m = S.matte; if (!m) return null;
    const w = 270, h = 480, sc = 0.25;
    const M = U.layer("bp_matte_small", w, h); M.c.drawImage(m, 0, 0, w, h);
    const L = U.layer(key, w, h);
    const n = 16;
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; L.c.drawImage(M.cv, Math.cos(a) * r * sc, Math.sin(a) * r * sc); }
    L.c.drawImage(M.cv, 0, 0);
    L.c.globalCompositeOperation = "source-in"; L.c.fillStyle = col; L.c.fillRect(0, 0, w, h);
    L.c.globalCompositeOperation = "source-over";
    return L.cv;
  };
  BP.personOutline = (c, S, r, col = "#fff", alpha = 1) => {
    const cv = BP.outlineLayer(S, r, col); if (!cv) return;
    c.save(); c.globalAlpha = alpha; c.imageSmoothingEnabled = true; c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(cv, 0, 0, 1080, 1920); c.restore();
  };

  // soft rounded "paper" card with shadow
  BP.card = (c, x, y, w, h, r, fill, shadow = 0.22, blur = 30, oy = 12) => {
    c.save(); c.shadowColor = `rgba(74,16,38,${shadow})`; c.shadowBlur = blur; c.shadowOffsetY = oy;
    U.rr(c, x, y, w, h, r); c.fillStyle = fill; c.fill(); c.restore();
  };

  // ease helpers
  BP.pop = (t, k = 16, z = 0.42) => U.spring(t, k, z);
  BP.vis = (w, lt, lead = 0.04) => lt >= w.t0 - lead;
  BP.out = S => 1 - U.inCubic(S.outP);

  // word list with display text cleaned
  BP.wordsOf = S => S.words;

  // blurred footage at quarter res (draw it back with drawImage(cv, 0, 0, 1080, 1920))
  BP.blurred = (S, px = 5, key = "bp_blur") => {
    const L = U.layer(key, 270, 480);
    L.c.filter = `blur(${px}px)`; L.c.drawImage(S.footage, -12, -12, 294, 504); L.c.filter = "none";
    return L.cv;
  };
  // draw text along a quadratic "smile" arc: centre cx, baseline y at centre, half width hw, sag (+ = ends higher)
  BP.arcText = (c, s, cx, y, sag, hw, sp = 0) => {
    const total = c.measureText(s).width + sp * (s.length - 1);
    let x = cx - total / 2;
    for (const ch of s) {
      const w = c.measureText(ch).width, mx = x + w / 2, u = (mx - cx) / hw;
      const yy = y - sag * u * u, slope = -2 * sag * u / hw;
      c.save(); c.translate(mx, yy); c.rotate(Math.atan(slope)); c.fillText(ch, -w / 2, 0); c.restore();
      x += w + sp;
    }
    return total;
  };

  window.BP = BP;
})();
