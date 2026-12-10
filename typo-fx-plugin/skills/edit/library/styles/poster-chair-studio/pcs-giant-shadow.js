// Giant Shadow: an unseen giant sign hangs between the key light and the set; only its shadow is visible, the
// line cast as huge soft-edged letters across the cyclorama and over the sitter himself.
VFX.style({
  id: "pcs-giant-shadow", name: "Giant Shadow", bg: "chair-studio", family: "inverse", collection: "poster",
  fonts: ["Archivo Black", "Inter"],
  desc: "Only the shadow of a giant unseen sign is visible: the words fall as huge, soft-edged, keystoned shadow letters across the backdrop and across the sitter himself.",
  use: "Mysterious, dramatic or 'something is coming' lines; teasers.",
  needs: [], assets: [PCS.TEX("grain.png")],
  render(c, S) {
    const C = PCS.C, ex = PCS.exit(S);
    const fontAt = (w, s) => U.font(s, "Archivo Black", 400);
    const words = S.words.map(w => ({ ...w, w: w.w.toUpperCase() }));
    const B = PCS.memo("gshadow|" + S.text, () => PCS.fitBlock(c, words, 940, 1000, fontAt, { gapK: 0.22, lhK: 0.96, max: 230, maxLines: 6, sp: -2 }));
    const M = U.layer("pcs-gsh");
    M.c.save(); M.c.setTransform(1.08, 0.1, -0.12, 1.06, 10, -20);       // keystone: light from the upper left
    M.c.textBaseline = "alphabetic"; M.c.letterSpacing = "-2px";
    const top = 360 + (1000 - B.height) * 0.4;
    B.lines.forEach((ln, li) => {
      const y = top + li * B.lh + B.size * 0.8, x0 = (S.W - ln.width) / 2;
      ln.words.forEach(w => {
        const e = U.outCubic(PCS.inn(w, S, 0.45)); if (e <= 0) return;
        M.c.globalAlpha = U.clamp(e * 1.4); M.c.font = fontAt(w, B.size); M.c.fillStyle = "#000";
        M.c.fillText(w.w, x0 + w.x - (1 - e) * 80, y - (1 - e) * 60);        // swings into the beam
      });
    });
    M.c.restore();
    // penumbra: shadow edges soften with distance
    c.save(); c.globalAlpha = 0.5 * ex; c.globalCompositeOperation = "multiply"; c.filter = "blur(7px)";
    const T = U.layer("pcs-gsh-t"); T.c.drawImage(M.cv, 0, 0); T.c.globalCompositeOperation = "source-in"; T.c.fillStyle = "#24364a"; T.c.fillRect(0, 0, S.W, S.H);
    c.drawImage(T.cv, 0, 0); c.filter = "blur(2px)"; c.globalAlpha = 0.25 * ex; c.drawImage(T.cv, 0, 0); c.restore();
    // a hint of the key light: brighten the wall outside the shadow slightly
    c.save(); c.globalCompositeOperation = "soft-light"; c.globalAlpha = 0.25 * ex;
    const g = c.createRadialGradient(200, 300, 50, 300, 500, 1200); g.addColorStop(0, "rgba(255,244,220,1)"); g.addColorStop(1, "rgba(255,244,220,0)");
    c.fillStyle = g; c.fillRect(0, 0, S.W, S.H); c.restore();
    PCS.grain(c, S, 0.1);
  },
});
