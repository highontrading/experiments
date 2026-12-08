// Knockout Bar: a solid cream slab with the words cut clean out of it, so the footage shows through the letters.
VFX.style({
  id: "rr-knockout-bar", name: "Knockout Bar", bg: "rouge-red", family: "inverse",
  fonts: ["League Gothic", "Inter"],
  desc: "A full-width cream slab wipes in and each spoken word is cut out of it like a stencil, revealing the red studio and black trousers through the letters.",
  use: "High-end fashion or brand reels where the caption should feel like part of the set design.",
  needs: [],
  render(c, S) {
    const K = RR.C, lt = S.lt;
    const pages = U.pages(S.words, { max: 4, chars: 20 });
    const pg = U.pageAt(pages, lt); if (!pg) return;
    const fontFn = s => U.font(s, "League Gothic", 400);
    const words = RR.up(pg.words);
    const size = U.fit(c, words.map(w => w.w).join(" "), 840, 230, fontFn, 80);
    c.font = fontFn(size);
    const cap = RR.cap(c);
    const lines = U.lines(c, words, 840, size * 0.16);
    const ln = lines[0];
    const bx = 70, bw = 940, bh = cap + 96, cy = 1260, by = cy - bh / 2;
    const wipe = U.inOut(U.inv(0.0, 0.32, lt)) * (1 - U.inCubic(S.outP));
    const L = U.layer("rr-ko");
    const g = L.c;
    g.fillStyle = K.cream; g.fillRect(bx, by, bw * wipe, bh);
    // thin rules above & below, part of the slab
    g.fillRect(bx, by - 22, bw * wipe, 5); g.fillRect(bx + bw * (1 - wipe), by + bh + 17, bw * wipe, 5);
    g.globalCompositeOperation = "destination-out";
    g.font = fontFn(size); g.textBaseline = "alphabetic";
    const x0 = S.W / 2 - ln.width / 2, base = cy + cap / 2;
    ln.words.forEach(w => {
      const k = U.outCubic(U.inv(w.t0 - 0.04, w.t0 + 0.16, lt)); if (k <= 0) return;
      g.save(); g.beginPath(); g.rect(x0 + w.x - 4, base - cap - 8 + (1 - k) * (cap + 16), w.width + 8, (cap + 16) * k); g.clip();
      g.fillText(w.w, x0 + w.x, base); g.restore();
    });
    g.globalCompositeOperation = "source-over";
    c.save(); c.shadowColor = "rgba(20,0,4,0.45)"; c.shadowBlur = 40; c.shadowOffsetY = 16; c.drawImage(L.cv, 0, 0); c.restore();
  },
});
