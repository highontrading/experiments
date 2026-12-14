// KINETIC shared helpers (namespace window.KN). Never calls VFX.style.
// The Kinetic family: big, smooth, mixed-size caption lockups that move like they were keyframed by hand.
// Every style is a pure function of time. Colours: S.opt.accent > brand accent > the style's own default.
(function () {
  const C = {
    white: "#ffffff", red: "#ff2d48", hot: "#ff3d8b", pink: "#ff5fd2", violet: "#8b6cff", periwinkle: "#7f8cff",
    blue: "#3d7bff", cyan: "#3fe0ff", orange: "#ff7a1a", amber: "#ffb000", yellow: "#ffe14a", lime: "#c8ff3d",
  };
  const K = { C };

  K.acc = (S, def) => S.opt.accent || (S.brand ? S.pal.accent : def);
  K.acc2 = (S, def) => S.opt.accent2 || def;
  K.ink = S => S.opt.ink || "#ffffff";
  // display text: no markup, no trailing comma / full stop (keeps ! ? and …)
  K.bare = s => s.replace(/[*]/g, "").replace(/(?<!\.)[,.;:]+$/, "");
  K.sans = (s, w = 800) => U.font(s, "Poppins", w);
  K.serif = s => U.font(s, "Playfair Display", 900, "italic");
  K.on = (w, lt, lead = 0.06) => lt >= w.t0 - lead;
  K.wordK = (w, lt, len = 0.42, lead = 0.06) => U.inv(w.t0 - lead, w.t0 - lead + len, lt);

  K.shadow = (c, a = 0.55, b = 18) => { c.shadowColor = `rgba(0,0,0,${a})`; c.shadowBlur = b; c.shadowOffsetX = 0; c.shadowOffsetY = Math.round(b * 0.16); };
  K.glow = (c, col, b) => { c.shadowColor = col; c.shadowBlur = b; c.shadowOffsetX = 0; c.shadowOffsetY = 0; };
  K.noShadow = c => { c.shadowColor = "transparent"; c.shadowBlur = 0; c.shadowOffsetY = 0; };

  // Directional motion blur: the text drawn along (dx, dy), heaviest at the head (x, y), fading into the tail.
  K.smear = (c, s, x, y, dx, dy) => {
    const len = Math.hypot(dx, dy), n = Math.max(2, Math.min(18, Math.round(len / 6)));
    const a0 = c.globalAlpha;
    let norm = 0; for (let i = 0; i < n; i++) norm += 1 - 0.7 * i / (n - 1);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1);
      c.globalAlpha = Math.min(1, a0 * (1 - 0.7 * f) / norm * 2.4);
      c.fillText(s, x - dx * f, y - dy * f);
    }
    c.globalAlpha = a0;
  };

  // One word, centred on cx with its baseline at by. o: a, fill, blur, dx/dy (smear), sc/sx/sy (scale about
  // pivot px above the baseline), rot, skew, glow {col, b}, shadow (false = none), stroke {col, w}
  K.word = (c, s, font, cx, by, o = {}) => {
    const a = o.a == null ? 1 : o.a; if (a <= 0.004 || !s) return;
    const sx = o.sx || o.sc || 1, sy = o.sy || o.sc || 1, pv = o.pivot || 0;
    c.save();
    c.font = font; c.textAlign = "center"; c.textBaseline = "alphabetic";
    c.translate(cx, by - pv);
    if (o.rot) c.rotate(o.rot);
    if (o.skew) c.transform(1, 0, o.skew, 1, 0, 0);
    c.scale(sx, sy);
    c.fillStyle = o.fill || "#ffffff";
    if (o.blur > 0.4) c.filter = `blur(${o.blur.toFixed(1)}px)`;
    const dx = (o.dx || 0) / sx, dy = (o.dy || 0) / sy;
    c.globalAlpha = a;
    if (Math.hypot(dx, dy) > 5) {
      K.noShadow(c); K.smear(c, s, 0, pv, dx, dy);
    } else {
      if (o.glow) { K.glow(c, o.glow.col, o.glow.b); c.fillText(s, 0, pv); if (o.glow.twice) c.fillText(s, 0, pv); }
      if (o.shadow !== false) {   // a soft drop plus a tight contact shadow so white reads on light clothes and walls
        K.shadow(c, 0.5 * Math.min(1, a * 1.2), o.shadowB || 20); c.fillText(s, 0, pv);
        K.shadow(c, 0.42 * Math.min(1, a * 1.2), 5);
      } else K.noShadow(c);
      c.fillText(s, 0, pv);
      if (o.stroke) { K.noShadow(c); c.lineWidth = o.stroke.w; c.strokeStyle = o.stroke.col; c.lineJoin = "round"; c.strokeText(s, 0, pv); }
    }
    c.restore();
  };

  // ---------------------------------------------------------------- lockup ----
  // A page of words set as a stacked lockup: hero words (emph, or the longest) huge on their own row, the rest
  // small in rows between them. A short small word right before a hero tucks in at the hero's lower left.
  // Returns { rows: [{ hero, y, asc, desc, width, items: [{ w, s, hero, tuck, font, size, x, width, asc, desc }] }], h, w }
  K.lockup = (c, words, o = {}) => {
    o = Object.assign({
      maxW: 930, hero: 300, minHero: 110, ratio: 0.36, minSmall: 58, maxSmall: 112, maxHeroes: 1,
      heroFont: s => K.sans(s, 900), smallFont: s => K.sans(s, 800), lead: 0.86, tuck: true, heroUpper: false, smallUpper: false,
    }, o);
    const heroes = new Set(words.filter(w => w.emph).slice(0, o.maxHeroes).map(w => w.i));
    if (!heroes.size && words.length) {
      let best = words[0]; const L = w => K.bare(w.w).replace(/\W/g, "").length;
      words.forEach(w => { if (L(w) > L(best)) best = w; });
      heroes.add(best.i);
    }
    const txt = (w, h) => { const s = K.bare(w.w); return (h ? o.heroUpper : o.smallUpper) ? s.toUpperCase() : s; };
    const raw = []; let cur = null;
    for (const w of words) {
      const h = heroes.has(w.i);
      if (h) { if (cur) raw.push(cur); cur = null; raw.push({ hero: true, items: [{ w, s: txt(w, true), hero: true }] }); }
      else { if (!cur) cur = { hero: false, items: [] }; cur.items.push({ w, s: txt(w, false), hero: false }); }
    }
    if (cur) raw.push(cur);
    raw.filter(r => r.hero).forEach(r => { const it = r.items[0]; it.size = U.fit(c, it.s, o.maxW, o.hero, o.heroFont, o.minHero); it.font = o.heroFont(it.size); });
    const heroMax = Math.max(o.minHero, ...raw.filter(r => r.hero).map(r => r.items[0].size));
    const small = U.clamp(heroMax * o.ratio, o.minSmall, o.maxSmall);
    const rows = [];
    for (const r of raw) {
      if (r.hero) { rows.push(r); continue; }
      c.font = o.smallFont(small); const sp = c.measureText(" ").width;
      let line = { hero: false, items: [] }, wsum = 0;
      for (const it of r.items) {
        const ww = c.measureText(it.s).width;
        if (line.items.length && wsum + sp + ww > o.maxW) { rows.push(line); line = { hero: false, items: [] }; wsum = 0; }
        it.size = small; it.font = o.smallFont(small); wsum += (line.items.length ? sp : 0) + ww; line.items.push(it);
      }
      if (line.items.length) rows.push(line);
    }
    if (o.tuck) for (let i = 0; i + 1 < rows.length; i++) {
      const a = rows[i], b = rows[i + 1];
      if (!a.hero && b.hero && a.items.length === 1 && a.items[0].s.length <= 4) {
        c.font = a.items[0].font; const tw = c.measureText(a.items[0].s).width;
        c.font = b.items[0].font; const hw = c.measureText(b.items[0].s).width;
        if (tw + hw + 14 <= o.maxW) { a.items[0].tuck = true; b.items.unshift(a.items[0]); rows.splice(i, 1); }
      }
    }
    let W = 0;
    for (const r of rows) {
      let x = 0; r.asc = 0; r.desc = 0;
      r.items.forEach((it, k) => {
        c.font = it.font; const m = c.measureText(it.s);
        it.width = m.width; it.asc = m.actualBoundingBoxAscent; it.desc = m.actualBoundingBoxDescent;
        c.font = o.smallFont(small); const gap = k ? (r.items[k - 1].tuck ? 14 : c.measureText(" ").width) : 0;
        it.x = x + gap; x = it.x + it.width;
        if (!it.tuck) { r.asc = Math.max(r.asc, it.asc); r.desc = Math.max(r.desc, it.desc); }
      });
      r.width = x; r.items.forEach(it => { it.x -= x / 2; it.cx = it.x + it.width / 2; });
      W = Math.max(W, x);
    }
    let y = 0;
    rows.forEach((r, i) => {
      if (i === 0) y = r.asc;
      else { const p = rows[i - 1]; y += p.desc * 0.45 + r.asc * o.lead + (p.hero || r.hero ? 0 : r.asc * 0.14); }
      r.y = y;
    });
    const last = rows[rows.length - 1];
    return { rows, h: last ? last.y + last.desc : 0, w: W, small, heroMax };
  };

  // ------------------------------------------------------------ placement ----
  // top y for a block of height h. where: chest (under the chin), low, upper. S.opt.y (0..1, block centre) wins.
  K.top = (S, h, where = "chest") => {
    const lo = 1450 - h;
    if (S.opt.y != null) return U.clamp(S.opt.y * S.H - h / 2, 140, Math.max(140, lo));
    if (where === "low") return Math.max(300, lo);
    if (where === "upper") return U.clamp(S.head.y0 - h * 0.15, 160, Math.max(160, lo));
    return U.clamp(Math.max(S.head.y1 + 70, 820), 300, Math.max(300, lo));
  };

  // ---------------------------------------------------------------- pages ----
  // Current page plus the previous one while it is still leaving. Each entry: { pg, k } (k = exit progress 0..1).
  K.flow = (S, pages, exitLen = 0.24) => {
    const lt = S.lt; let ci = 0;
    pages.forEach((p, i) => { if (lt >= p.t0 - 0.06) ci = i; });
    const out = [];
    if (ci > 0) { const s0 = pages[ci].t0 - 0.06; const k = U.inv(s0, s0 + exitLen, lt); if (k < 1) out.push({ pg: pages[ci - 1], k, prev: true }); }
    out.push({ pg: pages[ci], k: S.outP, prev: false });
    return out;
  };
  K.pages = (S, max = 4, chars = 22) => U.pages(S.words, { max, chars });

  // a gentle continuous push so a held lockup never sits dead still
  K.breathe = (S, pg, amt = 0.028) => 1 + amt * U.smooth(pg.t0, pg.t0 + 2.4, S.lt);

  // letters of s with their centre x measured from the word's centre (prefix widths keep kerning close)
  K.letters = (c, s, font) => {
    c.font = font; const W = c.measureText(s).width, out = [];
    for (let j = 0; j < s.length; j++) {
      const a = c.measureText(s.slice(0, j)).width, b = c.measureText(s.slice(0, j + 1)).width;
      out.push({ ch: s[j], cx: (a + b) / 2 - W / 2, w: b - a, j });
    }
    return out;
  };

  // draw a lockup block: centre x, top y, a slow breathe scale about the block centre
  K.frame = (c, S, L, top, sc, fn) => {
    c.save(); c.translate(S.W / 2, top + L.h / 2); c.scale(sc, sc); c.translate(0, -L.h / 2);
    fn(); c.restore();
  };

  window.KN = K;
})();
