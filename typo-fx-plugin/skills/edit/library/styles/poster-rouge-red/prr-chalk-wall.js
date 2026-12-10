// Chalk Wall: hand-chalked lockup on the red seamless behind him, wrapping around his head like the grass-chalk poster.
VFX.style({
  id: "prr-chalk-wall", name: "Chalk Wall", bg: "rouge-red", family: "material", collection: "poster",
  fonts: ["Permanent Marker"],
  desc: "A huge hand-chalked lockup builds word by word on the red backdrop behind him, wrapping around his head, dry and grainy, with the key word only outlined in acid-yellow chalk.",
  use: "Manifesto lines and bold statements where the words should feel painted into the set.",
  needs: ["cut"], assets: PRR.ALL,
  render(c, S) {
    const K = PRR.C, lt = S.lt;
    const fontFn = s => U.font(s, "Permanent Marker", 400);
    const fl = PRR.flowHead(c, S, PRR.up(S.words), fontFn, { top: 300, maxSize: 250, minSize: 44, lead: 1.06, gapK: 0.2, bottomRaw: 680 });
    const L = U.layer("prr-chalk"), g = L.c;
    g.textBaseline = "alphabetic"; g.font = fontFn(fl.size);
    fl.rows.forEach((row, ri) => row.items.forEach(it => {
      const w = it.w; if (!PRR.on(w, lt)) return;
      const k = PRR.k(w, lt, 0.2), r = (U.hash(w.i * 3.1 + S.seed) - 0.5) * 0.07;
      g.save(); g.translate(it.x + it.width / 2, row.y - fl.asc / 2); g.rotate(r - 0.02); g.translate(-it.width / 2, fl.asc / 2);
      g.beginPath(); g.rect(-20, -fl.asc * 1.4, (it.width + 40) * U.outCubic(k), fl.asc * 1.9); g.clip();
      if (w.emph) { g.lineWidth = Math.max(5, fl.size * 0.04); g.lineJoin = "round"; g.strokeStyle = K.acid; g.strokeText(w.w, 0, 0); }
      else { g.fillStyle = K.bone; g.fillText(w.w, 0, 0); }
      g.restore();
    }));
    PRR.erode(g, S, 11 + S.seed, 1, 1.25, 0.75);
    PRR.erode(g, S, 5, 1, 0.55, 0.45);
    PRR.light(g, S, 0.4);
    PRR.personShadow(g, S, 30, 10, 26, 0.45);
    c.save(); c.globalAlpha = PRR.out(S); c.drawImage(L.cv, 0, 0); c.restore();
    S.person(c);
    PRR.grain(c, S, 0.26);
  },
});
