// Cloud Letters: words are built from real cumulus puffs. The first half of the line floats in the
// dusk sky behind his head, the rest is a cloud bank he stands in, in front of his legs.
VFX.style({
  id: "pvi-cloud-letters", name: "Cloud Letters", bg: "violet", collection: "poster", family: "material",
  fonts: ["Bagel Fat One", "Instrument Serif"],
  desc: "Each word condenses out of soft, sunlit cumulus puffs: the first half of the line floats in a dusk sky behind his head, the rest forms a cloud bank he stands in.",
  use: "Dreamy, aspirational lines: goals, daydreams, 'head in the clouds' hooks.",
  needs: ["cut"], assets: PVI.A("puff.png", "grain.png"),
  render(c, S) {
    const out = PVI.out(S), puff = S.img(PVI.T + "puff.png");
    // dusk-sky grade on the wall
    c.save();
    const g = c.createLinearGradient(0, 0, 0, 1920);
    g.addColorStop(0, "rgba(18,8,64,0.62)"); g.addColorStop(0.38, "rgba(70,40,170,0.08)");
    g.addColorStop(0.66, "rgba(255,140,190,0.26)"); g.addColorStop(0.78, "rgba(255,170,120,0.22)"); g.addColorStop(1, "rgba(30,14,80,0.35)");
    c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
    c.restore();
    if (!puff) return;
    const F = (s) => U.font(s, "Bagel Fat One", 400);
    const ws = S.words, n = ws.length, nTop = n <= 3 ? n : Math.ceil(n * 0.55);
    const topY = 300, topH = Math.max(360, S.head.y1 + 300 - topY);
    const A = PVI.stack(c, ws.slice(0, nTop), { id: "cl-a", font: F, maxW: 940, maxH: topH, maxSize: 260, lh: 0.96, top: topY, upper: false, gap: 0.22, ls: 0.03, capH: 0.72 });
    const B = nTop < n ? PVI.stack(c, ws.slice(nTop), { id: "cl-b", font: F, maxW: 960, maxH: 330, maxSize: 210, lh: 0.96, top: 1460 - Math.min(330, 210 * 0.96 * 2), gap: 0.22, ls: 0.03, capH: 0.72 }) : null;

    const bmp = (w) => {
      const size = w.size, pad = size * 0.3;
      return PVI.cache("pvi-cloud|" + w.w + "|" + Math.round(size), w.width + pad * 2, size * 1.25 + pad * 2, (cc, cv) => {
        const m = document.createElement("canvas"); m.width = cv.width; m.height = cv.height;
        const mc = m.getContext("2d"); mc.font = F(size); mc.letterSpacing = (0.03 * size) + "px"; mc.textBaseline = "alphabetic";
        mc.fillText(w.w, pad, pad + size * 0.92);
        const d = mc.getImageData(0, 0, m.width, m.height).data, step = Math.max(5, size * 0.085);
        const A = (x, y) => (x < 0 || y < 0 || x >= m.width || y >= m.height) ? 0 : d[(Math.round(y) * m.width + Math.round(x)) * 4 + 3];
        // soft vapour body that keeps the letterform readable
        cc.save(); cc.filter = `blur(${size * 0.03}px)`; cc.drawImage(m, 0, 0); cc.globalCompositeOperation = "source-in";
        const vg = cc.createLinearGradient(0, pad, 0, pad + size); vg.addColorStop(0, "#ffffff"); vg.addColorStop(0.55, "#f2edff"); vg.addColorStop(1, "#a99be6"); cc.fillStyle = vg; cc.fillRect(0, 0, cv.width, cv.height); cc.restore();
        // billows: puffs only on the rim of the letterform (bigger on top edges), a few soft ones inside
        const rim = [], core = [];
        for (let y = 0; y < m.height; y += step) for (let x = 0; x < m.width; x += step) {
          const h = U.hash(x * 0.13 + y * 7.31 + size);
          const px = x + (h - 0.5) * step, py = y + (U.hash(h * 91) - 0.5) * step;
          if (A(px, py) < 150) continue;
          const e = step * 0.9, up = A(px, py - e) < 60, edge = up || A(px - e, py) < 60 || A(px + e, py) < 60 || A(px, py + e) < 60;
          (edge ? rim : core).push([px, py, h, up]);
        }
        core.forEach(([x, y, h], i) => { if (h > 0.45) return; const k = Math.floor(h * 8.9) % 4, sz = size * 0.3; cc.globalAlpha = 0.55; cc.drawImage(puff, (k % 2) * 256, (k >> 1) * 256, 256, 256, x - sz / 2, y - sz / 2, sz, sz); });
        cc.globalAlpha = 1;
        rim.sort((p, q) => q[1] - p[1]);
        rim.forEach(([x, y, h, up], i) => {
          const k = Math.floor(U.hash(i * 3.7 + h) * 4);
          const sz = size * (up ? 0.3 : 0.2) * (0.8 + 0.4 * U.hash(i * 1.9 + 3));
          cc.drawImage(puff, (k % 2) * 256, (k >> 1) * 256, 256, 256, x - sz / 2, y - sz * (up ? 0.62 : 0.5), sz, sz);
        });
      });
    };
    const drawGroup = (G, shadow) => {
      if (!G) return;
      G.all.forEach((w, i) => {
        const k = PVI.k(w, S.lt, 0.55, 0.08);
        if (k <= 0) return;
        const cv = bmp(w), pad = w.size * 0.3, e = U.outCubic(k);
        const x = w.x - pad + Math.sin(S.t * 0.6 + i * 1.7) * 6, y = w.base - w.size * 0.92 - pad + Math.sin(S.t * 0.8 + i) * 5 + (1 - e) * 30;
        c.save(); c.globalAlpha = out * U.clamp(k * 1.6);
        if (k < 1) c.filter = `blur(${(1 - e) * 14}px)`;
        const s = 0.88 + 0.12 * e;
        c.translate(x + cv.width / 2, y + cv.height / 2); c.scale(s, s);
        if (shadow) { c.shadowColor = "rgba(24,8,70,0.42)"; c.shadowBlur = 36; c.shadowOffsetY = 34; c.shadowOffsetX = 12; }
        c.drawImage(cv, -cv.width / 2, -cv.height / 2);
        c.restore();
      });
    };
    // a distant cloud bank on the horizon behind him
    const hz = S.map(540, 1478)[1];
    c.save(); c.globalAlpha = 0.55;
    for (let i = 0; i < 16; i++) {
      const x = -60 + i * 76 + U.hash(i) * 40, sz = 110 + U.hash(i * 3) * 150, k = Math.floor(U.hash(i * 5) * 4);
      c.drawImage(puff, (k % 2) * 256, (k >> 1) * 256, 256, 256, x - sz / 2, hz - sz * 0.62 + Math.sin(S.t * 0.4 + i) * 3, sz, sz * 0.9);
    }
    c.restore();
    drawGroup(A, true);
    S.person(c);
    drawGroup(B, false);
    PVI.grain(c, S, 0.1);
  },
});
