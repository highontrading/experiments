// Rim Light: a warm amber backlight blooms around his silhouette, flaring on every word; the caption glows below.
VFX.style({
  id: "lr-rim-light", name: "Rim Light", bg: "living-room", family: "person",
  fonts: ["Newsreader"],
  desc: "A warm golden-hour rim light blooms around his silhouette and flares on every spoken word, while a soft italic caption sits below.",
  use: "Emotional, inspiring or intimate lines where the speaker should glow.",
  needs: ["cut"],
  render(c, S) {
    const out = LR.out(S);
    let flare = 0; S.words.forEach(w => { flare = Math.max(flare, U.pulse(S.lt, w.t0 - 0.03, 0.32)); });
    const base = U.smooth(0, 0.5, S.lt) * out;
    // dim the room slightly so the light reads
    c.fillStyle = `rgba(12,7,3,${0.3 * base})`; c.fillRect(0, 0, 1080, 1920);
    const m = S.matte;
    if (m) {
      const G = U.layer("lr-rim", 540, 960);
      G.c.filter = "blur(34px)"; G.c.drawImage(m, 0, 0, 540, 960); G.c.filter = "none";
      G.c.globalCompositeOperation = "source-in"; G.c.fillStyle = "rgb(255,160,70)"; G.c.fillRect(0, 0, 540, 960);
      const fade = G.c.createLinearGradient(0, 0, 0, 960); fade.addColorStop(0, "rgba(0,0,0,1)"); fade.addColorStop(0.5, "rgba(0,0,0,0.9)"); fade.addColorStop(0.72, "rgba(0,0,0,0)");
      G.c.globalCompositeOperation = "destination-in"; G.c.fillStyle = fade; G.c.fillRect(0, 0, 540, 960);
      c.save(); c.globalCompositeOperation = "screen"; c.globalAlpha = (0.7 + 0.3 * flare) * base;
      c.drawImage(G.cv, -30, -50, 1140, 2010);
      c.restore();
    }
    // halo behind the head
    LR.glow(c, S.head.cx, S.head.cy - S.head.h * 0.1, S.head.w * 2.2, "255,170,80", (0.35 + 0.35 * flare) * base, "screen");
    S.person(c);
    const pages = LR.pages(S.words, { max: 6, chars: 28 });
    const pg = LR.pageAt(pages, S.lt); if (!pg) return;
    const F = (s, w) => U.font(s, "Newsreader", w && w.emph ? 600 : 500, "italic");
    const L = LR.layout(c, pg.words, 900, 88, F, 2, 48);
    const lh = L.size * 1.12, y0 = 1410 - (L.lines.length - 1) * lh;
    L.lines.forEach((ln, li) => ln.words.forEach(w => {
      const k = U.inv(w.t0 - 0.05, w.t0 + 0.2, S.lt); if (k <= 0) return;
      c.save(); c.globalAlpha = out * k; c.font = F(L.size, w);
      c.shadowColor = "rgba(255,150,50,0.8)"; c.shadowBlur = 26;
      c.fillStyle = w.emph ? "#ffc574" : "#fff3df"; c.fillText(w.w, 540 - ln.width / 2 + w.x, y0 + li * lh + (1 - k) * 10); c.restore();
    }));
  },
});
