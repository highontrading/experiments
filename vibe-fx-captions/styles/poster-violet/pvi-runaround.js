// Runaround: tall condensed capitals fill the wall behind him in a magazine runaround: every row is
// split around his silhouette, hugging his head, shoulders and legs; the poster fills as he talks.
VFX.style({
  id: "pvi-runaround", name: "Runaround", bg: "violet", collection: "poster", family: "person",
  fonts: ["League Gothic", "Instrument Serif"],
  desc: "Tall condensed capitals fill the wall behind him like a magazine runaround: each row splits around his silhouette and hugs his head, shoulders and legs, filling the poster word by word.",
  use: "Long, wordy lines and manifestos that should wallpaper the frame around you.",
  needs: ["cut"], assets: PVI.A("grain.png"),
  render(c, S) {
    const C = PVI.C, out = PVI.out(S), hd = S.head;
    const F = (s, w) => (w.emph ? U.font(s * 0.9, "Instrument Serif", 400, "italic") : U.font(s, "League Gothic", 400));
    const T = w => (w.emph ? w.w : w.w.toUpperCase());
    const halfAt = (y) => {           // half-width of the silhouette gap at row y
      if (y < hd.y0 - 30) return 0;
      if (y < hd.y1 + 10) return hd.w * 0.85;
      if (y < hd.y1 + hd.h * 2.6) return hd.w * 2.05;
      return hd.w * 1.55;
    };
    // one word per side of every row, each scaled to fill its side; rows hug the silhouette
    const top = 312, bot = 1470, L = 60, R = 1020;
    const w100 = S.words.map(w => { c.font = F(100, w); return c.measureText(T(w)).width; });
    const build = (cap) => {
      const rows = []; let y = top, i = 0;
      while (i < S.words.length) {
        const est = cap * 0.84, h = Math.max(halfAt(y + 4), halfAt(y + est), halfAt(y + est * 0.5));
        const sides = h <= 0 ? [{ x0: L, x1: R, al: "c" }] : [{ x0: L, x1: hd.cx - h, al: "r" }, { x0: hd.cx + h, x1: R, al: "l" }];
        const cells = []; let rowS = 0;
        for (const sd of sides) { if (i >= S.words.length) break; const sz = Math.min(cap, 100 * (sd.x1 - sd.x0) / w100[i]); cells.push({ ...sd, w: S.words[i], size: sz, ww: w100[i] * sz / 100 }); rowS = Math.max(rowS, sz); i++; }
        const base = y + rowS * 0.84; cells.forEach(cl => (cl.base = base));
        rows.push(cells); y += rowS * 0.92 + 6;
      }
      return { rows, bottom: y };
    };
    let cap = 240, lay = build(cap);
    while (lay.bottom > bot && cap > 60) { cap -= 10; lay = build(cap); }
    c.save(); c.fillStyle = "rgba(12,5,40,0.25)"; c.fillRect(0, 0, 1080, 1920); c.restore();
    c.save(); c.textBaseline = "alphabetic";
    lay.rows.forEach(cells => cells.forEach(cl => {
      const w = cl.w, k = PVI.k(w, S.lt, 0.22, 0.04); if (k <= 0) return;
      const x = cl.al === "r" ? cl.x1 - cl.ww : cl.al === "l" ? cl.x0 : (cl.x0 + cl.x1) / 2 - cl.ww / 2;
      c.font = F(cl.size, w); c.globalAlpha = out * U.clamp(k * 1.6);
      const dx = (1 - U.outCubic(k)) * (cl.al === "r" ? 70 : cl.al === "l" ? -70 : 0);
      c.fillStyle = w.emph ? C.acid : (w.i % 3 === 1 ? C.lav : C.cream);
      c.fillText(T(w), x + dx, cl.base);
    }));
    c.restore();
    S.person(c);
    PVI.grain(c, S, 0.12);
  },
});
