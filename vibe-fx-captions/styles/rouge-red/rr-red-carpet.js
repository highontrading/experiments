// Red Carpet: paparazzi flashes pop around the frame on every word while the line glows in champagne italics.
VFX.style({
  id: "rr-red-carpet", name: "Red Carpet", bg: "rouge-red", family: "format",
  fonts: ["Playfair Display", "Inter"],
  desc: "Press-line glamour: a paparazzi camera flash fires somewhere in the frame on every spoken word, with starburst glints, while the line appears in glowing champagne italic serif.",
  use: "Celebrity, fashion week, launch-night and 'main character' content.",
  needs: [],
  render(c, S) {
    const K = RR.C, lt = S.lt, a = RR.out(S);
    // flashes
    let glow = 0;
    S.words.forEach((w, i) => {
      const f = U.pulse(lt, w.t0 - 0.01, 0.2); if (f <= 0) return;
      const side = U.rnd(i * 17 + S.seed) < 0.5 ? -1 : 1;
      const fx = S.W / 2 + side * U.rnd(i * 3 + 1, 300, 520), fy = U.rnd(i * 5 + 2, 420, 1350);
      glow = Math.max(glow, f);
      c.save(); c.globalCompositeOperation = "screen";
      const g = c.createRadialGradient(fx, fy, 0, fx, fy, 320);
      g.addColorStop(0, `rgba(255,255,255,${0.95 * f})`); g.addColorStop(0.15, `rgba(255,236,210,${0.55 * f})`); g.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = g; c.fillRect(fx - 320, fy - 320, 640, 640);
      // star glint
      c.translate(fx, fy); c.rotate(0.3); c.fillStyle = `rgba(255,255,255,${f})`;
      for (let r = 0; r < 2; r++) { c.rotate(Math.PI / 2 * r); c.beginPath(); c.moveTo(-170 * f, 0); c.lineTo(0, -5); c.lineTo(170 * f, 0); c.lineTo(0, 5); c.closePath(); c.fill(); }
      c.restore();
    });
    if (glow > 0) { c.fillStyle = `rgba(255,240,230,${glow * 0.12})`; c.fillRect(0, 0, S.W, S.H); }
    const pages = U.pages(S.words, { max: 5, chars: 24 });
    const pg = U.pageAt(pages, lt); if (!pg) return;
    const fontFn = s => U.font(s, "Playfair Display", 700, "italic");
    const fit = RR.fitLines(c, pg.words, 880, 2, 124, fontFn, 60);
    c.font = fontFn(fit.size);
    const cap = RR.cap(c), lh = fit.size * 1.1;
    const yTop = 1290 - (fit.lines.length - 1) * lh / 2 + cap / 2;
    c.textBaseline = "alphabetic";
    RR.scrimLines(c, S, fit.lines, S.W / 2, yTop, lh, cap, 0.45, S.words[0].t0);
    fit.lines.forEach((ln, li) => {
      const x0 = S.W / 2 - ln.width / 2, y = yTop + li * lh;
      ln.words.forEach(w => {
        if (!RR.on(w, lt)) return;
        const e = U.outCubic(U.inv(w.t0 - 0.04, w.t0 + 0.25, lt));
        const fl = U.pulse(lt, w.t0 - 0.01, 0.25);
        c.save(); c.globalAlpha = a * e;
        c.shadowColor = `rgba(255,210,150,${0.55 + fl * 0.4})`; c.shadowBlur = 26 + fl * 30;
        c.fillStyle = fl > 0.1 ? "#fffaf0" : (w.emph ? K.champ : K.cream);
        c.fillText(w.w, x0 + w.x, y + (1 - e) * 10);
        c.shadowBlur = 0; c.fillStyle = RR.gold(c, y - cap, y); c.globalAlpha = a * e * (1 - fl) * 0.55; c.fillText(w.w, x0 + w.x, y + (1 - e) * 10);
        c.restore();
      });
    });
  },
});
