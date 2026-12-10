// Debossed wall: words pressed into the seamless paper, tone on tone, with inner shadows like blind embossing.
VFX.style({
  id: "cs-deboss", name: "Debossed Wall", bg: "chair-studio", family: "material",
  fonts: ["Inter"],
  desc: "Big words are blind-debossed into the studio's paper backdrop, tone on tone, pressing in with a soft inner shadow as each one is spoken.",
  use: "Understated luxury: brand lines, mottos and quiet statements.",
  needs: [],
  render(c, S) {
    const pg = CS.page(S, 3, 15); if (!pg) return;
    const ex = CS.exit(S), edge = CS.edge(S), x0 = 80;
    const oy = 360, RH = 820;
    const M = U.layer("cs-deb-m", 1080, RH), mc = M.c;
    let y = 420;
    const rows = pg.words.map(w => {
      const txt = w.w.toLowerCase();
      const avail = Math.min(900, edge(y, y + 160) - 44 - x0);
      mc.letterSpacing = "-4px";
      const size = CS.fitSize(mc, txt, avail, 170, q => U.font(q, "Inter", 800), 60);
      y += size * 0.76; const r = { w, txt, size, y }; y += size * 0.24; return r;
    });
    let press = 0;
    rows.forEach(r => {
      const k = U.inv(r.w.t0 - 0.06, r.w.t0 + 0.3, S.lt); if (k <= 0) return;
      mc.font = U.font(r.size, "Inter", 800); mc.letterSpacing = "-4px"; mc.fillStyle = "#000";
      mc.globalAlpha = U.outCubic(k); mc.fillText(r.txt, x0, r.y - oy);
    });
    mc.letterSpacing = "0px"; mc.globalAlpha = 1;
    // base: slightly darker paper inside the letters
    const T = U.layer("cs-deb-t", 1080, RH);
    T.c.drawImage(M.cv, 0, 0); T.c.globalCompositeOperation = "source-in";
    T.c.fillStyle = "rgba(70,92,112,0.36)"; T.c.fillRect(0, 0, 1080, RH);
    T.c.globalCompositeOperation = "source-over";
    CS.rim(T, M.cv, 5, 6, "#16212a", 0.72, 3);       // shadow inside top-left edges
    CS.rim(T, M.cv, -3, -3, "#ffffff", 0.55, 1.5);   // light catch on bottom-right inner edges
    c.save(); c.globalAlpha = ex; c.drawImage(T.cv, 0, oy);
    // outer light lip below/right of the letters
    c.globalCompositeOperation = "destination-over"; c.restore();
    const O = U.layer("cs-deb-o", 1080, RH); O.c.drawImage(M.cv, 2, 2); O.c.globalCompositeOperation = "source-in"; O.c.fillStyle = "rgba(255,255,255,0.55)"; O.c.fillRect(0, 0, 1080, RH);
    O.c.globalCompositeOperation = "destination-out"; O.c.drawImage(M.cv, 0, 0);
    c.globalAlpha = ex; c.drawImage(O.cv, 0, oy); c.globalAlpha = 1;
  },
});
