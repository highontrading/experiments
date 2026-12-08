// Painted Cyc: the line is roller-painted straight onto the studio seamless behind the sitter, tall condensed
// capitals in graphite with the key word in tomato; streaky coverage, rough edges and a few drips.
VFX.style({
  id: "pcs-painted-cyc", name: "Painted Cyc", bg: "chair-studio", family: "material", collection: "poster",
  fonts: ["Anton", "Caveat", "Inter"],
  desc: "Each word is roller-painted onto the studio backdrop behind the sitter in tall condensed capitals, streaky and dripping, the key word in tomato paint.",
  use: "Raw, handmade statements; behind-the-scenes, studio and creative-process content.",
  needs: ["cut"], assets: [PCS.TEX("roller.jpg"), PCS.TEX("grunge.jpg"), PCS.TEX("grain.png")],
  render(c, S) {
    const C = PCS.C, ex = PCS.exit(S), hd = S.head;
    const fontAt = (w, s) => U.font(s, "Anton", 400);
    const words = S.words.map(w => ({ ...w, w: w.w.toUpperCase() }));
    const zones = PCS.zonesAround(S, { top: 305, bandEnd: hd.y0 + hd.h * 0.08, colEnd: 1040, right: false, x0: 58, x1: 1022, gap: 18, bandAlign: "left" });
    const B = PCS.memo("mural|" + S.text + "|" + PCS.zkey(zones), () => PCS.zoneFlow(c, words, zones, fontAt, { lhK: 0.98, gapK: 0.18, heroK: 1.45, max: 260, capK: 0.9, isHero: w => w.emph }));
    B.lines.forEach(ln => ln.words.forEach(w => {
      const p = U.inv(w.t0 - 0.06, w.t0 + 0.32, S.lt); if (p <= 0) return;
      const T = PCS.textCanvas(w.w, fontAt(w, ln.size), { pad: 30 });
      const col = w.emph ? C.tomato : "#262c31";
      const pt = PCS.paint(S, w.w + "|" + Math.round(ln.size), T.cv, { color: PCS.rgb(col), seed: w.i + 3, drips: w.emph ? 4 : 2, edge: 2.5, rough: 0.55, cover: w.emph ? 1 : 0.95 });
      // roller pass: reveal top -> bottom like a vertical stroke
      const x = w.x - T.ox, y = ln.y - T.base;
      c.save(); c.beginPath(); c.rect(x, y, T.w, T.h * U.outCubic(p)); c.clip();
      c.globalAlpha = ex * 0.96; c.globalCompositeOperation = "multiply"; c.drawImage(pt, x, y);
      c.restore();
    }));
    S.person(c);
    // a handwritten note and arrow pointing at the painter
    const last = S.words[S.words.length - 1], a = U.inv(last.t1 - 0.1, last.t1 + 0.5, S.lt);
    if (a > 0) {
      const x0 = PCS.x(S, 905), y0 = PCS.y(S, 1150);
      c.save(); c.globalAlpha = ex; c.fillStyle = C.ink; c.font = U.font(40, "Caveat", 600); c.textAlign = "center";
      c.globalAlpha = ex * U.clamp(a * 2); c.fillText("still wet!", x0, y0); c.restore();
      const pts = PCS.arrowPts(x0 - 10, y0 + 14, x0 - 50, y0 + 120, -0.3, 4);
      PCS.strokePts(c, pts, a, { w: 3.5, col: C.ink, a: ex }); PCS.arrowHead(c, pts, a, { w: 3.5, col: C.ink, size: 16 });
    }
    PCS.grain(c, S, 0.1);
  },
});
