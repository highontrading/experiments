// Pleated Paper: tall letters folded from accordion-pleated paper stand off the wall behind the sitter; every
// pleat catches the soft key light, so the letters read as real folded paper with a crisp shadow.
VFX.style({
  id: "pcs-pleated-paper", name: "Pleated Paper", bg: "chair-studio", family: "material", collection: "poster",
  fonts: ["Oswald", "Inter"],
  desc: "Tall letters folded from accordion-pleated paper stand off the wall behind the sitter, every pleat catching the light, the key word in tomato paper.",
  use: "Crafty, design-led and tactile messages; studios, makers and brands.",
  needs: ["cut"], assets: [PCS.TEX("paper.jpg"), PCS.TEX("grain.png")],
  render(c, S) {
    const C = PCS.C, ex = PCS.exit(S), hd = S.head;
    const fontAt = (w, s) => U.font(s, "Oswald", 700);
    const words = S.words.map(w => ({ ...w, w: w.w.toUpperCase() }));
    const zones = PCS.zonesAround(S, { top: 316, bandEnd: hd.y0 + hd.h * 0.08, colEnd: 1040, x0: 62, x1: 1018, gap: 26, bandAlign: "left" });
    const B = PCS.memo("pleat|" + S.text + "|" + PCS.zkey(zones), () => PCS.zoneFlow(c, words, zones, fontAt, { lhK: 1.02, gapK: 0.2, heroK: 1.4, max: 230, capK: 0.86, isHero: w => w.emph }));
    B.lines.forEach(ln => ln.words.forEach(w => {
      const p = U.inv(w.t0 - 0.06, w.t0 + 0.45, S.lt); if (p <= 0) return;
      const e = U.outBack(p, 1.2);
      const T = PCS.textCanvas(w.w, fontAt(w, ln.size), { pad: 12 });
      const period = Math.max(18, ln.size * 0.17);
      const col = w.emph ? [232, 76, 52] : [70, 92, 112];
      const pl = PCS.relief(S, "pleat|" + w.w + "|" + Math.round(ln.size) + "|" + w.emph, T.cv, {
        bevel: 3, profile: "flat", depth: 1, color: col, tex: "paper.jpg", texMul: 0.4, amb: 0.62, diff: 0.5, light: [-0.75, -0.3, 0.55],
        hmod: (H, wd, ht) => { for (let y = 0; y < ht; y++) for (let x = 0; x < wd; x++) { const i = y * wd + x; if (H[i] <= 0) continue; const t = ((x + y * 0.18) % period) / period; H[i] += (t < 0.5 ? t : 1 - t) * 2.6; } },
      });
      const X = w.x - T.ox, Y = ln.y - T.base;
      // accordion opens horizontally from the left edge
      c.save(); c.globalAlpha = ex * U.clamp(p * 2);
      c.save(); c.globalAlpha *= 0.4; c.filter = "blur(7px)"; c.drawImage(PCS.tint("plsh|" + w.w + Math.round(ln.size), T.cv, "#1d2c3a"), X + 14, Y + 16); c.restore();
      c.translate(X, Y); c.scale(Math.max(0.05, e), 1); c.drawImage(pl, 0, 0);
      c.restore();
    }));
    S.person(c);
    PCS.grain(c, S, 0.1);
  },
});
