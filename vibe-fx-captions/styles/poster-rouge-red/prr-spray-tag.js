// Spray Tag: graffiti piece sprayed on the wall behind him, black outline, overspray haze, drips that keep running.
VFX.style({
  id: "prr-spray-tag", name: "Spray Tag", bg: "rouge-red", family: "material", collection: "poster",
  fonts: ["Sedgwick Ave Display", "Permanent Marker"],
  desc: "Each word is sprayed onto the backdrop in a graffiti hand, cream with a black shadow outline, soft overspray and paint drips that slowly run down while he stands in front.",
  use: "Street, music and attitude content: anything that should feel tagged rather than typed.",
  needs: ["cut"], assets: PRR.ALL,
  render(c, S) {
    const K = PRR.C, lt = S.lt;
    const fontFn = s => U.font(s, "Sedgwick Ave Display", 400);
    const Hm = U.clamp(S.head.y1 + 200 - 300, 420, 640);
    const fit = PRR.fitBox(c, S.words, 960, Hm, fontFn, 230, 1.12, 60, 0.18);
    c.font = fontFn(fit.size);
    const asc = PRR.cap(c, "Hk"), lh = asc * 1.12;
    const L = U.layer("prr-tag"), g = L.c; g.font = fontFn(fit.size); g.textBaseline = "alphabetic";
    const y0 = 330 + asc;
    g.translate(S.W / 2, 500); g.rotate(-0.07); g.translate(-S.W / 2, -500);
    fit.lines.forEach((ln, li) => {
      const x0 = S.W / 2 - ln.width / 2 + (li % 2 ? 40 : -30), y = y0 + li * lh;
      ln.words.forEach(w => {
        if (!PRR.on(w, lt)) return;
        const k = PRR.k(w, lt, 0.26), x = x0 + w.x, col = w.emph ? K.acid : K.bone;
        // overspray haze + droplets
        g.save(); g.globalAlpha = 0.33 * k; g.filter = "blur(14px)"; g.fillStyle = col; g.fillText(w.w, x, y); g.restore();
        for (let i = 0; i < 4; i++) PRR.spray(g, S, x + w.width * (i + 0.5) / 4, y - asc * 0.45, asc * 1.1, col, 0.55 * k);
        g.save(); g.beginPath(); g.rect(x - 30, y - asc * 1.6, (w.width + 60) * U.outCubic(k), asc * 2.4); g.clip();
        g.lineJoin = "round"; g.lineWidth = fit.size * 0.09; g.strokeStyle = K.black; g.strokeText(w.w, x + 7, y + 8);
        g.fillStyle = K.black; g.fillText(w.w, x + 7, y + 8);
        g.fillStyle = col; g.fillText(w.w, x, y);
        g.restore();
        PRR.drips(g, x + 10, x + w.width - 10, y - 6, U.inv(w.t0 + 0.15, w.t0 + 2.6, lt), w.i * 3 + S.seed, col, 3, 120, 8);
      });
    });
    g.setTransform(1, 0, 0, 1, 0, 0);
    PRR.erode(g, S, 21, 1, 0.5, 0.35);
    PRR.light(g, S, 0.4);
    PRR.personShadow(g, S, 24, 12, 24, 0.4);
    c.save(); c.globalAlpha = PRR.out(S); c.drawImage(L.cv, 0, 0); c.restore();
    S.person(c);
    PRR.grain(c, S, 0.25);
  },
});
