// Warp Press: warped, stretched editorial type. Lines of extra-wide grotesk are stretched to the full width and
// rippled by a travelling wave as each word lands, like a print pulled through a press, then settle flat.
VFX.style({
  id: "pcs-warp-press", name: "Warp Press", bg: "chair-studio", family: "kinetic", collection: "poster",
  fonts: ["Archivo", "Inter"],
  desc: "Extra-wide grotesk lines stretch edge to edge above and below the sitter's face and ripple with a travelling wave as each word lands, then settle flat like a fresh print.",
  use: "Energetic hooks, drops and transitions; fashion and music content.",
  needs: [], assets: [PCS.TEX("grain.png")],
  render(c, S) {
    const C = PCS.C, ex = PCS.exit(S), hd = S.head;
    const fam = "Archivo";
    const fontAt = (w, s) => `normal 900 expanded ${Math.round(s)}px "${fam}"`;
    const words = S.words.map(w => ({ ...w, w: w.w.toLowerCase() }));
    const zones = [{ x: 50, y: 300, w: 980, h: hd.y0 - 310, align: "left" }, { x: 50, y: hd.y1 + 24, w: 980, h: 1490 - hd.y1 - 24, align: "left" }];
    const B = PCS.memo("warp|" + S.text + "|" + PCS.zkey(zones), () => PCS.zoneFlow(c, words, zones, fontAt, { lhK: 0.86, gapK: 0.2, max: 150, capK: 0.76, sp: -3 }));
    const L = U.layer("pcs-warp");
    L.c.textBaseline = "alphabetic"; L.c.letterSpacing = "-3px";
    const lineMeta = [];
    B.lines.forEach((ln, li) => {
      // stretch each line to full width
      const sx = 980 / Math.max(1, ln.width);
      L.c.save(); L.c.translate(50, 0); L.c.scale(Math.min(sx, 1.6), 1);
      ln.words.forEach(w => {
        if (!PCS.on(w, S, 0.04)) return;
        L.c.font = fontAt(w, ln.size); L.c.fillStyle = w.emph ? C.cobalt : C.ink; L.c.fillText(w.w, w.x - 50, ln.y);
      });
      L.c.restore();
      lineMeta.push([ln.y - ln.size * 0.8, ln.size, ln]);
    });
    // slit warp: horizontal strips offset by a wave that is strong right after each word lands
    let energy = 0, lastT = -9;
    S.words.forEach(w => { if (S.lt >= w.t0) lastT = w.t0; });
    energy = Math.exp(-(S.lt - lastT) * 5) * (lastT > -9 ? 1 : 0);
    const strip = 6;
    c.save(); c.globalAlpha = ex;
    for (let y = 280; y < 1520; y += strip) {
      const off = Math.sin(y * 0.018 - S.lt * 14) * 26 * energy + Math.sin(y * 0.05 + S.t * 2) * 1.2;
      const sy = 1 + 0.25 * energy * Math.sin(y * 0.01 - S.lt * 9);
      c.drawImage(L.cv, 0, y, S.W, strip, off, y, S.W, strip * sy + 0.6);
    }
    c.restore();
    PCS.meta(c, "PRESS PROOF 1/1", 1010, 1500, { size: 13, a: 0.55 * ex, sp: 3, align: "right" });
    PCS.grain(c, S, 0.12);
  },
});
