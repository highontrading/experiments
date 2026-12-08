// Peekaboo Word: the line runs in tidy small type, and the key word rises up from behind the
// speaker's shoulders as a giant butter-and-cherry serif, peeking out around his head.
VFX.style({
  id: "pbp-peekaboo-word", name: "Peekaboo Word", bg: "blush-pink", family: "emphasis", collection: "poster",
  fonts: ["Gloock", "Inter", "Caveat"],
  desc: "The line builds in neat small type below, while the key word slowly rises from behind the speaker's shoulders as a giant cherry serif with a butter shadow, peeking out around his head.",
  use: "Teasers and reveals: the one word you want people to wait for.",
  needs: ["cut"],
  render(c, S) {
    const P = PBP, C = P.C, lt = S.lt, out = P.out(S);
    let em = S.words.find(w => w.emph) || S.words.reduce((a, w) => (P.bare(w.w).length > P.bare(a.w).length ? w : a), S.words[0]);
    const BF = s => U.font(s, "Gloock", 400);
    const big = P.bare(em.w) || em.w;
    const bs = P.cache(`pk|${big}`, () => U.fit(c, big, 1040, 420, BF, 120));
    // rise from behind the shoulders
    const t = lt - em.t0 + 0.1;
    const rise = U.outBack(U.clamp(t / 0.6), 1.3);
    const shoulder = S.head.y1 + 120;
    const yb = shoulder + bs * 0.75 - rise * (bs * 0.75 + Math.max(0, shoulder - 330 - bs * 0.72) * 0 + 140);
    if (t > 0) {
      c.save(); c.globalAlpha = out; c.font = BF(bs); c.textAlign = "center";
      c.beginPath(); c.rect(0, 0, 1080, shoulder + 40); c.clip();
      c.fillStyle = "#ffd45e"; c.fillText(big, 540 + bs * 0.04, yb + bs * 0.05);
      c.fillStyle = C.cherry; c.fillText(big, 540, yb);
      c.restore();
    }
    S.person(c);
    // the full line, small, in front
    const lay = P.cache(`pk-lay|${P.key(S)}`, () => P.layout(c, S.words, { font: (s, w) => w === em ? U.font(s, "Gloock", 400) : U.font(s, "Inter", 800), txt: w => w.i === em.i ? w.w : w.w.toUpperCase(), maxW: 900, maxH: 420, max: 74, min: 30, lh: 1.15, gap: 0.3, top: 1040, valign: "middle", scale: w => w.i === em.i ? 1.3 : 1 }));
    lay.items.forEach(w => {
      const k = U.outCubic(P.k(w, lt, 0.2)); if (k <= 0) return;
      c.save(); c.globalAlpha = out * k; c.font = w.i === em.i ? U.font(w.size, "Gloock", 400) : U.font(w.size, "Inter", 800);
      c.fillStyle = w.i === em.i ? C.cherry : "#2b0d18"; c.shadowColor = "rgba(255,240,240,0.7)"; c.shadowBlur = 12;
      c.fillText(w.txt, w.x, w.y + (1 - k) * 12); c.restore();
    });
    const a = U.outCubic(U.inv(0.4, 0.9, lt)) * out;
    c.globalAlpha = a; c.fillStyle = C.choc; c.font = U.font(42, "Caveat", 700); c.textAlign = "left"; c.fillText("psst, look up ↑", 80, lay.top - 20); c.globalAlpha = 1;
    P.grain(c, S, 0.05);
  },
});
