// Pearl Type: letters built from strings of lustrous pearls that pop into place one by one,
// sweeping across each word as it is spoken.
VFX.style({
  id: "bp-pearl-type", name: "Pearl Type", bg: "blush-pink", family: "material",
  fonts: ["Titan One"],
  desc: "Every letter is set in hundreds of lustrous pearls that pop into place in a sweep across each word as it is spoken.",
  use: "Jewellery, bridal, luxury and anything that should feel precious.",
  needs: [],
  render(c, S) {
    const lt = S.lt, out = BP.out(S);
    const pages = U.pages(S.words, { max: 3, chars: 13 });
    const pg = U.pageAt(pages, lt);
    const g = 15;                                     // pearl grid pitch (px)
    const key = "pearl:" + pg.words[0].i + ":" + pg.words.map(w => w.w).join(" ");
    const lay = BP.memo(key, () => {
      // lay out at full res on a scratch canvas, then sample at grid pitch
      const cv = document.createElement("canvas"); cv.width = 1080; cv.height = 600; const x = cv.getContext("2d");
      const F = s => U.font(s, "Titan One", 400);
      let size = 190;
      const words = pg.words.map(w => ({ ...w, w: w.w.toUpperCase() }));
      size = BP.fitWords(x, words, 900, size, F, 70);
      x.font = F(size);
      let lines = U.lines(x, words, 920, size * 0.28);
      if (lines.length > 2) { size *= 0.8; x.font = F(size); lines = U.lines(x, words, 920, size * 0.28); }
      const lh = size * 0.98, top = 300 - lines.length * lh / 2;
      const wordBoxes = [];
      x.fillStyle = "#000"; x.textBaseline = "alphabetic";
      lines.forEach((ln, li) => ln.words.forEach(w => {
        const xx = 540 - ln.width / 2 + w.x, yy = top + li * lh + size * 0.86;
        x.fillText(w.w, xx, yy); wordBoxes.push({ i: w.i, x0: xx, x1: xx + w.width, y0: yy - size, y1: yy });
      }));
      const data = x.getImageData(0, 0, 1080, 600).data;
      const pts = [];
      for (let row = 0, yy = 0; yy < 600; row++, yy += g * 0.87) {
        for (let xx = (row % 2) * g / 2; xx < 1080; xx += g) {
          const a = data[(Math.round(yy) * 1080 + Math.round(xx)) * 4 + 3];
          if (a > 128) {
            const wb = wordBoxes.find(b => xx >= b.x0 - 4 && xx <= b.x1 + 4 && yy >= b.y0 && yy <= b.y1 + 10) || wordBoxes[0];
            pts.push({ x: xx, y: yy, i: wb.i, u: (xx - wb.x0) / Math.max(1, wb.x1 - wb.x0) });
          }
        }
      }
      return { pts };
    });
    const sprite = BP.memo("pearlSprite", () => {
      const cv = document.createElement("canvas"); cv.width = 40; cv.height = 40; const x = cv.getContext("2d");
      x.fillStyle = "rgba(74,16,38,0.35)"; x.beginPath(); x.arc(21.5, 23, 9.5, 0, Math.PI * 2); x.filter = "blur(1.5px)"; x.fill(); x.filter = "none";
      BP.pearl(x, 20, 20, 9.2, "#fff4f0");
      x.fillStyle = "rgba(255,255,255,0.95)"; x.beginPath(); x.arc(16.5, 16, 2.6, 0, Math.PI * 2); x.fill();
      return cv;
    });
    const cy = 1180, oy = cy - 300;
    c.globalAlpha = out;
    const wt = {}; S.words.forEach(w => wt[w.i] = w.t0);
    for (const p of lay.pts) {
      const t0 = wt[p.i] - 0.05 + p.u * 0.28 + U.hash(p.x * 0.37 + p.y) * 0.05;
      const k = U.outBack(U.inv(t0, t0 + 0.16, lt), 2.2);
      if (k <= 0) continue;
      const s = 0.9 * k + 0.1 * U.hash(p.x + p.y * 3) * k;
      const sz = 40 * s;
      c.drawImage(sprite, p.x - sz / 2, oy + p.y - sz / 2 - (1 - U.clamp(k)) * 20, sz, sz);
    }
  },
});
