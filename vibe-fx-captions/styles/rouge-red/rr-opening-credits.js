// Opening Credits: a credit block in the lower left: little words in tiny tracked sans, big words in Didone italic.
VFX.style({
  id: "rr-opening-credits", name: "Opening Credits", bg: "rouge-red", family: "format",
  fonts: ["Inter", "Bodoni Moda"],
  desc: "Styled like a film's opening credits: each word gets its own line in a lower-left block, small words as tiny tracked sans caps and big words as elegant Didone italics, dissolving in as spoken.",
  use: "Introductions, 'starring' moments and personal-story openers with an auteur feel.",
  needs: [],
  render(c, S) {
    const K = RR.C, lt = S.lt, a = RR.out(S);
    const pages = U.pages(S.words, { max: 3, chars: 22 });
    const pg = U.pageAt(pages, lt); if (!pg) return;
    const small = w => w.w.replace(/[^A-Za-z']/g, "").length <= 3 && !w.emph;
    const x = 92;
    const rows = pg.words.map(w => {
      if (small(w)) { return { w, small: true, h: 52, size: 30 }; }
      const fn = s => U.font(s, "Bodoni Moda", 500, "italic");
      const size = U.fit(c, w.w, 560, 112, fn, 56);
      return { w, small: false, h: size * 0.98, size };
    });
    const total = rows.reduce((n, r) => n + r.h, 0);
    let y = 1450 - total;
    // thin vertical rule
    RR.scrim(c, x + 230, 1450 - total / 2, 460, total, 0.42 * RR.out(S));
    const rk = U.inOut(U.inv(pg.t0 - 0.1, pg.t0 + 0.4, lt));
    c.globalAlpha = a; c.fillStyle = K.champ; c.fillRect(x - 28, y + 6, 2, total * rk);
    c.textBaseline = "alphabetic";
    rows.forEach(r => {
      y += r.h;
      if (!RR.on(r.w, lt)) return;
      const e = U.smooth(r.w.t0 - 0.05, r.w.t0 + 0.35, lt);
      c.save(); c.globalAlpha = a * e;
      if (e < 1) c.filter = `blur(${((1 - e) * 5).toFixed(1)}px)`;
      c.shadowColor = "rgba(10,0,2,0.75)"; c.shadowBlur = 22;
      if (r.small) { c.font = U.font(r.size, "Inter", 600); c.fillStyle = K.champ; U.spaced(c, r.w.w.toUpperCase(), x + 4, y - 12, 9); }
      else { c.font = U.font(r.size, "Bodoni Moda", 500, "italic"); c.fillStyle = K.cream; c.fillText(r.w.w, x + (1 - e) * 20, y); }
      c.restore();
    });
  },
});
