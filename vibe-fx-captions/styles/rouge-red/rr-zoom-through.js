// Zoom Through: each word rushes out of the depth toward the lens, holds, then blows past the camera as the next arrives.
VFX.style({
  id: "rr-zoom-through", name: "Zoom Through", bg: "rouge-red", family: "kinetic",
  fonts: ["Bebas Neue"],
  desc: "Words fly out of the distance one at a time, lock at centre, then blast past the lens in a blur as the next word rushes in behind them.",
  use: "High-energy intros, trailers and countdown-style lines with a sense of speed.",
  needs: [],
  render(c, S) {
    const K = RR.C, lt = S.lt, a = RR.out(S);
    const act = U.activeIdx(S.words, lt + 0.06);
    const fontFn = s => U.font(s, "Bebas Neue", 400);
    const cy = 1250;
    c.textAlign = "center"; c.textBaseline = "middle";
    RR.scrim(c, S.W / 2, cy, 620, 200, 0.38 * a * U.smooth(0.1, 0.4, lt));
    const draw = (w, sc, al, blur) => {
      const tx = w.w.toUpperCase();
      const size = U.fit(c, tx, 820, 300, fontFn, 90);
      c.font = fontFn(size);
      c.save(); c.globalAlpha = a * U.clamp(al); c.translate(S.W / 2, cy); c.scale(sc, sc);
      if (blur > 0.5) c.filter = `blur(${blur.toFixed(1)}px)`;
      c.shadowColor = "rgba(10,0,2,0.6)"; c.shadowBlur = 30;
      c.fillStyle = w.emph ? K.champ : K.cream; c.fillText(tx, 0, size * 0.04);
      c.restore();
    };
    // outgoing word
    if (act >= 1) {
      const w = S.words[act - 1], nt = S.words[act].t0;
      const k = U.inv(nt - 0.06, nt + 0.2, lt);
      if (k < 1) draw(w, 1 + U.inCubic(k) * 3.5, 1 - k, k * 14);
    }
    if (act >= 0) {
      const w = S.words[act];
      const k = U.inv(w.t0 - 0.1, w.t0 + 0.08, lt);
      const sc = U.lerp(0.12, 1, U.outCubic(k)) * (1 + 0.04 * (lt - w.t0));
      draw(w, sc, k * 2, (1 - k) * 8);
      // speed streaks at arrival
      const st = 1 - U.inv(w.t0, w.t0 + 0.22, lt);
      if (st > 0 && k > 0) {
        c.save(); c.globalAlpha = a * st * 0.5; c.strokeStyle = K.cream; c.lineWidth = 3;
        for (let i = 0; i < 18; i++) {
          const ang = U.rnd(i + w.i * 31) * Math.PI * 2, r0 = 360 + U.rnd(i * 3 + w.i) * 140, len = 120 * st + 40;
          c.beginPath(); c.moveTo(S.W / 2 + Math.cos(ang) * r0, cy + Math.sin(ang) * r0 * 0.7);
          c.lineTo(S.W / 2 + Math.cos(ang) * (r0 + len), cy + Math.sin(ang) * (r0 + len) * 0.7); c.stroke();
        }
        c.restore();
      }
    }
  },
});
