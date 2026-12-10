// Rack Focus: the camera pulls focus off the speaker and onto the words, which sharpen out of a heavy blur.
VFX.style({
  id: "rr-rack-focus", name: "Rack Focus", bg: "rouge-red", family: "reveal",
  fonts: ["Playfair Display", "Inter"],
  desc: "Like a focus pull: the footage softens into shallow depth of field while each italic serif word sharpens out of a heavy blur, tightening its tracking as it lands.",
  use: "Reflective, emotional or storytelling lines that should feel filmed, not typed.",
  needs: [],
  render(c, S) {
    const K = RR.C, lt = S.lt, a = RR.out(S);
    // background goes soft
    const fb = U.smooth(0.0, 0.6, lt) * (1 - U.smooth(S.dur - 0.3, S.dur, lt));
    if (fb > 0.02) {
      // blur at half resolution (cheaper), then scale back up
      const L = U.layer("rr-rack", 540, 960);
      L.c.filter = `blur(${(fb * 4.5).toFixed(1)}px) brightness(${(1 - fb * 0.22).toFixed(3)})`;
      L.c.drawImage(S.footage, -12, -12, 564, 984);
      c.save(); c.imageSmoothingQuality = "high"; c.drawImage(L.cv, 0, 0, S.W, S.H); c.restore();
    }
    const pages = U.pages(S.words, { max: 5, chars: 24 });
    const pg = U.pageAt(pages, lt); if (!pg) return;
    const fontFn = s => U.font(s, "Playfair Display", 500, "italic");
    const fit = RR.fitLines(c, pg.words, 860, 2, 128, fontFn, 60);
    c.font = fontFn(fit.size);
    const cap = RR.cap(c), lh = fit.size * 1.08;
    const yTop = 1280 - (fit.lines.length - 1) * lh / 2 + cap / 2;
    c.textBaseline = "alphabetic";
    RR.scrimLines(c, S, fit.lines, S.W / 2, yTop, lh, cap, 0.4, S.words[0].t0);
    fit.lines.forEach((ln, li) => {
      const x0 = S.W / 2 - ln.width / 2, y = yTop + li * lh;
      ln.words.forEach(w => {
        if (!RR.on(w, lt, 0.1)) return;
        const k = U.outCubic(U.inv(w.t0 - 0.1, w.t0 + 0.32, lt));
        const bl = (1 - k) * 22;
        c.save(); c.globalAlpha = a * U.clamp(k * 1.6);
        if (bl > 0.4) c.filter = `blur(${bl.toFixed(1)}px)`;
        c.translate(x0 + w.x + w.width / 2, y); const sc = 1 + (1 - k) * 0.18; c.scale(sc, sc);
        c.fillStyle = w.emph ? K.champ : K.cream;
        c.shadowColor = "rgba(10,0,2,0.55)"; c.shadowBlur = 20;
        c.fillText(w.w, -w.width / 2, 0);
        c.restore();
      });
    });
  },
});
