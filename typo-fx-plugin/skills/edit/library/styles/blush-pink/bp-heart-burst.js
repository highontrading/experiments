// Heart Burst: words rise in softly; on every key word a fountain of glossy hearts bursts out
// and floats upward while the word blushes raspberry and throbs.
VFX.style({
  id: "bp-heart-burst", name: "Heart Burst", bg: "blush-pink", family: "emphasis",
  fonts: ["Gluten"],
  desc: "Rounded words rise in softly, and every key word throbs raspberry as a fountain of glossy little hearts bursts out and floats away.",
  use: "Favourite things, compliments, crushes and 'obsessed with this' moments.",
  needs: [],
  render(c, S) {
    const C = BP.C, lt = S.lt, out = BP.out(S);
    const F = s => U.font(s, "Gluten", 700);
    const size = BP.fitWords(c, S.words, 820, 116, F, 60);
    const L = BP.page(c, S, { max: 4, chars: 17, font: F(size), maxW: 860, lh: size * 1.16, cy: 1180 });
    if (!L) return;
    const pgw = L.pg.words;
    const keys = pgw.filter(w => w.emph);
    if (!keys.length) keys.push(pgw.reduce((a, b) => (b.w.length > a.w.length ? b : a)));
    c.font = F(size); c.textBaseline = "alphabetic";
    // hearts behind text
    const parts = [];
    for (const k of keys) {
      const it = L.items.find(x => x.i === k.i); if (!it) continue;
      const dt = lt - k.t0; if (dt <= 0) continue;
      for (let j = 0; j < 16; j++) {
        const sd = k.i * 31 + j * 7.3;
        const an = -Math.PI / 2 + U.rnd(sd, -1.0, 1.0), sp = U.rnd(sd + 1, 200, 420), life = U.rnd(sd + 2, 0.9, 1.5);
        const t = dt - U.rnd(sd + 3, 0, 0.12); if (t <= 0 || t > life) continue;
        const k1 = U.outCubic(t / 0.6);
        const x = it.x + it.width / 2 + Math.cos(an) * sp * k1 * 0.8 + Math.sin(t * 6 + j) * 10;
        const y = it.y - size * 0.4 + Math.sin(an) * sp * k1 * 0.6 - t * 90;
        const s = U.rnd(sd + 4, 16, 34) * U.outBack(U.clamp(t / 0.2)) * (1 - U.inCubic(U.inv(life * 0.6, life, t)));
        parts.push({ x, y, s, col: [C.rasp, "#ff6f9d", "#fff", C.cherry][j % 4], r: Math.sin(t * 5 + j) * 0.4 });
      }
    }
    for (const p of parts) { c.save(); c.globalAlpha = out; c.translate(p.x, p.y); c.rotate(p.r); c.shadowColor = "rgba(74,16,38,0.25)"; c.shadowBlur = 8; BP.heart(c, 0, 0, p.s, p.col); c.restore(); }
    for (const w of L.items) {
      const a = U.outCubic(U.inv(w.t0 - 0.05, w.t0 + 0.2, lt)); if (a <= 0) continue;
      const isK = keys.some(k => k.i === w.i);
      const th = isK ? U.pulse(lt, w.t0, 0.35) : 0;
      c.save(); c.globalAlpha = out * a;
      c.translate(w.x + w.width / 2, w.y - size * 0.3 + (1 - a) * 30); c.scale(1 + th * 0.18, 1 + th * 0.18);
      c.lineJoin = "round"; c.strokeStyle = "#fff"; c.lineWidth = 14; c.strokeText(w.w, -w.width / 2, size * 0.3);
      c.fillStyle = isK && lt >= w.t0 ? C.rasp : C.berry; c.fillText(w.w, -w.width / 2, size * 0.3);
      c.restore();
    }
  },
});
