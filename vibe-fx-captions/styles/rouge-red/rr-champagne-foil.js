// Champagne Foil: engraved Roman capitals in bevelled gold foil, with a specular glint sweeping each word as it lands.
VFX.style({
  id: "rr-champagne-foil", name: "Champagne Foil", bg: "rouge-red", family: "material",
  fonts: ["Cinzel"],
  desc: "Classical Roman capitals stamped in bevelled champagne-gold foil between fine double rules; a bright specular glint rakes across each word the moment it is spoken.",
  use: "Luxury, jewellery, hospitality and award content: anything that should feel expensive.",
  needs: [],
  render(c, S) {
    const K = RR.C, lt = S.lt, a = RR.out(S);
    const pages = U.pages(S.words, { max: 4, chars: 20 });
    const pg = U.pageAt(pages, lt); if (!pg) return;
    const fontFn = s => U.font(s, "Cinzel", 900);
    c.letterSpacing = "4px";
    const fit = RR.fitLines(c, RR.up(pg.words), 880, 2, 140, fontFn, 54, 0.34);
    c.font = fontFn(fit.size);
    const cap = RR.cap(c), lh = cap * 1.55, nL = fit.lines.length;
    const cy = 1300, yTop = cy - (nL - 1) * lh / 2 + cap / 2;
    // double rules
    RR.scrimLines(c, S, fit.lines, S.W / 2, yTop, lh, cap, 0.55, S.words[0].t0);
    const rk = U.inOut(U.inv(0.0, 0.45, lt));
    const rw = 760 * rk, ry0 = cy - (nL - 1) * lh / 2 - cap / 2 - 44, ry1 = cy + (nL - 1) * lh / 2 + cap / 2 + 44;
    c.globalAlpha = a; c.fillStyle = RR.gold(c, ry0 - 4, ry1 + 4);
    [ry0, ry1].forEach(y => { c.fillRect(S.W / 2 - rw / 2, y, rw, 3); c.fillRect(S.W / 2 - rw / 2 + 40, y + (y === ry0 ? -9 : 9), rw - 80, 1.5); });
    c.textBaseline = "alphabetic";
    fit.lines.forEach((ln, li) => {
      const x0 = S.W / 2 - ln.width / 2, y = yTop + li * lh;
      ln.words.forEach(w => {
        if (!RR.on(w, lt)) return;
        const e = U.outCubic(U.inv(w.t0 - 0.04, w.t0 + 0.2, lt));
        const x = x0 + w.x;
        c.globalAlpha = a * e;
        // emboss: dark below, light above
        c.fillStyle = "rgba(40,8,10,0.85)"; c.fillText(w.w, x + 2, y + 4);
        c.fillStyle = "rgba(255,244,214,0.75)"; c.fillText(w.w, x - 1, y - 2);
        c.fillStyle = RR.gold(c, y - cap, y); c.fillText(w.w, x, y);
        // glint sweep
        const gk = U.inv(w.t0 + 0.02, w.t0 + 0.55, lt);
        if (gk > 0 && gk < 1) {
          const L = U.layer("rr-foil", 1080, 400), g = L.c;
          g.font = fontFn(fit.size); g.letterSpacing = "4px"; g.textBaseline = "alphabetic";
          g.fillStyle = "#fff"; g.fillText(w.w, 20, 300);
          g.globalCompositeOperation = "source-in";
          const gx = 20 + (w.width + 200) * gk - 100;
          const gr = g.createLinearGradient(gx - 80, 0, gx + 80, 0);
          gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.5, "rgba(255,252,240,0.95)"); gr.addColorStop(1, "rgba(255,255,255,0)");
          g.fillStyle = gr; g.fillRect(0, 0, 1080, 400);
          c.drawImage(L.cv, x - 20, y - 300);
        }
      });
    });
    c.letterSpacing = "0px"; c.globalAlpha = 1;
  },
});
