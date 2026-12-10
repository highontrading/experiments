// Black Lacquer: glossy patent-black Didone letters across the chest with a hard specular highlight and a red rim light.
VFX.style({
  id: "rr-black-lacquer", name: "Black Lacquer", bg: "rouge-red", family: "material",
  fonts: ["Gloock"],
  desc: "Heavy high-contrast serif letters finished like black patent leather: deep gloss, a hard white highlight across the top and a blood-red rim light, set boldly across the speaker's chest.",
  use: "Fashion, beauty and nightlife reels that want a sleek, expensive, slightly dangerous mood.",
  needs: [],
  render(c, S) {
    const K = RR.C, lt = S.lt, a = RR.out(S);
    const pages = U.pages(S.words, { max: 3, chars: 16 });
    const pg = U.pageAt(pages, lt); if (!pg) return;
    const fontFn = s => U.font(s, "Gloock", 400);
    const fit = RR.fitLines(c, pg.words, 900, 2, 176, fontFn, 70);
    c.font = fontFn(fit.size);
    const cap = RR.cap(c), lh = fit.size * 0.96;
    const cy = U.clamp(S.body.y0 + S.body.h * 0.29, 640, 1200);
    const yTop = cy - (fit.lines.length - 1) * lh / 2 + cap / 2;
    c.textBaseline = "alphabetic";
    fit.lines.forEach((ln, li) => {
      const x0 = S.W / 2 - ln.width / 2, y = yTop + li * lh;
      ln.words.forEach(w => {
        if (!RR.on(w, lt)) return;
        const e = U.outBack(U.inv(w.t0 - 0.04, w.t0 + 0.22, lt), 1.3);
        const x = x0 + w.x;
        const L = U.layer("rr-lac", 1080, 520), g = L.c, oy = 400;
        g.font = fontFn(fit.size); g.textBaseline = "alphabetic";
        // body: deep gloss gradient
        const bg = g.createLinearGradient(0, oy - cap, 0, oy + fit.size * 0.2);
        bg.addColorStop(0, "#3a2a2c"); bg.addColorStop(0.42, "#0a0405"); bg.addColorStop(0.7, "#000"); bg.addColorStop(1, "#2a070c");
        g.fillStyle = bg; g.fillText(w.w, 40, oy);
        g.globalCompositeOperation = "source-atop";
        // hard specular band
        const sh = g.createLinearGradient(0, oy - cap, 0, oy - cap * 0.45);
        sh.addColorStop(0, "rgba(255,255,255,0.05)"); sh.addColorStop(0.3, "rgba(255,250,245,0.7)"); sh.addColorStop(0.42, "rgba(255,255,255,0.1)"); sh.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = sh; g.fillRect(0, 0, 1080, 520);
        // red rim from below
        const rr = g.createLinearGradient(0, oy - cap * 0.25, 0, oy + 8);
        rr.addColorStop(0, "rgba(200,16,46,0)"); rr.addColorStop(1, "rgba(220,30,60,0.75)");
        g.fillStyle = rr; g.fillRect(0, 0, 1080, 520);
        g.globalCompositeOperation = "source-over";
        c.save(); c.globalAlpha = a * U.clamp(e * 2);
        c.translate(x + w.width / 2, y); c.scale(U.lerp(0.9, 1, e), U.lerp(0.9, 1, e));
        c.shadowColor = "rgba(0,0,0,0.55)"; c.shadowBlur = 26; c.shadowOffsetY = 14;
        c.drawImage(L.cv, -w.width / 2 - 40, -oy);
        c.restore();
      });
    });
  },
});
