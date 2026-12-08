// Brush Swash: every word rides on its own dry-brush stroke of black ink, bristle streaks and split ends.
VFX.style({
  id: "prr-brush-swash", name: "Brush Swash", bg: "rouge-red", family: "emphasis", collection: "poster",
  fonts: ["Anton", "Instrument Serif"],
  desc: "Each word is laid onto its own fast dry-brush stroke of black ink with visible bristle streaks and split ends, painted left to right as it is said; the key word gets a tomato stroke and a flick of splatter.",
  use: "Bold quotes, martial-arts and sports energy, and any line with attitude.",
  needs: [], assets: PRR.ALL,
  render(c, S) {
    const K = PRR.C, lt = S.lt, out = PRR.out(S);
    const fontFn = s => U.font(s, "Anton", 400);
    const words = PRR.up(S.words);
    const yTop = Math.max(S.head.y1 + 200, 720), yBot = 1470;
    const fb = PRR.fitBox(c, words, 860, yBot - yTop, fontFn, 150, 1.5, 40, 0.42);
    const blockH = fb.asc + (fb.lines.length - 1) * fb.lh, y0 = yTop + (yBot - yTop - blockH) / 2 + fb.asc;
    c.save(); c.globalAlpha = out;
    fb.lines.forEach((ln, li) => {
      const x0 = S.W / 2 - ln.width / 2;
      ln.words.forEach(w => {
        if (!PRR.on(w, lt)) return;
        const k = U.outCubic(U.inv(w.t0 - 0.04, w.t0 + 0.2, lt)), x = x0 + w.x, y = y0 + li * fb.lh;
        const bx = x - fb.size * 0.35, bw = w.width + fb.size * 0.7, by = y - fb.asc * 1.25, bh = fb.asc * 1.55;
        const rot = (U.hash(w.i * 2.3 + S.seed) - 0.5) * 0.08, ink = w.emph ? K.tomato : "#0f0b0c";
        c.save(); c.translate(bx, by + bh / 2); c.rotate(rot);
        c.beginPath(); c.rect(-20, -bh, (bw + 60) * k, bh * 2); c.clip();
        // core
        c.fillStyle = ink; c.globalAlpha = out * 0.96;
        c.beginPath(); c.moveTo(6, -bh * 0.42); c.quadraticCurveTo(bw * 0.5, -bh * 0.52, bw, -bh * 0.36); c.lineTo(bw - 10, bh * 0.4); c.quadraticCurveTo(bw * 0.5, bh * 0.5, 0, bh * 0.38); c.closePath(); c.fill();
        // bristles
        for (let i = 0; i < 46; i++) {
          const h = U.hash(w.i * 97 + i * 1.7), yy = (h - 0.5) * bh * 1.05;
          const s0 = U.hash(h * 13) * 30, e0 = bw + 10 - U.hash(h * 7) * (Math.abs(yy) > bh * 0.35 ? bw * 0.5 : 70);
          c.globalAlpha = out * (0.35 + U.hash(h * 5) * 0.65); c.fillRect(s0, yy, e0 - s0, 1 + U.hash(h * 3) * 5);
        }
        // dry gaps
        c.globalCompositeOperation = "destination-out"; c.globalAlpha = 0.6;
        for (let i = 0; i < 14; i++) { const h = U.hash(w.i * 31 + i * 3.3); c.fillRect(bw * (0.35 + h * 0.6), (U.hash(h * 9) - 0.5) * bh * 0.8, bw * 0.4, 1.5); }
        c.restore();
        if (w.emph) for (let i = 0; i < 14; i++) { const h = U.hash(w.i * 11 + i); c.fillStyle = ink; c.globalAlpha = out * k; c.beginPath(); c.arc(bx + bw + 20 + h * 80, by + U.hash(h * 3) * bh * 1.4 - 10, 2 + U.hash(h * 7) * 7, 0, Math.PI * 2); c.fill(); }
        c.globalAlpha = out * U.clamp(k * 1.4); c.font = fontFn(fb.size); c.fillStyle = w.emph ? K.bone : K.bone;
        c.save(); c.translate(x, y); c.rotate(rot * 0.6); c.fillText(w.w, 0, 0); c.restore();
      });
    });
    c.restore();
    PRR.grain(c, S, 0.22);
  },
});
