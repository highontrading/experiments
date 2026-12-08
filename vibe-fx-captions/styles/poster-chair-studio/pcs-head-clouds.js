// Head In The Clouds: the pale backdrop turns into a soft sky and every word condenses out of the air as a
// billowy cumulus letter, floating behind the sitter's head.
VFX.style({
  id: "pcs-head-clouds", name: "Head In Clouds", bg: "chair-studio", family: "material", collection: "poster",
  fonts: ["Fredoka", "Instrument Serif", "Inter"],
  desc: "The backdrop warms into a pale sky and each word condenses out of the air as a soft, sunlit cumulus cloud letter behind the sitter's head.",
  use: "Dreamy, aspirational lines: ideas, ambitions, 'head in the clouds' moments.",
  needs: ["cut"], assets: [PCS.TEX("cloudnoise.jpg"), PCS.TEX("grain.png")],
  render(c, S) {
    const C = PCS.C, ex = PCS.exit(S), hd = S.head, E = PCS.edge(S);
    // sky: cobalt-tinted gradient over the backdrop, strongest at the top
    const skyA = U.smooth(0, 0.6, S.lt);
    const g = c.createLinearGradient(0, 0, 0, S.H);
    g.addColorStop(0, "rgba(40,105,205,1)"); g.addColorStop(0.5, "rgba(95,150,220,0.85)"); g.addColorStop(1, "rgba(160,195,235,0.5)");
    c.save(); c.globalAlpha = skyA; c.globalCompositeOperation = "soft-light"; c.fillStyle = g; c.fillRect(0, 0, S.W, S.H);
    c.globalCompositeOperation = "multiply"; c.globalAlpha = skyA * 0.55; c.fillRect(0, 0, S.W, S.H); c.restore();
    // layout: band over the head, then a column beside the torso
    const fam = "Fredoka", fontAt = (w, s) => U.font(s, fam, 700);
    const words = S.words.map(w => ({ ...w, w: P2(w.w) }));
        const zones = PCS.zonesAround(S, { top: 300, bandEnd: hd.y0 + hd.h * 0.6, colEnd: 1040, x0: 50, x1: 1030, gap: 10 });
    const B = PCS.memo("clouds|" + S.text + "|" + PCS.zkey(zones), () => PCS.zoneFlow(c, words, zones, fontAt, { lhK: 0.92, gapK: 0.3, heroK: 1.7, max: 240, capK: 0.8, sp: 10, isHero: w => w.emph }));
    const drawWord = (ln, w) => {
      const e = U.outCubic(PCS.inn(w, S, 0.7, 0.1)); if (e <= 0) return;
      const pad = Math.round(ln.size * 0.35);
      const T = PCS.textCanvas(w.w, fontAt(w, ln.size), { pad, sp: 12 });
      const cl = PCS.cloud(S, w.w + "|" + Math.round(ln.size), T.cv, { size: ln.size, seed: w.i + 1, puff: Math.min(0.05, 9 / ln.size), rough: 1.0, lo: 0.4, hi: 0.6, k: 14, noiseScale: 1.3, shadowCol: [128, 150, 182] });
      const dx = Math.sin(S.t * 0.35 + w.i * 1.7) * 6, dy = Math.cos(S.t * 0.3 + w.i) * 4;
      const sc = 0.9 + 0.1 * e;
      c.save(); c.globalAlpha = ex * U.clamp(e * 1.4);
      if (e < 1) c.filter = `blur(${((1 - e) * 14).toFixed(1)}px)`;
      const cx = w.x + w.width / 2 + dx, cy = ln.y - ln.size * 0.35 + dy;
      c.translate(cx, cy); c.scale(sc, sc);
      c.drawImage(cl, -T.ox - w.width / 2, -T.base + ln.size * 0.35);
      c.restore();
    };
    B.lines.forEach(ln => ln.words.forEach(w => drawWord(ln, w)));
    c.save(); c.globalAlpha = skyA; PCS.occlude(c, S); c.restore();
    S.person(c);
    // tiny caption meta, like a travel poster
    const a = U.smooth(0.2, 0.8, S.lt) * ex;
    PCS.meta(c, "CUMULUS / 2,400 M / FORECAST: CLEAR", 1010, 1460, { size: 14, a: 0.6 * a, sp: 3, align: "right", col: C.slateDp });
    PCS.grain(c, S, 0.1);
    function P2(s) { return s; }
  },
});
