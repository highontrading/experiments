// Karaoke Fill: words land dim on a smoked panel, then a champagne fill sweeps through each one over its spoken duration.
VFX.style({
  id: "rr-karaoke-fill", name: "Karaoke Fill", bg: "rouge-red", family: "emphasis",
  fonts: ["Archivo"],
  desc: "Heavy semi-condensed caps land muted on a smoked glass panel and fill left to right with champagne gold exactly as each word is spoken.",
  use: "Music, lyric, or rhythm-driven reels where the timing of the voice is the hook.",
  needs: [],
  render(c, S) {
    const K = RR.C, lt = S.lt;
    const pages = U.pages(S.words, { max: 6, chars: 24 });
    const pg = U.pageAt(pages, lt); if (!pg) return;
    c.fontStretch = "semi-condensed";
    const fontFn = s => U.font(s, "Archivo", 850);
    const fit = RR.fitLines(c, RR.up(pg.words), 820, 2, 112, fontFn, 60, 0.26);
    c.font = fontFn(fit.size);
    const cap = RR.cap(c), lh = fit.size * 1.06;
    const nL = fit.lines.length, cy = 1250;
    const yTop = cy - (nL - 1) * lh / 2 + cap / 2;
    const a = RR.out(S);
    // smoked panel
    const pw = Math.max(...fit.lines.map(l => l.width)) + 120, ph = (nL - 1) * lh + cap + 110;
    const pk = U.outCubic(U.inv(pg.t0 - 0.12, pg.t0 + 0.18, lt));
    c.save(); c.globalAlpha = a * pk;
    c.filter = "blur(18px)"; c.fillStyle = "rgba(14,3,6,0.62)";
    c.fillRect(S.W / 2 - pw / 2, cy - ph / 2, pw, ph); c.filter = "none";
    c.fillStyle = "rgba(14,3,6,0.35)"; c.fillRect(S.W / 2 - pw / 2 + 10, cy - ph / 2 + 10, pw - 20, ph - 20);
    c.restore();
    c.textBaseline = "alphabetic";
    fit.lines.forEach((ln, li) => {
      const x0 = S.W / 2 - ln.width / 2, y = yTop + li * lh;
      ln.words.forEach(w => {
        if (!RR.on(w, lt)) return;
        const e = U.outCubic(U.inv(w.t0 - 0.04, w.t0 + 0.08, lt));
        const x = x0 + w.x;
        c.globalAlpha = a * e;
        c.fillStyle = "rgba(248,236,224,0.30)"; c.fillText(w.w, x, y);
        // fill sweep across the spoken duration
        const f = U.inv(w.t0, Math.max(w.t0 + 0.12, w.t1), lt);
        if (f > 0) {
          c.save(); c.beginPath(); c.rect(x - 2, y - cap - 20, (w.width + 4) * f, cap + 40); c.clip();
          c.fillStyle = RR.gold(c, y - cap, y); c.fillText(w.w, x, y);
          c.restore();
          // leading edge glint
          if (f < 1) { c.fillStyle = "rgba(255,240,210,0.9)"; c.fillRect(x + w.width * f - 2, y - cap - 6, 4, cap + 12); }
        }
      });
    });
    c.globalAlpha = 1;
  },
});
