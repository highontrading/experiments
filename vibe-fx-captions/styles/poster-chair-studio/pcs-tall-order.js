// Tall Order: the spoken word towers up the left side of the frame in giant ultra-condensed capitals set on
// their side like a poster spine, behind the sitter's crossed foot; everything already said fills the top band.
VFX.style({
  id: "pcs-tall-order", name: "Tall Order", bg: "chair-studio", family: "person", collection: "poster",
  fonts: ["Six Caps", "Inter"],
  desc: "Each spoken word towers up the left edge in giant sideways ultra-condensed capitals behind the sitter's foot, while the words already said build a condensed headline across the top.",
  use: "Big single-word punches and slogans; strong hooks.",
  needs: ["cut"], assets: [PCS.TEX("grain.png")],
  render(c, S) {
    const C = PCS.C, ex = PCS.exit(S), hd = S.head, E = PCS.edge(S);
    const ai = U.activeIdx(S.words, S.lt + 0.05); if (ai < 0) return;
    const w = S.words[ai], word = PCS.clean(PCS.strip(w.w)).toUpperCase();
    // giant sideways word in the left band (x 40 .. person edge), reading bottom to top
    const bandTop = hd.y1 + 10, bandBot = 1500;
    const thick = U.clamp(E.L(bandTop, PCS.y(S, 1010)) - 40 - 30, 300, 460);
    c.font = U.font(100, "Six Caps", 400); c.letterSpacing = "6px";
    const w100 = c.measureText(word).width;
    const fs = Math.min(thick / 0.79, 100 * (bandBot - bandTop) / w100);
    const e = U.outExpo(PCS.inn(w, S, 0.35, 0.05));
    c.save(); c.globalAlpha = ex; c.beginPath(); c.rect(0, bandTop - 20, S.W, bandBot - bandTop + 40); c.clip();
    c.translate(40 + fs * 0.79 + (1 - e) * -fs * 0.8, bandBot); c.rotate(-Math.PI / 2);
    c.font = U.font(fs, "Six Caps", 400); c.fillStyle = w.emph ? C.tomato : C.ink; c.textBaseline = "alphabetic";
    c.fillText(word, 0, 0);
    c.restore(); c.letterSpacing = "0px";
    S.person(c);
    // the headline of everything said so far, across the top
    const fontAt = (q, s) => U.font(s, "Six Caps", 400);
    const words = S.words.map(q => ({ ...q, w: PCS.clean(q.w).toUpperCase() }));
    const zones = [{ x: 64, y: 304, w: 952, h: hd.y0 - 304 + hd.h * 0.1, align: "left" }];
    const B = PCS.memo("tall|" + S.text + "|" + PCS.zkey(zones), () => PCS.zoneFlow(c, words, zones, fontAt, { lhK: 0.86, gapK: 0.16, max: 200, capK: 0.8, sp: 2 }));
    c.save(); c.textBaseline = "alphabetic"; c.letterSpacing = "2px";
    B.lines.forEach(ln => ln.words.forEach(q => {
      const a = U.outCubic(PCS.inn(q, S, 0.25)); if (a <= 0) return;
      c.globalAlpha = ex * a; c.font = fontAt(q, ln.size); c.fillStyle = q.emph ? C.tomato : (q.i === ai ? C.ink : C.slateDp);
      c.fillText(q.w, q.x, ln.y + (1 - a) * 18);
    }));
    c.restore(); c.letterSpacing = "0px";
    PCS.meta(c, String(ai + 1).padStart(2, "0") + " / " + String(S.words.length).padStart(2, "0"), 1010, 1470, { size: 13, a: 0.6 * ex, sp: 3, align: "right" });
    PCS.grain(c, S, 0.1);
  },
});
