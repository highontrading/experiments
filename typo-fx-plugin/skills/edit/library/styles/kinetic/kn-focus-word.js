// Focus Word: one word at a time, clean white at chest height, each pulling out of soft focus. The calm body caption.
VFX.style({
  id: "kn-focus-word", name: "Focus Word", bg: "kinetic", family: "reveal",
  fonts: ["Poppins"],
  desc: "One spoken word at a time in clean white at chest height, each easing out of a soft blur and settling with a whisper of scale; key words come in bigger and in colour.",
  use: "The running body caption between big moments: podcasts, explainers, anything with lots of words.",
  render(c, S) {
    const acc = KN.acc(S, KN.C.red), ink = KN.ink(S), lt = S.lt, ws = S.words;
    const act = U.activeIdx(ws, lt + 0.06); if (act < 0) return;
    const ke = U.inCubic(S.outP);
    const y = S.opt.y != null ? S.opt.y * S.H : U.clamp(S.head.y1 + 190, 980, 1340);
    for (const j of [act - 1, act]) {
      if (j < 0) continue;
      const w = ws[j], s = KN.bare(w.w);
      const font = w.emph ? (q => KN.sans(q, 900)) : (q => KN.sans(q, 700));
      const size = U.fit(c, s, 900, w.emph ? 180 : 100, font, 40);
      c.font = font(size); const asc = c.measureText(s).actualBoundingBoxAscent;
      if (j === act) {
        const e = U.inv(w.t0 - 0.06, w.t0 + 0.2, lt), ee = U.outCubic(e);
        KN.word(c, s, font(size), S.W / 2, y + asc / 2, { a: e * (1 - ke), fill: w.emph ? acc : ink, blur: (1 - ee) * 12 + ke * 12, sc: 1.1 - 0.1 * ee, pivot: asc * 0.5 });
      } else {
        const o = U.inv(ws[act].t0 - 0.06, ws[act].t0 + 0.08, lt); if (o >= 1) continue;
        KN.word(c, s, font(size), S.W / 2, y + asc / 2 - o * 18, { a: 1 - o, fill: w.emph ? acc : ink, blur: o * 10, sc: 1 - 0.05 * o, pivot: asc * 0.5 });
      }
    }
  },
});
