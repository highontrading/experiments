// Headline Deck: magazine hierarchy: the key word as a giant Didone italic headline, everything else as a tidy tracked deck.
VFX.style({
  id: "rr-headline-deck", name: "Headline Deck", bg: "rouge-red", family: "layout",
  fonts: ["Bodoni Moda", "Inter"],
  desc: "Editorial hierarchy in a left-aligned block: ordinary words build as small tracked sans caps, and the key word drops in as a giant swashy Didone italic headline that dwarfs the rest.",
  use: "Explainers and opinion reels where one idea must dominate the sentence.",
  needs: [],
  render(c, S) {
    const K = RR.C, lt = S.lt, a = RR.out(S);
    let keyI = S.words.findIndex(w => w.emph);
    if (keyI < 0) { let m = 0; S.words.forEach((w, i) => { if (w.w.length > m) { m = w.w.length; keyI = i; } }); }
    const before = S.words.slice(0, keyI), key = S.words[keyI], after = S.words.slice(keyI + 1);
    const x = 96, maxW = 860;
    c.font = U.font(38, "Inter", 600); c.letterSpacing = "7px";
    const lb = U.lines(c, RR.up(before), maxW), la = U.lines(c, RR.up(after), maxW);
    c.letterSpacing = "0px";
    const kfn = s => U.font(s, "Bodoni Moda", 600, "italic");
    const ks = U.fit(c, key.w, maxW, 260, kfn, 90);
    c.font = kfn(ks); const kcap = RR.cap(c, "Hd");
    const sl = 54;
    const total = lb.length * sl + kcap + ks * 0.32 + la.length * sl + 30;
    let y = Math.min(1460 - total, 1250 - total / 2);
    const drawSmall = (lines) => {
      lines.forEach(ln => {
        y += sl;
        ln.words.forEach(w => {
          if (!RR.on(w, lt)) return;
          const e = U.outCubic(U.inv(w.t0 - 0.04, w.t0 + 0.15, lt));
          c.globalAlpha = a * e; c.font = U.font(38, "Inter", 600); c.fillStyle = K.cream;
          c.shadowColor = "rgba(10,0,2,0.6)"; c.shadowBlur = 12;
          U.spaced(c, w.w, x + w.x * 1 + (1 - e) * 12, y - 10, 7); c.shadowBlur = 0;
        });
      });
    };
    c.textBaseline = "alphabetic";
    RR.scrim(c, x + 380, y + total / 2, 720, total, 0.42 * a * U.smooth(0.1, 0.4, lt));
    drawSmall(lb);
    y += kcap + 14;
    if (RR.on(key, lt)) {
      const k = U.outQuint(U.inv(key.t0 - 0.04, key.t0 + 0.4, lt));
      c.save(); c.beginPath(); c.rect(0, y - kcap - 40, S.W, kcap + ks * 0.36 + 40); c.clip();
      c.globalAlpha = a; c.font = kfn(ks); c.fillStyle = K.champ;
      c.shadowColor = "rgba(10,0,2,0.6)"; c.shadowBlur = 24;
      c.fillText(key.w, x - 6, y + (1 - k) * (kcap + ks * 0.3));
      c.restore();
      // blood-red underline
      c.globalAlpha = a; c.fillStyle = K.blood; c.fillRect(x, y + ks * 0.26, 180 * U.outCubic(U.inv(key.t0 + 0.1, key.t0 + 0.5, lt)), 8);
    }
    y += ks * 0.32 + 16;
    drawSmall(la);
    c.globalAlpha = 1;
  },
});
