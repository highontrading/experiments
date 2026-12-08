// Behind the Head: the spoken word is set enormous in heavy italic on the wall behind him, tucked behind his head.
VFX.style({
  id: "lr-behind-word", name: "Behind the Head", bg: "living-room", family: "person",
  fonts: ["Playfair Display", "Instrument Serif"],
  desc: "Each spoken word is set wall-sized in heavy ink italic on the gallery wall and tucked behind his head, with the full line running small underneath.",
  use: "Hooks and punchlines where one word should hit like a magazine cover.",
  needs: ["cut"],
  render(c, S) {
    const out = LR.out(S);
    const act = U.activeIdx(S.words, S.lt);
    const H = S.head;
    // big word: the active word (crossfades)
    const drawBig = (w, a, sc) => {
      const label = LR.bare(w.w);
      let s = 340; c.font = U.font(s, "Playfair Display", 900, "italic");
      while (s > 90 && c.measureText(label).width > 960) { s -= 6; c.font = U.font(s, "Playfair Display", 900, "italic"); }
      const base = H.y0 + H.h * 0.3;
      c.save(); c.globalAlpha = a * out; c.textAlign = "center"; c.translate(540, base); c.scale(sc, sc);
      LR.shadow(c, 40, 0.35, 10, "40,20,5");
      c.fillStyle = w.emph ? "#7a2a12" : "#20150d"; c.fillText(label, 0, 0);
      c.restore();
    };
    if (act >= 0) {
      const w = S.words[act], k = U.inv(w.t0 - 0.04, w.t0 + 0.16, S.lt);
      if (act > 0 && k < 1) drawBig(S.words[act - 1], 1 - k, 1 + k * 0.05);
      drawBig(w, U.outCubic(k), 0.92 + 0.08 * U.outBack(k));
    }
    S.person(c);
    // the line, small, underneath
    const pages = LR.pages(S.words, { max: 7, chars: 32 });
    const pg = LR.pageAt(pages, S.lt); if (!pg) return;
    const F = (s, w) => U.font(s, "Instrument Serif", 400, w && w.emph ? "italic" : "normal");
    const L = LR.layout(c, pg.words, 900, 70, F, 2, 40);
    const lh = L.size * 1.08, y0 = 1420 - (L.lines.length - 1) * lh;
    c.save(); c.globalAlpha = out * U.smooth(0, 0.3, S.lt); LR.glow(c, 540, y0 - 20, 520, "14,9,5", 0.45, "source-over"); c.restore();
    L.lines.forEach((ln, li) => ln.words.forEach(w => {
      const k = U.inv(w.t0 - 0.05, w.t0 + 0.18, S.lt); if (k <= 0) return;
      c.save(); c.globalAlpha = out * k * (w.i === act ? 1 : 0.8); c.font = F(L.size, w); LR.shadow(c, 14, 0.6, 2);
      c.fillStyle = w.i === act ? "#ffd69c" : LR.C.cream; c.fillText(w.w, 540 - ln.width / 2 + w.x, y0 + li * lh); c.restore();
    }));
  },
});
