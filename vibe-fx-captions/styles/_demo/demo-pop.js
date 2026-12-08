// Demo style used to test the engine: word-by-word pop, active word in a box, text behind person.
VFX.style({
  id: "demo-pop", name: "Demo Pop", bg: "rouge-red", family: "emphasis",
  desc: "Test.", use: "Test.", needs: ["cut"],
  render(c, S) {
    const pages = U.pages(S.words, { max: 3, chars: 16 });
    const pg = U.pageAt(pages, S.lt); if (!pg) return;
    const size = 120; c.font = U.font(size, "Anton", 400);
    const lines = U.lines(c, pg.words.map(w => ({ ...w, w: w.w.toUpperCase() })), 900);
    const y0 = S.head.y0 + 40;
    const act = U.activeIdx(S.words, S.lt);
    lines.forEach((ln, li) => {
      const x0 = S.W / 2 - ln.width / 2, y = y0 + li * size * 1.0;
      ln.words.forEach(w => {
        const k = U.spring(S.lt - w.t0 + 0.05, 18, 0.5); if (k <= 0) return;
        c.save(); c.translate(x0 + w.x + w.width / 2, y); c.scale(k, k);
        if (w.i === act) { c.fillStyle = "#f8ece0"; U.rr(c, -w.width / 2 - 12, -size * 0.86, w.width + 24, size * 1.0, 10); c.fill(); c.fillStyle = "#7a0f1c"; }
        else c.fillStyle = "#f8ece0";
        c.textAlign = "center"; c.fillText(w.w, 0, 0); c.restore();
      });
    });
    S.person(c);
  },
});
