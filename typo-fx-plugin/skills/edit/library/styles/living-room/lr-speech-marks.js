// Speech Marks: huge amber quotation marks swing in; the closing mark rides along behind the last spoken word.
VFX.style({
  id: "lr-speech-marks", name: "Speech Marks", bg: "living-room", family: "kinetic",
  fonts: ["Playfair Display", "Young Serif"],
  desc: "Oversized amber quotation marks swing in on a spring, and the closing mark chases the last spoken word until the quote is complete.",
  use: "Quoting someone, repeating advice you were given, or any line that deserves to be framed as a quote.",
  needs: [],
  render(c, S) {
    const pages = LR.pages(S.words, { max: 6, chars: 24 });
    const pg = LR.pageAt(pages, S.lt); if (!pg) return;
    const out = LR.out(S);
    const F = (s, w) => U.font(s, "Young Serif", 400);
    const L = LR.layout(c, pg.words, 760, 96, F, 2, 52);
    const lh = L.size * 1.2, cy = 1280, y0 = cy - (L.lines.length - 1) * lh / 2 + L.size * 0.34;
    c.globalAlpha = out * U.smooth(0, 0.4, S.lt);
    LR.glow(c, 540, cy, 620, "14,9,5", 0.5, "source-over");
    c.globalAlpha = 1;
    const pos = [];
    L.lines.forEach((ln, li) => ln.words.forEach(w => pos.push({ w, x: 540 - ln.width / 2 + w.x, y: y0 + li * lh })));
    const Q = U.font(L.size * 4.2, "Playfair Display", 900, "italic");
    const first = pos[0];
    const ko = U.spring(S.lt - pg.t0 + 0.08, 12, 0.42);
    c.save(); c.font = Q; c.fillStyle = LR.C.amber; LR.shadow(c, 30, 0.45, 4);
    c.globalAlpha = U.clamp(ko * 2) * out;
    const lx = 540 - Math.max(...L.lines.map(l => l.width)) / 2;
    c.translate(lx - L.size * 0.1, first.y - L.size * 0.78); c.translate(0, (1 - ko) * -40); c.scale(ko, ko);
    c.textAlign = "right"; c.fillText("\u201C", 0, L.size * 4.2 * 0.74); c.restore();
    // the closing mark is a wiper: it slides to the end of the newest word and reveals it as it goes
    let last = null;
    pos.forEach(p => { if (S.lt >= p.w.t0 - 0.06) last = p; });
    let wipe = null;
    if (last) {
      const k = U.outCubic(U.inv(last.w.t0 - 0.06, last.w.t0 + 0.16, S.lt));
      const prev = pos[pos.indexOf(last) - 1];
      const sx = prev && prev.y === last.y ? prev.x + prev.w.width : last.x - L.size * 0.2;
      const ex = U.lerp(sx, last.x + last.w.width, k), ey = last.y;
      wipe = { p: last, x: ex };
      const done = pos[pos.length - 1] === last ? U.clamp(U.spring(S.lt - last.w.t1 + 0.05, 14, 0.4), 0, 1.25) : 0;
      c.save(); c.font = Q; c.fillStyle = LR.C.amber; LR.shadow(c, 30, 0.45, 4);
      c.globalAlpha = U.clamp(ko * 2) * out;
      c.translate(ex + L.size * 0.08, ey - L.size * 0.78); const sc = 0.5 + 0.5 * done; c.scale(sc, sc);
      c.textAlign = "left"; c.fillText("\u201D", 0, L.size * 4.2 * 0.74); c.restore();
    }
    pos.forEach(p => {
      if (S.lt < p.w.t0 - 0.06) return;
      c.save();
      if (wipe && wipe.p === p) { c.beginPath(); c.rect(p.x - 10, p.y - L.size * 1.2, wipe.x - p.x + 10, L.size * 1.6); c.clip(); }
      c.font = F(L.size, p.w); c.globalAlpha = out; LR.shadow(c, 16, 0.6, 2);
      c.fillStyle = p.w.emph ? "#ffd08a" : LR.C.cream;
      c.fillText(p.w.w, p.x, p.y); c.restore();
    });
  },
});
