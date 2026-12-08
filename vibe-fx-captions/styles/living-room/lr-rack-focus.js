// Rack Focus: the foreground of the shot drops out of focus while each word pulls sharp, like a focus puller racking.
VFX.style({
  id: "lr-rack-focus", name: "Rack Focus", bg: "living-room", family: "reveal",
  fonts: ["Playfair Display"],
  desc: "The lower half of the shot melts into lens blur and lamp bokeh while each word racks from soft to pin-sharp.",
  use: "Cinematic beats and big statements where the words should feel like they were shot on a lens.",
  needs: [],
  render(c, S) {
    const pages = LR.pages(S.words, { max: 5, chars: 22 });
    const pg = LR.pageAt(pages, S.lt); if (!pg) return;
    const out = LR.out(S);
    const foc = U.inOut(U.inv(0.0, 0.5, S.lt)) * (1 - U.inOut(S.outP));
    // defocused foreground (feathered from y 820 down)
    if (foc > 0.01) {
      const B = U.layer("lr-rack", 540, 960);
      B.c.filter = `blur(${(7 * foc).toFixed(1)}px)`; B.c.drawImage(S.footage, 0, 0, 540, 960); B.c.filter = "none";
      B.c.globalCompositeOperation = "destination-in";
      const g = B.c.createLinearGradient(0, 380, 0, 530); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,1)");
      B.c.fillStyle = g; B.c.fillRect(0, 0, 540, 960);
      c.drawImage(B.cv, 0, 0, 1080, 1920);
      c.fillStyle = `rgba(16,10,6,${0.32 * foc})`; c.fillRect(0, 1000, 1080, 920);
      // bokeh discs
      c.save(); c.globalCompositeOperation = "screen";
      for (let i = 0; i < 6; i++) {
        const x = 90 + U.hash(i * 3.1) * 900, y = 1080 + U.hash(i * 5.7) * 420 + Math.sin(S.t * 0.4 + i) * 10, r = 30 + U.hash(i * 7.3) * 60;
        const a = (0.05 + U.hash(i * 1.9) * 0.06) * foc;
        const g2 = c.createRadialGradient(x, y, r * 0.6, x, y, r);
        g2.addColorStop(0, `rgba(255,180,100,${a})`); g2.addColorStop(0.9, `rgba(255,170,90,${a * 1.4})`); g2.addColorStop(1, "rgba(255,170,90,0)");
        c.fillStyle = g2; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
      }
      c.restore();
    }
    const F = (s, w) => U.font(s, "Playfair Display", w && w.emph ? 600 : 500, w && w.emph ? "italic" : "normal");
    const L = LR.layout(c, pg.words, 880, 118, F, 2, 60);
    const lh = L.size * 1.12, cy = 1260, y0 = cy - (L.lines.length - 1) * lh / 2 + L.size * 0.34;
    L.lines.forEach((ln, li) => {
      const x0 = 540 - ln.width / 2, y = y0 + li * lh;
      ln.words.forEach(w => {
        const k = U.inv(w.t0 - 0.08, w.t0 + 0.42, S.lt); if (k <= 0) return;
        const e = U.inOut(k);
        const bl = (1 - e) * 22 + (1 - out) * 16;
        c.save(); c.font = F(L.size, w); c.textAlign = "center";
        if (bl > 0.3) c.filter = `blur(${bl.toFixed(1)}px)`;
        c.globalAlpha = U.clamp(k * 3) * out;
        const cx = x0 + w.x + w.width / 2; c.translate(cx, y); const sc = 1 + (1 - e) * 0.12; c.scale(sc, sc);
        LR.shadow(c, 24, 0.55, 2);
        c.fillStyle = w.emph ? "#ffcf8f" : LR.C.cream; c.fillText(w.w, 0, 0);
        c.restore();
      });
    });
  },
});
