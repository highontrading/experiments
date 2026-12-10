// Candy Hearts: every word is stamped on a chalky pastel conversation-heart candy that tumbles
// in and piles up into a sweet heap in front of the speaker.
VFX.style({
  id: "pbp-candy-hearts", name: "Candy Hearts", bg: "blush-pink", family: "kinetic", collection: "poster",
  fonts: ["Oswald", "Inter"],
  desc: "Each word is printed in smudgy red ink on a chalky pastel conversation-heart candy that tumbles in, bounces and settles into a heap of sweets in front of the speaker.",
  use: "Valentine's, relationships, compliments and cute 'say it sweet' messages.",
  needs: [],
  render(c, S) {
    const P = PBP, C = P.C, lt = S.lt, out = P.out(S);
    const n = S.words.length, cols = n <= 4 ? 2 : 3, rows = Math.ceil(n / cols);
    const hh = Math.min((cols === 2 ? 400 : 320) * 0.9, 860 / (rows * 0.84 + 0.16)), hw = hh / 0.9;
    const rowStep = hh * 0.84;
    const top = 1480 - rowStep * (rows - 1) - hh * 0.5;
    const PAL = [[255, 196, 212], [190, 238, 214], [255, 236, 160], [214, 196, 250], [255, 250, 240], [255, 204, 170]];
    const shape = P.cache(`chh-heart|${hw}`, () => {
      const cv = P.canvas(hw + 40, hh + 40), g = cv.getContext("2d"); g.fillStyle = "#fff";
      P.heartPath(g, (hw + 40) / 2, (hh + 40) / 2 + hh * 0.04, hw * 0.47); g.fill();
      return { cv, ox: -(hw + 40) / 2, oy: -(hh + 40) / 2, w: cv.width, h: cv.height };
    });
    const nz = P.noiseData(3);
    S.words.forEach((w, i) => {
      const t = lt - w.t0 + 0.1; if (t <= 0) return;
      const r = Math.floor(i / cols), k = i % cols, inRow = Math.min(cols, n - r * cols);
      const x = 540 + (k - (inRow - 1) / 2) * hw * 0.98 + (U.hash(i * 2.3 + S.seed) - 0.5) * 30;
      const y = top + r * rowStep + (U.hash(i * 4.1) - 0.5) * 24;
      const rot = (U.hash(i * 5.9 + S.seed) - 0.5) * 0.5;
      const col = w.emph ? [255, 150, 186] : PAL[(i + S.seed) % PAL.length];
      const lit = P.lit(`chh|${hw}|${col}`, shape, { blur: Math.round(hw * 0.05), depth: hw * 0.05, profile: "soft", base: col, bump: { data: nz.im, sc: 1, amp: 0.25 }, amb: 0.72, dif: 0.4, spec: 0.06, shin: 8, spec2: 0.04, rim: col.map(v => v * 0.75), rimK: 0.7 });
      const sh = P.shadow(`chh|${hw}`, shape, 14, "rgb(110,30,60)");
      // tumble in from above and bounce
      const f = U.clamp(t / 0.3), land = t - 0.3;
      const yy = f < 1 ? y - 520 * (1 - f * f) : y - Math.abs(Math.sin(land * 9)) * 40 * Math.exp(-land * 7);
      const rr = rot + (1 - U.outCubic(U.clamp(t / 0.5))) * 1.6 * (i % 2 ? 1 : -1);
      c.save(); c.globalAlpha = out * 0.45 * U.clamp(t * 3); c.translate(x + 10, y + 16); c.rotate(rot); c.drawImage(sh.cv, sh.ox, sh.oy); c.restore();
      c.save(); c.globalAlpha = out; c.translate(x, yy); c.rotate(rr);
      c.drawImage(lit.cv, lit.ox, lit.oy);
      // stamped text
      const txt = P.bare(w.w).toUpperCase() || w.w.toUpperCase();
      const fs = U.fit(c, txt, hw * 0.58, hw * 0.22, s => U.font(s, "Oswald", 700), 20);
      c.font = U.font(fs, "Oswald", 700); c.textAlign = "center"; c.textBaseline = "middle";
      c.fillStyle = "rgba(214,24,60,0.25)"; c.fillText(txt, 2, -hh * 0.06 + 2);
      c.filter = "blur(0.6px)"; c.fillStyle = "rgba(214,24,60,0.92)"; c.fillText(txt, 0, -hh * 0.06); c.filter = "none";
      c.restore();
    });
    const a = U.outCubic(U.inv(0.2, 0.6, lt)) * out;
    c.globalAlpha = a;
    P.meta(c, "SWEETHEARTS — ASSORTED", 540, top - hh * 0.55 - 20, 20, C.cherryD, "center", 6);
    c.globalAlpha = 1;
    P.grain(c, S, 0.05);
  },
});
