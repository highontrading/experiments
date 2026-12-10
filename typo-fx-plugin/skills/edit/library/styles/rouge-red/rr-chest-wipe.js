// Chest Wipe: a black band wipes across the chest BEHIND the speaker; the type flips to blood red where it crosses his body.
VFX.style({
  id: "rr-chest-wipe", name: "Chest Wipe", bg: "rouge-red", family: "person",
  fonts: ["Barlow Condensed"],
  desc: "A black band wipes across chest height behind the speaker so his body occludes it; the slanted caps run on through, cream on the band and blood red where they cross his shirt.",
  use: "Fashion, fitness and personal-brand reels that want depth without hiding the speaker.",
  needs: ["cut"],
  render(c, S) {
    const K = RR.C, lt = S.lt, a = RR.out(S);
    const pages = U.pages(S.words, { max: 4, chars: 20 });
    const pg = U.pageAt(pages, lt); if (!pg) return;
    const fontFn = s => U.font(s, "Barlow Condensed", 800, "italic");
    const words = RR.up(pg.words);
    const size = U.fit(c, words.map(w => w.w).join("   "), 900, 190, fontFn, 70);
    c.font = fontFn(size);
    const cap = RR.cap(c);
    const ln = U.lines(c, words, 2000, size * 0.34)[0];
    const cy = U.clamp(S.body.y0 + S.body.h * 0.27, 600, 1200);
    const bh = cap + 70;
    const wipe = U.inOut(U.inv(0.0, 0.4, lt));
    const ex = U.inCubic(S.outP);
    // band behind
    c.save(); c.globalAlpha = 1; c.fillStyle = K.ink;
    c.beginPath(); c.moveTo(-40 + ex * 1200, cy - bh / 2); c.lineTo(-40 + 1160 * wipe, cy - bh / 2); c.lineTo(-40 + 1160 * wipe - 40, cy + bh / 2); c.lineTo(-80 + ex * 1200, cy + bh / 2); c.closePath(); c.fill();
    c.fillStyle = K.blood; c.fillRect(-40 + ex * 1200, cy + bh / 2 + 10, Math.max(0, 1160 * wipe - ex * 1200), 8);
    c.restore();
    const x0 = S.W / 2 - ln.width / 2, base = cy + cap / 2;
    const drawText = (g, col) => {
      g.font = fontFn(size); g.textBaseline = "alphabetic"; g.fillStyle = col;
      ln.words.forEach(w => {
        if (!RR.on(w, lt)) return;
        const k = U.outQuint(U.inv(w.t0 - 0.04, w.t0 + 0.2, lt));
        g.globalAlpha = a * U.clamp(k * 2);
        g.fillText(w.w, x0 + w.x + (1 - k) * 36, base);
      });
      g.globalAlpha = 1;
    };
    drawText(c, K.cream);
    S.person(c);
    // the same text, clipped to the body, in blood red
    const L = U.layer("rr-chest"); drawText(L.c, K.blood);
    L.c.globalCompositeOperation = "destination-in"; if (S.matte) L.c.drawImage(S.matte, 0, 0);
    c.drawImage(L.cv, 0, 0);
  },
});
