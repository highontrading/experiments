// Split Spread: the frame becomes an open magazine spread. A warm paper page slides over the left side with a
// drop cap and the line set as large editorial text; the photo bleeds on the right with a soft gutter shadow.
VFX.style({
  id: "pcs-split-spread", name: "Split Spread", bg: "chair-studio", family: "layout", collection: "poster",
  fonts: ["Instrument Serif", "Inter"],
  desc: "A warm paper page slides over the left of the frame like an open magazine spread, with a big drop cap, the line in large editorial serif, folio and a soft gutter shadow.",
  use: "Storytelling, essays, interviews and long-form tips.",
  needs: [], assets: [PCS.TEX("paper.jpg"), PCS.TEX("grain.png")],
  render(c, S) {
    const C = PCS.C, ex = PCS.exit(S);
    const pw = 470, slide = U.outCubic(U.inv(0, 0.45, S.lt));
    const x1 = pw * slide;
    // page
    c.save(); c.globalAlpha = ex;
    const pat = PCS.pattern(c, S, "paper.jpg");
    c.fillStyle = pat || C.white; c.save(); c.translate(x1 - pw, 0); c.fillRect(0, 0, pw, S.H); c.restore();
    // gutter shadow over the photo + page curl shade
    const g = c.createLinearGradient(x1, 0, x1 + 90, 0); g.addColorStop(0, "rgba(20,26,32,0.38)"); g.addColorStop(1, "rgba(20,26,32,0)");
    c.fillStyle = g; c.fillRect(x1, 0, 90, S.H);
    const g2 = c.createLinearGradient(x1 - 60, 0, x1, 0); g2.addColorStop(0, "rgba(0,0,0,0)"); g2.addColorStop(1, "rgba(60,45,30,0.16)");
    c.fillStyle = g2; c.fillRect(x1 - 60, 0, 60, S.H);
    c.translate(x1 - pw, 0);
    // header
    PCS.meta(c, "THE CHAIR ISSUE", 62, 336, { size: 14, a: 0.7, sp: 3.5 });
    c.fillStyle = C.ink; c.fillRect(62, 352, pw - 124, 1.5);
    // drop cap + text
    const first = S.words[0], cap = PCS.clean(first.w)[0].toUpperCase();
    const rest = [{ ...first, w: PCS.clean(first.w).slice(1) }].concat(S.words.slice(1));
    const fontAt = (w, s) => U.font(s, "Instrument Serif", 400, w.emph ? "italic" : "normal");
    const dcS = 230;
    const zones = [{ x: 62 + dcS * 0.62, y: 400, w: pw - 124 - dcS * 0.62, h: dcS * 0.8, align: "left" }, { x: 62, y: 400 + dcS * 0.8, w: pw - 124, h: 1380 - 400 - dcS * 0.8, align: "left" }];
    const B = PCS.memo("spread|" + S.text, () => PCS.zoneFlow(c, rest, zones, fontAt, { lhK: 1.0, gapK: 0.24, max: 92, capK: 0.78 }));
    const da = U.outCubic(PCS.inn(first, S, 0.4));
    c.globalAlpha = ex * da; c.fillStyle = C.tomato; c.font = U.font(dcS, "Instrument Serif", 400); c.fillText(cap, 58, 400 + dcS * 0.72);
    B.lines.forEach(ln => ln.words.forEach(w => {
      const a = U.outCubic(PCS.inn(w, S, 0.3)); if (a <= 0 || !w.w) return;
      c.globalAlpha = ex * a; c.font = fontAt(w, ln.size); c.fillStyle = w.emph ? C.tomato : C.ink; c.fillText(w.w, w.x, ln.y);
    }));
    c.globalAlpha = ex;
    PCS.meta(c, String(48 + S.index * 2), 62, 1480, { size: 14, a: 0.7, sp: 2 });
    PCS.meta(c, "PORTRAIT · STILL LIFE", pw - 62, 1480, { size: 12, a: 0.5, sp: 3, align: "right" });
    c.restore();
    PCS.meta(c, String(49 + S.index * 2), 1012, 1480, { size: 14, a: 0.6 * ex * slide, sp: 2, align: "right" });
    PCS.grain(c, S, 0.1);
  },
});
