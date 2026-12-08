// Chalk Wall: hand-chalked lockup on the red seamless, tilted like the grass-chalk poster; he stands in front.
VFX.style({
  id: "prr-chalk-wall", name: "Chalk Wall", bg: "rouge-red", family: "material", collection: "poster",
  fonts: ["Permanent Marker", "Inter"],
  desc: "A huge hand-chalked lockup builds word by word on the red backdrop behind him, every line justified to its own size, dry and grainy, with the key word only outlined in acid-yellow chalk.",
  use: "Manifesto lines and bold statements where the words should feel painted into the set.",
  needs: ["cut"], assets: PRR.ALL,
  render(c, S) {
    const K = PRR.C, lt = S.lt;
    const fontFn = s => U.font(s, "Permanent Marker", 400);
    const words = PRR.up(S.words);
    const BW = 960;
    const Hm = U.clamp(S.head.y1 + 260 - 270, 520, 760);
    const st = PRR.stack(c, words, BW, Hm, fontFn, { gap: 0.2, lead: 0.12, maxSize: 300, minLines: Math.min(2, words.length) });
    const L = U.layer("prr-chalk"), g = L.c;
    const cy = 285 + Math.max(0, (Hm - st.h) * 0.3);
    g.translate(S.W / 2 + 10, cy); g.rotate(-0.075); g.translate(-BW / 2, 0);
    g.textBaseline = "alphabetic";
    st.lines.forEach((ln, li) => {
      g.font = fontFn(ln.size);
      const ox = (BW - ln.w) / 2;
      ln.words.forEach(w => {
        if (!PRR.on(w, lt)) return;
        const k = PRR.k(w, lt, 0.2);
        g.save(); g.beginPath(); g.rect(ox + w.x - 20, ln.y - ln.asc * 1.4, (w.width + 40) * U.outCubic(k), ln.asc * 1.8); g.clip();
        if (w.emph) { g.lineWidth = Math.max(5, ln.size * 0.035); g.lineJoin = "round"; g.strokeStyle = K.acid; g.strokeText(w.w, ox + w.x, ln.y); }
        else { g.fillStyle = K.bone; g.fillText(w.w, ox + w.x, ln.y); }
        g.restore();
      });
      // tiny handle tucked over the first line
      if (li === 0 && PRR.on(ln.words[0], lt)) { g.font = U.font(22, "Inter", 700); g.fillStyle = K.bone; g.letterSpacing = "3px"; g.fillText("@THEWALL — CHALK ON SEAMLESS", ox + 8, ln.y - ln.asc - 18); g.letterSpacing = "0px"; }
    });
    g.setTransform(1, 0, 0, 1, 0, 0);
    PRR.erode(g, S, 11 + S.seed, 2, 1.25, 0.9);
    PRR.erode(g, S, 5, 1, 0.55, 0.6);
    PRR.light(g, S, 0.5);
    PRR.personShadow(g, S, 30, 10, 26, 0.45);
    c.save(); c.globalAlpha = 0.93 * PRR.out(S); c.drawImage(L.cv, 0, 0); c.restore();
    S.person(c);
    PRR.grain(c, S, 0.28);
  },
});
