// Pull Quote: an editorial pull-quote. A giant tomato quotation mark drops onto the wall and the line sets in
// large light italic serif beside the sitter, with a hairline and a small-caps attribution.
VFX.style({
  id: "pcs-pull-quote", name: "Pull Quote", bg: "chair-studio", family: "layout", collection: "poster",
  fonts: ["Playfair Display", "Fraunces", "Inter"],
  desc: "A giant tomato quotation mark lands on the wall and the line sets itself as a large light-italic pull-quote beside the sitter, closed by a hairline and attribution.",
  use: "Quotes, opinions, testimonials and memorable one-liners.",
  needs: ["cut"], assets: [PCS.TEX("grain.png")],
  render(c, S) {
    const C = PCS.C, ex = PCS.exit(S), hd = S.head;
    // giant quote mark behind the text
    const qa = U.outBack(U.inv(0.0, 0.4, S.lt), 1.6);
    c.save(); c.globalAlpha = ex * U.clamp(qa); c.fillStyle = C.tomato; c.font = U.font(620, "Playfair Display", 900);
    c.translate(40, 760); c.scale(qa, qa); c.fillText("“", 0, 0); c.restore();
    const fontAt = (w, s) => U.font(s, "Fraunces", w.emph ? 600 : 300, "italic");
    const zones = PCS.zonesAround(S, { top: 500, bandEnd: hd.y1 - 20, colEnd: 980, x0: 86, x1: 1000, gap: 30, bandAlign: "left" });
    zones[0].w = Math.min(zones[0].w, Math.max(300, hd.x0 - 120));
    const B = PCS.memo("pq|" + S.text + "|" + PCS.zkey(zones), () => PCS.zoneFlow(c, S.words, zones, fontAt, { lhK: 1.04, gapK: 0.24, max: 104, capK: 0.78, sp: -1 }));
    B.lines.forEach(ln => ln.words.forEach(w => {
      const a = U.outCubic(PCS.inn(w, S, 0.35)); if (a <= 0) return;
      c.save(); c.globalAlpha = ex * a; c.font = fontAt(w, ln.size); c.letterSpacing = "-1px"; c.fillStyle = w.emph ? C.tomato : C.ink;
      c.fillText(w.w, w.x + (1 - a) * 14, ln.y); c.restore();
    }));
    S.person(c);
    const last = S.words[S.words.length - 1], la = U.smooth(last.t0, last.t0 + 0.5, S.lt) * ex;
    const ly = B.lines.length ? B.lines[B.lines.length - 1].y + 56 : 1100;
    c.save(); c.globalAlpha = la; c.fillStyle = C.ink; c.fillRect(88, ly, 120 * la, 2); c.restore();
    PCS.meta(c, "STUDIO NOTES, VOL. " + (3 + S.index), 88, ly + 34, { size: 15, a: 0.75 * la, sp: 3, wt: 600 });
    PCS.grain(c, S, 0.1);
  },
});
