// Front & Back: a stacked lockup of huge condensed capitals that weaves around the speaker: some
// rows sit behind him (with a fine outline carrying across his body), the others pass in front.
VFX.style({
  id: "pbp-front-back", name: "Front & Back", bg: "blush-pink", family: "person", collection: "poster",
  fonts: ["Bebas Neue", "Inter"],
  desc: "Huge condensed capitals stack top to bottom and weave around the speaker: alternate rows sit behind him with a fine outline that carries across his body, the others slam in front of him.",
  use: "Hero statements and intros where you want to be literally inside the typography.",
  needs: ["cut"],
  render(c, S) {
    const P = PBP, C = P.C, lt = S.lt, out = P.out(S);
    const F = s => U.font(s, "Bebas Neue", 400);
    const lay = P.cache(`fb-lay|${P.key(S)}`, () => P.layout(c, S.words, { font: F, upper: true, strip: true, maxW: 1000, maxH: 1170, max: 420, min: 80, lh: 0.84, gap: 0.12, top: 320, valign: "middle" }));
    const hy = S.head.y1 + 20;
    const behind = ln => ln.top + ln.h * 0.2 < hy || (lay.lines.indexOf(ln) % 2 === 1);
    const cols = [C.cherry, C.choc];
    const drawW = (w, mode) => {
      const k = U.outCubic(P.k(w, lt, 0.18)); if (k <= 0) return;
      const ln = lay.lines[w.line];
      c.save(); c.font = F(w.size); c.globalAlpha = out * k;
      c.translate(0, (1 - k) * w.size * 0.2);
      if (mode === "fill") { c.fillStyle = w.emph ? "#ff5fa8" : cols[w.line % 2]; c.fillText(w.txt, w.x, w.y); }
      else { c.strokeStyle = w.emph ? "#ff5fa8" : cols[w.line % 2]; c.lineWidth = 2.5; c.globalAlpha *= 0.9; c.strokeText(w.txt, w.x, w.y); }
      c.restore();
    };
    lay.items.forEach(w => { if (behind(lay.lines[w.line])) drawW(w, "fill"); });
    S.person(c);
    lay.items.forEach(w => { if (behind(lay.lines[w.line])) drawW(w, "stroke"); });
    lay.items.forEach(w => { if (!behind(lay.lines[w.line])) { c.save(); c.shadowColor = "rgba(60,10,20,0.3)"; c.shadowBlur = 20; c.shadowOffsetY = 10; drawW(w, "fill"); c.restore(); } });
    const a = U.outCubic(U.inv(0.2, 0.6, lt)) * out;
    c.globalAlpha = a; P.meta(c, "FRONT / BACK / FRONT", 1010, 1500, 18, C.choc, "right", 5); c.globalAlpha = 1;
    P.grain(c, S, 0.06);
  },
});
