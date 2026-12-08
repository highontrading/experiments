// Woven Lines: huge condensed lines span the whole frame and weave through the sitter, alternating behind and in
// front of him like threads, so the type and the person lock together.
VFX.style({
  id: "pcs-woven-lines", name: "Woven Lines", bg: "chair-studio", family: "person", collection: "poster",
  fonts: ["Bebas Neue", "Inter"],
  desc: "Huge condensed lines run edge to edge and weave through the sitter, passing behind his head and in front of his body, never over his face.",
  use: "Statements that should feel tied to you; personal brand and identity lines.",
  needs: ["cut"], assets: [PCS.TEX("grain.png")],
  render(c, S) {
    const C = PCS.C, ex = PCS.exit(S), hd = S.head;
    const fontAt = (w, s) => U.font(s, "Bebas Neue", 400);
    const words = S.words.map(w => ({ ...w, w: w.w.toUpperCase() }));
    const B = PCS.memo("weave|" + S.text, () => PCS.fitBlock(c, words, 960, 1130, fontAt, { gapK: 0.2, lhK: 0.9, max: 260, maxLines: 6 }));
    const top = 330 + (1130 - B.height) / 2;
    const lines = B.lines.map((ln, li) => {
      const y = top + li * B.lh + B.size * 0.82;
      const crossesHead = y > hd.y0 - 10 && y - B.size * 0.78 < hd.y1 + 10;
      return { ln, y, front: !crossesHead && y - B.size * 0.78 > hd.y1 - 10 };
    });
    const draw = (L, alpha) => {
      const x0 = (S.W - L.ln.width) / 2;
      L.ln.words.forEach(w => {
        const e = U.outCubic(PCS.inn(w, S, 0.35)); if (e <= 0) return;
        c.save(); c.globalAlpha = ex * U.clamp(e * 1.3) * alpha; c.font = fontAt(w, B.size);
        c.fillStyle = w.emph ? C.tomato : (L.front ? C.ink : C.slateDp);
        if (L.front) { c.shadowColor = "rgba(20,30,40,0.35)"; c.shadowBlur = 16; c.shadowOffsetY = 8; }
        c.fillText(w.w, x0 + w.x + (1 - e) * (L.front ? 30 : -30), L.y); c.restore();
      });
    };
    lines.filter(L => !L.front).forEach(L => draw(L, 1));
    S.person(c);
    lines.filter(L => L.front).forEach(L => draw(L, 1));
    PCS.grain(c, S, 0.1);
  },
});
