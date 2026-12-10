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
    const fl = PRR.flowHead(c, S, S.words, fontFn, { top: 310, maxSize: 230, minSize: 50, lead: 1.1, gapK: 0.16, bottomRaw: 680 });
    const L = U.layer("prr-tag"), g = L.c; g.font = fontFn(fl.size); g.textBaseline = "alphabetic";
    const asc = fl.asc, size = fl.size;
    fl.rows.forEach(row => row.items.forEach(it => {
        const w = it.w, x = it.x, y = row.y;
        if (!PRR.on(w, lt)) return;
        const k = PRR.k(w, lt, 0.26), col = w.emph ? K.acid : K.bone;
        g.save(); g.globalAlpha = 0.33 * k; g.filter = "blur(14px)"; g.fillStyle = col; g.fillText(w.w, x, y); g.restore();
        for (let i = 0; i < 3; i++) PRR.spray(g, S, x + it.width * (i + 0.5) / 3, y - asc * 0.45, asc * 1.1, col, 0.5 * k);
        g.save(); g.beginPath(); g.rect(x - 30, y - asc * 1.6, (it.width + 60) * U.outCubic(k), asc * 2.4); g.clip();
        g.lineJoin = "round"; g.lineWidth = size * 0.09; g.strokeStyle = K.black; g.strokeText(w.w, x + 7, y + 8);
        g.fillStyle = K.black; g.fillText(w.w, x + 7, y + 8);
        g.fillStyle = col; g.fillText(w.w, x, y);
        g.restore();
        PRR.drips(g, x + 10, x + it.width - 10, y - 6, U.inv(w.t0 + 0.15, w.t0 + 2.6, lt), w.i * 3 + S.seed, col, 3, 120, 8);
    }));
    g.setTransform(1, 0, 0, 1, 0, 0);
    PRR.erode(g, S, 21, 1, 0.5, 0.35);
    PRR.light(g, S, 0.4);
    PRR.personShadow(g, S, 24, 12, 24, 0.4);
    c.save(); c.globalAlpha = PRR.out(S); c.drawImage(L.cv, 0, 0); c.restore();
    S.person(c);
    PRR.grain(c, S, 0.25);
  },
});
