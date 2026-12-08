// From the Lamp: every word is born as a spark inside the orange mushroom lamp and arcs out of it into the caption line.
VFX.style({
  id: "lr-lamp-trail", name: "From the Lamp", bg: "living-room", family: "kinetic",
  fonts: ["Fraunces"],
  desc: "Each word leaves the glowing orange lamp in the room as a warm spark, arcs across the shot on a light trail and lands in the caption line.",
  use: "Ideas, inspiration and 'lightbulb moment' lines, or any cosy evening content.",
  needs: [],
  render(c, S) {
    const pages = LR.pages(S.words, { max: 6, chars: 26 });
    const pg = LR.pageAt(pages, S.lt); if (!pg) return;
    const out = LR.out(S);
    const lamp = S.map(LR.SCENE.lampOrange.glow[0], LR.SCENE.lampOrange.glow[1]);
    const F = (s, w) => U.font(s, "Fraunces", w && w.emph ? 700 : 500, w && w.emph ? "italic" : "normal");
    const L = LR.layout(c, pg.words, 880, 104, F, 2, 54);
    const lh = L.size * 1.12, cy = 1300, y0 = cy - (L.lines.length - 1) * lh / 2 + L.size * 0.34;
    c.globalAlpha = out * U.smooth(0, 0.35, S.lt);
    LR.glow(c, 540, cy, 620, "14,9,5", 0.5, "source-over");
    c.globalAlpha = 1;
    // lamp brightens with each launch
    let flare = 0;
    S.words.forEach(w => { flare = Math.max(flare, U.pulse(S.lt, w.t0 - 0.3, 0.45)); });
    LR.glow(c, lamp[0], lamp[1] - 10, 240 * S.zoom, "255,140,40", (0.12 + 0.4 * flare) * out, "screen");
    const bez = (a, b, cpt, t) => [(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * cpt[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * cpt[1] + t * t * b[1]];
    L.lines.forEach((ln, li) => {
      const x0 = 540 - ln.width / 2, y = y0 + li * lh;
      ln.words.forEach(w => {
        const k = U.inv(w.t0 - 0.42, w.t0 + 0.06, S.lt); if (k <= 0) return;
        const e = U.inOut(k);
        const tgt = [x0 + w.x + w.width / 2, y - L.size * 0.3];
        const cpt = [U.lerp(lamp[0], tgt[0], 0.3) + 120, Math.min(lamp[1], tgt[1]) - 220];
        if (k < 1) {
          // trail
          c.save(); c.globalCompositeOperation = "screen"; c.lineCap = "round";
          c.shadowColor = "rgba(255,140,40,0.9)"; c.shadowBlur = 24;
          const n = 24, tail = 0.4;
          for (let i = 0; i < n; i++) {
            const ta = Math.max(0, e - tail * (i + 1) / n), tb = Math.max(0, e - tail * i / n);
            if (tb <= 0) break;
            const pa = bez(lamp, tgt, cpt, ta), pb = bez(lamp, tgt, cpt, tb);
            c.strokeStyle = `rgba(255,${200 - i * 3},${120 - i * 3},${(0.9 * (1 - i / n)) * out})`;
            c.lineWidth = 14 * (1 - i / n) + 1;
            c.beginPath(); c.moveTo(pa[0], pa[1]); c.lineTo(pb[0], pb[1]); c.stroke();
          }
          c.restore();
          const p = bez(lamp, tgt, cpt, e);
          LR.glow(c, p[0], p[1], 110, "255,190,110", 0.95 * out, "screen"); LR.glow(c, p[0], p[1], 26, "255,250,235", 0.9 * out, "screen");
        }
        // word materialises near the end of the flight
        const a = U.inv(w.t0 - 0.12, w.t0 + 0.14, S.lt);
        if (a > 0) {
          c.save(); c.font = F(L.size, w); c.textAlign = "center"; c.globalAlpha = out * a;
          c.shadowColor = `rgba(255,150,60,${0.9 * (1 - a) + 0.35})`; c.shadowBlur = 30 * (1 - a) + 14;
          c.fillStyle = w.emph ? "#ffbf6b" : LR.C.cream;
          const sc = 0.7 + 0.3 * U.outBack(a); c.translate(tgt[0], y); c.scale(sc, sc);
          c.fillText(w.w, 0, 0); c.restore();
        }
      });
    });
  },
});
