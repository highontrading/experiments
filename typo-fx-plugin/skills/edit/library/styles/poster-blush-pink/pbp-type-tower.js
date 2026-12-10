// Type Tower: a jammed, fully justified tower of condensed type where every line is stretched to
// the same width, alternating chocolate and cherry, slamming in line by line like a gig poster.
VFX.style({
  id: "pbp-type-tower", name: "Type Tower", bg: "blush-pink", family: "layout", collection: "poster",
  fonts: ["Anton", "Inter"],
  desc: "The line stacks into a tight, fully justified tower of condensed capitals, every row stretched edge to edge in chocolate and cherry, words slamming into place as they are spoken.",
  use: "Manifestos, lists and punchy statements with gig-poster energy.",
  needs: [],
  render(c, S) {
    const P = PBP, C = P.C, lt = S.lt, out = P.out(S);
    const F = s => U.font(s, "Anton", 400), W = 940, X0 = 70;
    const lay = P.cache(`tt-lay|${P.key(S)}`, () => {
      let best = null;
      for (let mw = 260; mw <= 900; mw += 40) {
        const base = P.layout(c, S.words, { font: F, upper: true, strip: true, maxW: mw, maxH: 4000, max: 120, min: 120, lh: 1, gap: 0.22 });
        let y = 0; const rows = base.lines.map(ln => { const s = Math.min(3.2, W / ln.width); const h = base.size * s * 0.86; const r = { s, h, y: y + h, words: ln.words, x0: ln.x0, w: ln.width * s }; y += h + 10; return r; });
        const total = y - 10, fit = Math.min(1, 880 / total);
        const score = Math.min(...rows.map(r => r.w)) / W * Math.min(1, total * fit / 880) * (rows.length > 1 ? 1 : 0.5);
        if (!best || score > best.score) best = { rows, total: total * fit, fit, size: base.size, score };
      }
      return best;
    });
    const top = 600 + (880 - lay.total) / 2;
    c.save(); c.translate(X0 + (W - W * lay.fit) / 2, top); c.scale(lay.fit, lay.fit);
    lay.rows.forEach((r, li) => {
      r.words.forEach((w, j) => {
        const k = P.k(w, lt, 0.16); if (k <= 0) return;
        const e = U.outBack(k, 2.5);
        c.save(); c.globalAlpha = out * U.clamp(k * 3);
        c.translate((w.x - r.x0) * r.s + (W - r.w) / 2, r.y); c.scale(r.s, r.s * (0.6 + 0.4 * e));
        c.font = F(lay.size); c.fillStyle = (li % 2) ? C.cherry : C.choc;
        if (w.emph) c.fillStyle = "#ff5fa8";
        c.fillText(w.txt, 0, 0); c.restore();
      });
    });
    c.restore();
    const a = U.outCubic(U.inv(0.2, 0.6, lt)) * out;
    c.globalAlpha = a;
    P.meta(c, "LIVE — ONE NIGHT ONLY", X0, top - 22, 20, C.choc, "left", 5);
    P.meta(c, "DOORS 8PM", X0 + W, top - 22, 20, C.choc, "right", 5);
    c.globalAlpha = 1;
    P.grain(c, S, 0.06);
  },
});
