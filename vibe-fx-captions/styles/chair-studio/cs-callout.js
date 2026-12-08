// Callout leaders: annotation lines snake from the sitter's sunglasses, tee, hands and sandals to labelled notes.
VFX.style({
  id: "cs-callout", name: "Callout Leaders", bg: "chair-studio", family: "person",
  fonts: ["Inter", "IBM Plex Mono"],
  desc: "Technical-drawing callouts: a hairline leader with an elbow draws from a point on the sitter (eyewear, tee, hands, sandal) to the phrase being spoken, with a figure number.",
  use: "Outfit breakdowns, product features and pointing out details on the subject.",
  needs: ["cut"],
  render(c, S) {
    const pages = CS.pages(S, 3, 15), pg = U.pageAt(pages, S.lt); if (!pg) return;
    const ex = CS.exit(S), edge = CS.edge(S), head = CS.head(S), body = CS.body(S);
    const targets = [
      { n: "EYEWEAR", p: [head.x0 + head.w * 0.18, head.y0 + head.h * 0.48] },
      { n: "COTTON TEE", p: [head.cx - head.w * 0.1, head.y1 + head.h * 0.85] },
      { n: "HANDS", p: [S.map(330, 1060)[0], S.map(330, 1060)[1]] },
      { n: "SANDAL", p: [S.map(200, 1150)[0], S.map(200, 1150)[1]] },
      { n: "WALNUT CHAIR", p: [S.map(700, 1235)[0], S.map(700, 1235)[1]] },
    ];
    const tg = targets[(pg.i + S.index) % targets.length];
    const [px, py] = tg.p;
    // label box position: upper left, above the target
    const lx = 80, ly = Math.max(420, Math.min(py - 260, 760));
    const size = 60, font = w => U.font(size, "Inter", w.emph ? 700 : 500);
    const maxW = Math.min(860, edge(ly - 60, ly + 140) - 50 - lx);
    c.font = font({}); const lines = U.lines(c, pg.words, maxW, size * 0.26, font);
    const k = U.inv(pg.t0 - 0.12, pg.t0 + 0.45, S.lt);
    const d = U.inOut(k);
    // leader: from label bottom-left area to elbow to target
    const sx = lx, sy = ly + lines.length * size * 1.1 + 10;
    const ex1 = Math.min(px - 60, lx + 220), ey1 = sy;
    const pts = [[sx, sy], [ex1, ey1], [px, py]];
    const seg = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
    const total = seg(pts[0], pts[1]) + seg(pts[1], pts[2]);
    c.save(); c.globalAlpha = ex; c.strokeStyle = CS.ink; c.lineWidth = 2;
    c.setLineDash([total * d, total + 10]);
    c.beginPath(); c.moveTo(...pts[0]); c.lineTo(...pts[1]); c.lineTo(...pts[2]); c.stroke(); c.setLineDash([]);
    // target marker
    const m = U.smooth(0.85, 1, k);
    c.fillStyle = CS.orange; c.beginPath(); c.arc(px, py, 7 * m, 0, Math.PI * 2); c.fill();
    c.strokeStyle = CS.orange; c.lineWidth = 1.5; c.globalAlpha = ex * m * (1 - U.inv(0, 0.8, (S.lt - pg.t0) % 0.8) * 0.8);
    c.beginPath(); c.arc(px, py, 7 + 16 * U.inv(0, 0.8, (S.lt - pg.t0) % 0.8), 0, Math.PI * 2); c.stroke();
    c.restore();
    // fig label + words
    CS.meta(c, "FIG. " + (pg.i + 1) + "  —  " + tg.n, lx, ly - 64, { size: 16, a: 0.75 * ex * U.clamp(k * 3), sp: 2.5 });
    c.textBaseline = "alphabetic";
    lines.forEach((ln, li) => ln.words.forEach(w => {
      const e = U.outCubic(U.inv(w.t0 - 0.08, w.t0 + 0.25, S.lt)); if (e <= 0) return;
      c.globalAlpha = ex * e; c.font = font(w); c.fillStyle = w.emph ? CS.walnut : CS.ink;
      c.fillText(w.w, lx + w.x, ly + li * size * 1.1 + (1 - e) * 12);
    }));
    c.globalAlpha = 1;
  },
});
