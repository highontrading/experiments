// Lamp Shadow: the room dims and the words are projected on the wall in warm light; his shadow falls across them.
VFX.style({
  id: "lr-wall-shadow", name: "Lamp Shadow", bg: "living-room", family: "person",
  fonts: ["Marcellus"],
  desc: "The room dims and the words appear projected on the wall behind him in warm lamplight, with his own soft shadow falling across the letters.",
  use: "Moody, cinematic storytelling and late-night thoughts.",
  needs: ["cut"],
  render(c, S) {
    const pages = LR.pages(S.words, { max: 4, chars: 20 });
    const pg = LR.pageAt(pages, S.lt); if (!pg) return;
    const out = LR.out(S);
    const dim = U.smooth(0, 0.5, S.lt) * out;
    c.fillStyle = `rgba(14,8,4,${0.5 * dim})`; c.fillRect(0, 0, 1080, 1920);
    const H = S.head;
    const F = s => U.font(s, "Marcellus", 400);
    c.letterSpacing = "6px";
    const L = LR.layout(c, pg.words.map(w => ({ ...w, w: w.w.toUpperCase() })), 940, 120, F, 2, 56);
    const lh = L.size * 1.1;
    const cy = Math.max(420 + (L.lines.length - 1) * lh / 2, H.y0 - 60 - (L.lines.length - 1) * lh / 2);
    const y0 = cy - (L.lines.length - 1) * lh / 2 + L.size * 0.36;
    // projected light layer
    const P = U.layer("lr-proj");
    P.c.letterSpacing = "6px"; P.c.textBaseline = "alphabetic";
    // a soft projector pool
    const pool = P.c.createRadialGradient(540, cy, 0, 540, cy, 620);
    pool.addColorStop(0, `rgba(255,170,80,${0.32 * dim})`); pool.addColorStop(1, "rgba(255,170,80,0)");
    P.c.fillStyle = pool; P.c.fillRect(0, 0, 1080, 1920);
    L.lines.forEach((ln, li) => ln.words.forEach(w => {
      const k = U.inv(w.t0 - 0.05, w.t0 + 0.25, S.lt); if (k <= 0) return;
      P.c.globalAlpha = out * k; P.c.font = F(L.size);
      P.c.shadowColor = "rgba(255,150,60,0.9)"; P.c.shadowBlur = 30;
      P.c.fillStyle = w.emph ? "#ffc06a" : "#ffe9c8";
      P.c.fillText(w.w, 540 - ln.width / 2 + w.x, y0 + li * lh);
    }));
    P.c.globalAlpha = 1; P.c.shadowBlur = 0;
    // his shadow: matte offset away from the lamp (lamp is lower-left -> shadow up-right), blurred, cut from the light
    const m = S.matte;
    if (m) {
      const Q = U.layer("lr-shad2", 540, 960); Q.c.filter = "blur(8px)"; Q.c.drawImage(m, 45, -75, 540 * 1.06, 960 * 1.06); Q.c.filter = "none";
      P.c.globalCompositeOperation = "destination-out"; P.c.globalAlpha = 0.85;
      P.c.drawImage(Q.cv, 0, 0, 1080, 1920);
      P.c.globalAlpha = 1; P.c.globalCompositeOperation = "source-over";
    }
    // the cast shadow itself darkens the wall
    if (m) { const D = U.layer("lr-shad", 540, 960); D.c.filter = "blur(5px)"; D.c.drawImage(m, 45, -75, 540 * 1.06, 960 * 1.06); D.c.filter = "none"; D.c.globalCompositeOperation = "source-in"; D.c.fillStyle = "rgba(8,4,2,1)"; D.c.fillRect(0, 0, 540, 960);
      c.save(); c.globalAlpha = 0.38 * dim; c.drawImage(D.cv, 0, 0, 1080, 1920); c.restore(); }
    c.save(); c.globalCompositeOperation = "screen"; c.drawImage(P.cv, 0, 0); c.restore();
    c.letterSpacing = "0px";
    S.person(c, 1);
  },
});
