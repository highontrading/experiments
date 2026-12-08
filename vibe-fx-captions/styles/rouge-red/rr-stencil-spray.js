// Stencil Spray: military stencil letters sprayed straight onto the speaker's T-shirt in black paint, overspray and all.
VFX.style({
  id: "rr-stencil-spray", name: "Stencil Spray", bg: "rouge-red", family: "material",
  fonts: ["Stardos Stencil"],
  desc: "Each word is spray-painted through a stencil onto the white tee, multiplied into the fabric folds, with soft overspray and flecks of paint appearing as it is said.",
  use: "Streetwear, drops and rebellious statements; anything that should feel printed on the brand.",
  needs: [],
  render(c, S) {
    const K = RR.C, lt = S.lt, a = RR.out(S);
    const pages = U.pages(S.words, { max: 3, chars: 14 });
    const pg = U.pageAt(pages, lt); if (!pg) return;
    const fontFn = s => U.font(s, "Stardos Stencil", 700);
    const tw = U.clamp(S.body.w * 0.66, 330, 760);
    const fit = RR.fitLines(c, RR.up(pg.words), tw, 3, 130, fontFn, 40, 0.25);
    c.font = fontFn(fit.size);
    const cap = RR.cap(c), lh = cap * 1.3;
    const cy = S.body.y0 + S.body.h * 0.25;
    const yTop = cy - (fit.lines.length - 1) * lh / 2 + cap / 2;
    const L = U.layer("rr-spray"), g = L.c;
    g.font = fontFn(fit.size); g.textBaseline = "alphabetic";
    fit.lines.forEach((ln, li) => {
      const x0 = S.body.cx - ln.width / 2, y = yTop + li * lh;
      ln.words.forEach(w => {
        if (!RR.on(w, lt)) return;
        const k = U.inv(w.t0 - 0.03, w.t0 + 0.18, lt);
        const x = x0 + w.x;
        // overspray
        g.save(); g.globalAlpha = 0.5 * k; g.filter = "blur(9px)"; g.fillStyle = "#1a0306"; g.fillText(w.w, x, y); g.restore();
        // paint, sprayed left to right
        g.save(); g.beginPath(); g.rect(x - 10, y - cap - 20, (w.width + 20) * U.outCubic(k), cap + 40); g.clip();
        g.fillStyle = "#140205"; g.fillText(w.w, x, y); g.restore();
        // flecks
        g.fillStyle = "#140205";
        for (let i = 0; i < 26; i++) {
          const fx = x + U.rnd(w.i * 91 + i) * w.width, fy = y - cap * 0.5 + (U.rnd(w.i * 37 + i * 3) - 0.5) * cap * 1.7;
          const r = 0.8 + U.rnd(i * 13 + w.i) * 2.6;
          if (U.rnd(i * 7 + w.i * 5) < k) { g.globalAlpha = 0.65; g.beginPath(); g.arc(fx, fy, r, 0, Math.PI * 2); g.fill(); }
        }
        g.globalAlpha = 1;
      });
    });
    c.save(); c.globalAlpha = a; c.globalCompositeOperation = "multiply"; c.drawImage(L.cv, 0, 0); c.restore();
    c.save(); c.globalAlpha = a * 0.35; c.drawImage(L.cv, 0, 0); c.restore();
  },
});
