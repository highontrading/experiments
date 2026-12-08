// ROUGE RED shared helpers (namespace window.RR). Never calls VFX.style.
(function () {
  const C = {
    cream: "#f8ece0", ivory: "#fff6ea", ink: "#0d0607", black: "#000000",
    blood: "#c8102e", red: "#a50f22", ox: "#4a0a14", wine: "#24050a",
    gold: "#d6ad66", champ: "#f2ddb0", bronze: "#8a6328",
  };
  const R = { C };

  R.up = ws => ws.map(w => ({ ...w, w: w.w.toUpperCase() }));
  // alpha multiplier for the exit
  R.out = S => 1 - U.inCubic(S.outP);
  R.on = (w, lt, lead = 0.03) => lt >= w.t0 - lead;

  // cap height (px) of the current font
  R.cap = (c, s = "H") => { const m = c.measureText(s); return m.actualBoundingBoxAscent; };

  // find the largest size <= size at which `words` wrap into <= maxLines lines of maxW
  R.fitLines = (c, words, maxW, maxLines, size, fontFn, min = 30, gapK = null) => {
    let s = size;
    for (;;) {
      c.font = fontFn(s);
      const gap = gapK != null ? s * gapK : null;
      const lines = U.lines(c, words, maxW, gap);
      const widest = Math.max(...lines.map(l => l.width));
      if ((lines.length <= maxLines && widest <= maxW) || s <= min) return { size: s, lines };
      s -= 4;
    }
  };

  // impact shake offset from a set of hit times (seconds, local)
  R.shake = (lt, hits, amp = 16, len = 0.28, seed = 1) => {
    let dx = 0, dy = 0;
    hits.forEach((h, k) => {
      const x = (lt - h) / len; if (x < 0 || x > 1) return;
      const e = Math.pow(1 - x, 2) * amp;
      dx += U.noise1(lt * 60 + k * 7 + seed) * e; dy += U.noise1(lt * 60 + 33 + k * 5 + seed) * e;
    });
    return [dx, dy];
  };

  // film grain tile (deterministic), drawn as a pattern with low alpha
  let grainCv = null;
  R.grain = (c, S, a = 0.06) => {
    if (!grainCv) {
      grainCv = document.createElement("canvas"); grainCv.width = grainCv.height = 256;
      const g = grainCv.getContext("2d"), id = g.createImageData(256, 256);
      for (let i = 0; i < 256 * 256; i++) { const v = Math.floor(U.hash(i * 0.731 + 0.17) * 255); id.data[i * 4] = id.data[i * 4 + 1] = id.data[i * 4 + 2] = v; id.data[i * 4 + 3] = 255; }
      g.putImageData(id, 0, 0);
    }
    c.save(); c.globalAlpha = a; c.globalCompositeOperation = "overlay";
    const ox = Math.floor(U.hash(Math.floor(S.t * 24)) * 256), oy = Math.floor(U.hash(Math.floor(S.t * 24) + 9) * 256);
    c.translate(-ox, -oy); c.fillStyle = c.createPattern(grainCv, "repeat"); c.fillRect(0, 0, S.W + 256, S.H + 256);
    c.restore();
  };

  R.vignette = (c, S, a = 0.5, inner = 0.35) => {
    const g = c.createRadialGradient(S.W / 2, S.H * 0.45, S.H * inner * 0.5, S.W / 2, S.H * 0.45, S.H * 0.75);
    g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, `rgba(0,0,0,${a})`);
    c.fillStyle = g; c.fillRect(0, 0, S.W, S.H);
  };

  // gradient for gold / champagne foil across a text band
  R.gold = (c, y0, y1, shift = 0) => {
    const g = c.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, "#fff1c9"); g.addColorStop(0.35, "#e2bd74"); g.addColorStop(0.55, "#a87a32");
    g.addColorStop(0.75, "#e9cc8a"); g.addColorStop(1, "#8a6328");
    return g;
  };

  // y position helpers: lower block over trousers / red floor, safe zone
  R.lowY = S => Math.min(1380, Math.max(1180, S.body.y0 + S.body.h * 0.55));

  // dim backdrop gradient for legibility at the bottom
  R.floorShade = (c, S, a = 0.55, y0 = 1000) => {
    const g = c.createLinearGradient(0, y0, 0, 1600);
    g.addColorStop(0, "rgba(10,2,4,0)"); g.addColorStop(1, `rgba(10,2,4,${a})`);
    c.fillStyle = g; c.fillRect(0, y0, S.W, 1600 - y0 + 320);
  };

  // draw a word list laid out as lines; cb(w, x, y, line) per word (x = word left, y = baseline)
  R.eachWord = (lines, cx, y0, lh, align, cb) => {
    lines.forEach((ln, li) => {
      const x0 = align === "left" ? cx : align === "right" ? cx - ln.width : cx - ln.width / 2;
      ln.words.forEach(w => cb(w, x0 + w.x, y0 + li * lh, ln, li));
    });
  };

  // soft dark elliptical scrim behind a text block (keeps light type legible over the white tee)
  R.scrim = (c, cx, cy, w, h, a = 0.5) => {
    if (a <= 0.01) return;
    c.save(); c.translate(cx, cy); c.scale((w / 2 + 150) / 100, (h / 2 + 110) / 100);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 100);
    g.addColorStop(0, `rgba(14,2,5,${a})`); g.addColorStop(0.55, `rgba(14,2,5,${a * 0.7})`); g.addColorStop(1, "rgba(14,2,5,0)");
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, 100, 0, Math.PI * 2); c.fill(); c.restore();
  };
  // scrim for a U.lines block: first baseline y0, line height lh
  R.scrimLines = (c, S, lines, cx, y0, lh, cap, a = 0.5, t0 = null) => {
    const w = Math.max(...lines.map(l => l.width)), top = y0 - cap, bot = y0 + (lines.length - 1) * lh;
    const k = t0 == null ? 1 : U.smooth(t0 - 0.15, t0 + 0.2, S.lt);
    R.scrim(c, cx, (top + bot) / 2, w, bot - top, a * k * R.out(S));
  };

  window.RR = R;
})();
