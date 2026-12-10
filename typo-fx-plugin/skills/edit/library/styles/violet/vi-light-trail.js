// Light trail: words whip in from the left like long-exposure light painting, leaving glowing magenta-cyan streaks that slowly fade.
VFX.style({
  id: "vi-light-trail", name: "Light Trail", bg: "violet", family: "kinetic",
  fonts: ["Quantico"],
  desc: "Each word whips in from the left like long-exposure light painting, dragging a glowing magenta-to-cyan streak behind it that lingers and fades after it lands.",
  use: "Speed, cars, travel, motion and night-city vibes; any line that should feel fast.",
  needs: [],
  render(c, S) {
    const { pg } = VI.page(S, { max: 4, chars: 18 });
    if (!pg) return;
    const F = s => U.font(s, "Quantico", 700, "italic");
    const b = VI.block(c, pg.words, { font: F, size: 116, maxW: 880, maxLines: 2, lh: 1.08, cy: VI.capY(S, 1225), upper: true });
    const sz = b.size, out = 1 - S.outP;
    c.save(); c.globalAlpha = out; c.font = F(sz); c.textBaseline = "alphabetic";
    VI.allWords(b).forEach(w => {
      if (S.lt < w.t0 - 0.12) return;
      const k = U.outExpo(U.inv(w.t0 - 0.12, w.t0 + 0.2, S.lt));
      const fade = 1 - U.inv(w.t0 + 0.1, w.t0 + 1.1, S.lt);
      const x = w.x - (1 - k) * 900;
      // streak
      if (fade > 0) {
        c.save(); c.globalCompositeOperation = "lighter";
        const len = 520 * (0.4 + 0.6 * k);
        const g = c.createLinearGradient(x - len, 0, x + w.width * 0.3, 0);
        g.addColorStop(0, "rgba(63,245,255,0)"); g.addColorStop(0.6, `rgba(255,63,216,${0.55 * fade})`); g.addColorStop(1, `rgba(255,255,255,${0.7 * fade})`);
        c.fillStyle = g;
        for (let j = 0; j < 4; j++) { const yy = w.y - sz * (0.15 + j * 0.17); c.fillRect(x - len, yy, len + w.width * 0.3, 4 + (j % 2) * 4); }
        // ghost copies
        for (let j = 1; j <= 5; j++) { c.globalAlpha = out * 0.12 * fade * (1 - j / 6); c.fillStyle = j % 2 ? "#ff3fd8" : "#3ff5ff"; c.fillText(w.w, x - j * 26 * (0.3 + (1 - k) * 2), w.y); }
        c.restore();
      }
      c.globalAlpha = out * U.clamp(k * 2);
      c.shadowColor = w.emph ? "#3ff5ff" : "#ff3fd8"; c.shadowBlur = 20 + 30 * fade;
      c.fillStyle = "#ffffff"; c.fillText(w.w, x, w.y); c.shadowBlur = 0;
    });
    c.restore();
  },
});
