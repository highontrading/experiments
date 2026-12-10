// Pearl Wave: a draped strand of pearls under the caption ripples with the voice: each pearl
// lifts and swells with the loudness a moment ago, so speech travels along the strand.
VFX.style({
  id: "bp-pearl-wave", name: "Pearl Wave", bg: "blush-pink", family: "voice",
  fonts: ["Yeseva One"],
  desc: "A draped strand of pearls under the caption ripples with the voice, each pearl lifting and swelling as the speech travels along the string.",
  use: "Voice-led beauty and lifestyle talk where you want the caption to feel alive with the speaker.",
  needs: [],
  render(c, S) {
    const C = BP.C, lt = S.lt, out = BP.out(S);
    const F = s => U.font(s, "Yeseva One", 400);
    const size = BP.fitWords(c, S.words, 820, 104, F, 56);
    const L = BP.page(c, S, { max: 4, chars: 18, font: F(size), maxW: 860, lh: size * 1.12, cy: 760 });
    if (!L) return;
    const act = U.activeIdx(S.words, lt);
    c.font = F(size); c.textBaseline = "alphabetic";
    for (const w of L.items) {
      const a = U.outCubic(U.inv(w.t0 - 0.05, w.t0 + 0.15, lt)); if (a <= 0) continue;
      const on = w.i === act;
      c.save(); c.globalAlpha = out * a;
      c.shadowColor = "rgba(255,244,247,0.95)"; c.shadowBlur = 16;
      c.fillStyle = on || w.emph ? C.rasp : C.berry;
      const lift = on ? S.amp() * 10 : 0;
      c.fillText(w.w, w.x, w.y - lift + (1 - a) * 16);
      c.restore();
    }
    // pearl strand (catenary) below the text
    const n = 23, x0 = 150, x1 = 930, base = L.bottom + 60;
    const reveal = U.outCubic(U.inv(0, 0.5, lt));
    const pts = [];
    for (let k = 0; k < n; k++) {
      const u = k / (n - 1), d = Math.abs(u - 0.5) * 2;     // 0 at centre, 1 at the ends
      const delay = d * 0.32;                                  // speech travels outward from the centre
      const a = S.amp(S.t - delay);
      const x = U.lerp(x0, x1, u);
      const sag = 70 * (1 - Math.pow(2 * u - 1, 2));
      const y = base + sag - a * 90 * (1 - d * 0.5);
      pts.push({ x, y, r: (15 + a * 10) * (1 - d * 0.25), vis: U.clamp(reveal * 1.6 - d * 0.8) });
    }
    c.save(); c.globalAlpha = out * reveal;
    c.strokeStyle = "rgba(201,162,79,0.8)"; c.lineWidth = 2.5; c.beginPath();
    pts.forEach((p, k) => (k ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); c.stroke();
    c.restore();
    for (const p of pts) {
      if (p.vis <= 0) continue;
      c.save(); c.globalAlpha = out * p.vis;
      c.shadowColor = "rgba(74,16,38,0.35)"; c.shadowBlur = 10; c.shadowOffsetY = 5;
      c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fillStyle = "#e9d6d6"; c.fill(); c.restore();
      c.save(); c.globalAlpha = out * p.vis; BP.pearl(c, p.x, p.y, p.r);
      c.fillStyle = "rgba(255,255,255,0.9)"; c.beginPath(); c.arc(p.x - p.r * 0.35, p.y - p.r * 0.38, p.r * 0.22, 0, Math.PI * 2); c.fill(); c.restore();
    }
    // clasp charm
    const mid = pts[(n - 1) / 2];
    c.save(); c.globalAlpha = out * reveal; c.translate(mid.x, mid.y + mid.r + 26); c.rotate(Math.sin(S.t * 2) * 0.15);
    BP.heart(c, 0, 0, 16, "#d4a74e", true); c.restore();
  },
});
