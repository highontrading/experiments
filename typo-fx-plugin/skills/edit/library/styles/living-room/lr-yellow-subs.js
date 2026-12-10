// Yellow Subs: old-school yellow film subtitles with a black edge, set as a two-line dialogue with speaker dashes.
VFX.style({
  id: "lr-yellow-subs", name: "Yellow Subs", bg: "living-room", family: "format",
  fonts: ["Newsreader"],
  desc: "Classic arthouse yellow subtitles with a heavy black edge, stacked as two-line dialogue with speaker dashes, the previous line staying on top.",
  use: "Foreign-film moods, conversations, and any clip that should feel like a festival movie.",
  needs: [],
  render(c, S) {
    const out = LR.out(S);
    const pages = LR.pages(S.words, { max: 6, chars: 28 });
    const pg = LR.pageAt(pages, S.lt, 0.02); if (!pg || S.lt < pg.t0 - 0.02) return;
    const prev = pg.i > 0 ? pages[pg.i - 1] : null;
    const F = s => U.font(s, "Newsreader", 600, "italic");
    // fit both lines to the same size
    const txtOf = (q, upto) => "– " + q.words.filter(w => upto == null || S.lt >= w.t0 - 0.03).map(w => w.w).join(" ");
    const full = [prev ? txtOf(prev) : null, txtOf(pg)].filter(Boolean);
    let s = 68; c.font = F(s);
    while (s > 36 && Math.max(...full.map(t => c.measureText(t).width)) > 900) { s -= 2; c.font = F(s); }
    const lh = s * 1.22, yb = 1430;
    c.textBaseline = "alphabetic"; c.lineJoin = "round"; c.globalAlpha = out;
    const lines = prev ? [txtOf(prev), txtOf(pg, true)] : [txtOf(pg, true)];
    // left-aligned block, centred as a whole (dialogue style)
    const blockW = Math.max(...full.map(t => c.measureText(t).width));
    const x0 = 540 - blockW / 2;
    lines.forEach((t, i) => {
      const y = yb - (lines.length - 1 - i) * lh;
      c.strokeStyle = "rgba(0,0,0,0.95)"; c.lineWidth = s * 0.2; c.strokeText(t, x0, y);
      c.fillStyle = i === lines.length - 1 ? "#ffd84a" : "#f2cf55"; c.fillText(t, x0, y);
    });
  },
});
