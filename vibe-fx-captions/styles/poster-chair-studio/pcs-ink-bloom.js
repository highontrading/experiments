// Ink Bloom: each word blooms onto the seamless like cobalt ink dropped onto wet paper: it spreads from a soft
// stain into crisp serif letters with darker pooled edges, the key word in a second, denser drop.
VFX.style({
  id: "pcs-ink-bloom", name: "Ink Bloom", bg: "chair-studio", family: "reveal", collection: "poster",
  fonts: ["Gloock", "Inter"],
  desc: "Words bloom onto the studio wall like cobalt ink on wet paper, spreading from a soft stain into crisp serif letters with darker pooled edges.",
  use: "Poetic, emotional and reflective lines; art, writing and craft content.",
  needs: ["cut"], assets: [PCS.TEX("grunge.jpg"), PCS.TEX("grain.png")],
  render(c, S) {
    const C = PCS.C, ex = PCS.exit(S), hd = S.head;
    const fontAt = (w, s) => U.font(s, "Gloock", 400);
    const zones = PCS.zonesAround(S, { top: 322, bandEnd: hd.y0 + hd.h * 0.05, colEnd: 1035, x0: 64, x1: 1016, gap: 28, bandAlign: "left" });
    const B = PCS.memo("ink|" + S.text + "|" + PCS.zkey(zones), () => PCS.zoneFlow(c, S.words, zones, fontAt, { lhK: 1.0, gapK: 0.24, heroK: 1.5, max: 170, capK: 0.8, isHero: w => w.emph }));
    B.lines.forEach(ln => ln.words.forEach(w => {
      const p = U.inv(w.t0 - 0.06, w.t0 + 0.7, S.lt); if (p <= 0) return;
      const e = U.outCubic(p);
      const T = PCS.textCanvas(w.w, fontAt(w, ln.size), { pad: 40 });
      const col = w.emph ? [24, 40, 150] : [38, 66, 180];
      const ink = PCS.memo("inkb|" + w.w + "|" + Math.round(ln.size) + "|" + w.emph, () => {
        const cv = PCS.canvas(T.w, T.h), x = cv.getContext("2d");
        // pooled edge: full mask, lighter interior
        x.drawImage(T.cv, 0, 0); x.globalCompositeOperation = "source-in"; x.fillStyle = `rgb(${col})`; x.fillRect(0, 0, T.w, T.h);
        const inner = PCS.canvas(T.w, T.h), ix = inner.getContext("2d"); ix.filter = "blur(3px)"; ix.drawImage(T.cv, 0, 0);
        ix.filter = "none"; ix.globalCompositeOperation = "source-in"; ix.fillStyle = "rgba(255,255,255,0.32)"; ix.fillRect(0, 0, T.w, T.h);
        x.globalCompositeOperation = "source-atop"; x.drawImage(inner, 0, 0);
        const gr = PCS.pattern(x, S, "grunge.jpg"); if (gr) { x.globalCompositeOperation = "destination-out"; x.globalAlpha = 0.18; x.fillStyle = gr; x.fillRect(0, 0, T.w, T.h); }
        return cv;
      });
      const X = w.x - T.ox, Y = ln.y - T.base;
      c.save(); c.globalAlpha = ex; c.globalCompositeOperation = "multiply";
      // spreading stain halo
      c.save(); c.globalAlpha = ex * 0.35 * (1 - e * 0.6); c.filter = `blur(${(4 + 18 * (1 - e)).toFixed(1)}px)`; c.drawImage(PCS.tint("inkh|" + w.w + Math.round(ln.size), T.cv, `rgb(${col})`), X, Y); c.restore();
      // letters sharpen in
      if (e < 1) c.filter = `blur(${((1 - e) * 9).toFixed(1)}px)`;
      c.globalAlpha = ex * U.clamp(e * 1.4);
      const sc = 1.04 - 0.04 * e; c.translate(X + T.w / 2, Y + T.h / 2); c.scale(sc, sc); c.drawImage(ink, -T.w / 2, -T.h / 2);
      c.restore();
    }));
    S.person(c);
    PCS.grain(c, S, 0.1);
  },
});
