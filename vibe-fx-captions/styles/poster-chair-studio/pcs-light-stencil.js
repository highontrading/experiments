// Light Stencil: the studio lights drop and the line is projected through a letter stencil, a warm keystoned
// beam of light falling across the seamless and the sitter. The type is made only of light.
VFX.style({
  id: "pcs-light-stencil", name: "Light Stencil", bg: "chair-studio", family: "inverse", collection: "poster",
  fonts: ["Anton", "Inter"],
  desc: "The studio goes dusky blue and each word is projected through a gobo stencil as warm light, falling across the backdrop and over the sitter himself.",
  use: "Moody, cinematic statements; night-time or 'spotlight on this' moments.",
  needs: [], assets: [PCS.TEX("grain.png")],
  render(c, S) {
    const C = PCS.C, ex = PCS.exit(S);
    const dim = U.smooth(0, 0.45, S.lt);
    // 1. lights down: dusky slate-blue night version of the frame
    const D = U.layer("pcs-gobo-d"); D.c.filter = "brightness(0.4) saturate(0.7)"; D.c.drawImage(S.footage, 0, 0); D.c.filter = "none";
    D.c.globalCompositeOperation = "multiply"; D.c.fillStyle = "rgba(58,90,140,0.55)"; D.c.fillRect(0, 0, S.W, S.H);
    const fall = D.c.createLinearGradient(0, 150, 0, 420); fall.addColorStop(0, "rgba(0,0,0,0.72)"); fall.addColorStop(1, "rgba(0,0,0,0)");
    D.c.globalCompositeOperation = "destination-out"; D.c.fillStyle = fall; D.c.fillRect(0, 0, S.W, 430);
    c.save(); c.globalAlpha = dim; c.drawImage(D.cv, 0, 0); c.restore();
    // 2. stencil mask: the whole line, big Anton caps, keystoned like a projector from the lower left
    const fontAt = (w, s) => U.font(s, "Anton", 400);
    const words = S.words.map(w => ({ ...w, w: w.w.toUpperCase() }));
    const B = PCS.memo("gobo|" + S.text, () => PCS.fitBlock(c, words, 900, 1080, fontAt, { gapK: 0.2, lhK: 0.98, max: 260, maxLines: 6 }));
    const M = U.layer("pcs-gobo-m");
    M.c.save();
    M.c.setTransform(1.02, -0.07, 0.05, 1.0, -10, 70);              // keystone / skew of an off-axis projector
    M.c.textBaseline = "alphabetic"; M.c.fillStyle = "#fff";
    const top = 360 + (1080 - B.height) * 0.3;
    B.lines.forEach((ln, li) => {
      const y = top + li * B.lh + B.size * 0.86, x0 = (S.W - ln.width) / 2;
      ln.words.forEach(w => {
        if (!PCS.on(w, S, 0.03)) return;
        const k = S.lt - w.t0;                                              // projector "click" flicker
        const fl = k < 0.12 ? (Math.floor(k * 60) % 2 ? 0.35 : 1) : 1;
        M.c.globalAlpha = fl; M.c.font = fontAt(w, B.size); M.c.fillText(w.w, x0 + w.x, y);
      });
    });
    M.c.restore();
    // soft penumbra
    const Mb = U.layer("pcs-gobo-b"); Mb.c.filter = "blur(3px)"; Mb.c.drawImage(M.cv, 0, 0);
    // 3. lit version of the frame (warm tungsten), masked by the stencil
    const Lt = U.layer("pcs-gobo-l");
    Lt.c.filter = "brightness(1.32) sepia(0.35) saturate(1.25)"; Lt.c.drawImage(S.footage, 0, 0); Lt.c.filter = "none";
    const g = Lt.c.createRadialGradient(380, 700, 60, 420, 800, 900);
    g.addColorStop(0, "rgba(255,226,170,0.35)"); g.addColorStop(1, "rgba(255,200,140,0)");
    Lt.c.globalCompositeOperation = "soft-light"; Lt.c.fillStyle = g; Lt.c.fillRect(0, 0, S.W, S.H);
    Lt.c.globalCompositeOperation = "destination-in"; Lt.c.drawImage(Mb.cv, 0, 0);
    c.save(); c.globalAlpha = ex; c.drawImage(Lt.cv, 0, 0);
    // faint bloom of the light
    c.globalCompositeOperation = "screen"; c.globalAlpha = 0.28 * ex; c.filter = "blur(22px)"; c.drawImage(Lt.cv, 0, 0); c.restore();
    PCS.meta(c, "GOBO 04 · 3200K · ƒ/2", 1008, 1470, { size: 14, a: 0.6 * dim * ex, sp: 3, align: "right", col: "#f1dcb4" });
    PCS.grain(c, S, 0.2);
  },
});
