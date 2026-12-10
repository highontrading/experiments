// Energy Aura: a boiling hand-drawn acid outline around him, doodled lightning, brush lettering below.
VFX.style({
  id: "prr-energy-aura", name: "Energy Aura", bg: "rouge-red", family: "person", collection: "poster",
  fonts: ["Knewave", "Caveat"],
  desc: "A jittery hand-drawn acid-yellow and cobalt aura traces his silhouette, lightning doodles crackle off his shoulders on every key word, and the line lands below in fat brush lettering.",
  use: "Hype, energy, motivation and sports moments: when the speaker should look charged.",
  needs: ["cut"], assets: PRR.ALL,
  render(c, S) {
    const K = PRR.C, lt = S.lt, out = PRR.out(S), f = PRR.boil(S, 10);
    const ak = U.outCubic(U.inv(0.1, 0.5, lt));
    // aura rings behind the person
    c.save(); c.globalAlpha = out * ak;
    c.drawImage(PRR.ring(S, K.cobalt, 26, f * 3, 0.35), 0, 0, S.W, S.H);
    c.drawImage(PRR.ring(S, K.acid, 12, f * 5 + 1, 0.3), 0, 0, S.W, S.H);
    c.restore();
    S.person(c);
    // bolts on key words
    const hits = S.words.filter(w => w.emph || w.i === 0);
    c.save(); c.globalAlpha = out;
    hits.forEach((w, j) => {
      if (!PRR.on(w, lt)) return;
      const k = U.outBack(U.inv(w.t0, w.t0 + 0.2, lt), 2.5);
      [[S.head.x0 - 110, S.head.cy - 40, -0.4], [S.head.x1 + 110, S.head.cy - 10, 0.45]].forEach(([x, y, r], s) => {
        const jx = U.noise1(f + s * 9 + j) * 6;
        c.save(); c.translate(x + jx + (j % 2 ? 30 : -10) * (s ? 1 : -1), y + j * 70);
        PRR.bolt(c, 0, 0, 120 * k, r + U.noise1(f * 0.5 + s) * 0.06);
        c.fillStyle = K.acid; c.fill(); c.lineWidth = 6; c.strokeStyle = K.black; c.stroke(); c.restore();
      });
    });
    // brush lettering
    const fontFn = s => U.font(s, "Knewave", 400);
    const yTop = Math.max(S.map(0, 1160)[1], S.head.y1 + 420), yBot = 1470;
    const fb = PRR.fitBox(c, S.words, 960, yBot - yTop, fontFn, 170, 1.05, 40, 0.2);
    c.font = fontFn(fb.size); c.lineJoin = "round";
    fb.lines.forEach((ln, li) => {
      const x0 = S.W / 2 - ln.width / 2, y = yTop + fb.asc + li * fb.lh;
      ln.words.forEach(w => {
        if (!PRR.on(w, lt)) return;
        const k = PRR.k(w, lt, 0.18), sc = 0.6 + 0.4 * U.outBack(k, 2.4);
        const jx = U.noise1(f * 1.3 + w.i) * 1.5, jy = U.noise1(f * 1.7 + w.i + 4) * 1.5;
        c.save(); c.translate(x0 + w.x + w.width / 2 + jx, y - fb.asc / 2 + jy); c.rotate((U.hash(w.i + S.seed) - 0.5) * 0.08); c.scale(sc, sc);
        c.lineWidth = fb.size * 0.14; c.strokeStyle = K.black; c.strokeText(w.w, -w.width / 2 + 6, fb.asc / 2 + 8); c.fillStyle = K.black; c.fillText(w.w, -w.width / 2 + 6, fb.asc / 2 + 8);
        c.lineWidth = fb.size * 0.06; c.strokeText(w.w, -w.width / 2, fb.asc / 2);
        c.fillStyle = w.emph ? K.acid : K.bone; c.fillText(w.w, -w.width / 2, fb.asc / 2);
        c.restore();
        // energy ticks around key word
        if (w.emph) {
          c.strokeStyle = K.acid; c.lineWidth = 6; c.lineCap = "round";
          for (let i = 0; i < 7; i++) {
            const a = -Math.PI * (0.1 + i * 0.13), r0 = w.width / 2 + 20, r1 = r0 + 30 + U.hash(i + f) * 26;
            const cx = x0 + w.x + w.width / 2, cy = y - fb.asc / 2;
            c.beginPath(); c.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 * 0.6); c.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1 * 0.6); c.stroke();
          }
        }
      });
    });
    c.restore();
    PRR.grain(c, S, 0.22);
  },
});
