// Gold Leaf: the line sets in a refined italic serif and every key word is gilded in real-looking gold leaf,
// raised and burnished, with flaked edges and a slow light sweep across the metal.
VFX.style({
  id: "pcs-gold-leaf", name: "Gold Leaf", bg: "chair-studio", family: "emphasis", collection: "poster",
  fonts: ["Cormorant Garamond", "Inter"],
  desc: "The line sets in refined graphite serif and each key word is gilded in raised, burnished gold leaf with flaked edges and a slow light sweep across the metal.",
  use: "Premium offers, milestones and anything worth its weight in gold.",
  needs: ["cut"], assets: [PCS.TEX("grunge.jpg"), PCS.TEX("grain.png")],
  render(c, S) {
    const C = PCS.C, ex = PCS.exit(S), hd = S.head, hero = PCS.heroSet(S);
    const fontAt = (w, s) => hero.has(w.i) ? U.font(s, "Cormorant Garamond", 700, "italic") : U.font(s, "Cormorant Garamond", 500, "italic");
    const zones = PCS.zonesAround(S, { top: 322, bandEnd: hd.y0 + hd.h * 0.05, colEnd: 1035, x0: 70, x1: 1012, gap: 30, bandAlign: "right" });
    const B = PCS.memo("gold|" + S.text + "|" + PCS.zkey(zones), () => PCS.zoneFlow(c, S.words, zones, fontAt, { lhK: 0.98, gapK: 0.24, heroK: 3, max: 140, capK: 0.78, isHero: w => hero.has(w.i) }));
    B.lines.forEach(ln => ln.words.forEach(w => {
      const a = U.outCubic(PCS.inn(w, S, hero.has(w.i) ? 0.6 : 0.35)); if (a <= 0) return;
      if (!hero.has(w.i)) { c.save(); c.globalAlpha = ex * a; c.font = fontAt(w, ln.size); c.fillStyle = C.ink; c.fillText(w.w, w.x, ln.y + (1 - a) * 12); c.restore(); return; }
      const T = PCS.textCanvas(w.w, fontAt(w, ln.size), { pad: 20 });
      const gold = PCS.relief(S, "gold|" + w.w + "|" + Math.round(ln.size), T.cv, { bevel: Math.max(3, ln.size * 0.03), profile: "round", depth: 2.2, color: [214, 168, 72], tex: "grunge.jpg", texMul: 0.28, texScale: 1.4, amb: 0.42, diff: 0.75, spec: 0.9, shin: 18, light: [-0.6, -0.7, 0.45] });
      const X = w.x - T.ox, Y = ln.y - T.base;
      c.save(); c.globalAlpha = ex * U.clamp(a * 1.5);
      // soft shadow under the raised leaf
      c.save(); c.globalAlpha *= 0.35; c.filter = "blur(5px)"; c.drawImage(PCS.tint("gsh|" + w.w + Math.round(ln.size), T.cv, "#2a2010"), X + 5, Y + 7); c.restore();
      c.drawImage(gold, X, Y);
      // light sweep across the metal (clipped to the glyphs)
      const L = U.layer("pcs-gold-sw", T.w, T.h); L.c.drawImage(T.cv, 0, 0); L.c.globalCompositeOperation = "source-in";
      const sx = ((S.t * 0.35 + w.i * 0.3) % 1.6 - 0.3) * T.w * 1.4;
      const g = L.c.createLinearGradient(sx - 120, 0, sx + 120, T.h); g.addColorStop(0, "rgba(255,240,200,0)"); g.addColorStop(0.5, "rgba(255,246,215,0.75)"); g.addColorStop(1, "rgba(255,240,200,0)");
      L.c.fillStyle = g; L.c.fillRect(0, 0, T.w, T.h);
      c.globalCompositeOperation = "screen"; c.drawImage(L.cv, X, Y);
      c.restore();
    }));
    S.person(c);
    PCS.meta(c, "23.5 CARAT · HAND GILDED", 1010, 1468, { size: 14, a: 0.55 * ex, sp: 3, align: "right" });
    PCS.grain(c, S, 0.1);
  },
});
