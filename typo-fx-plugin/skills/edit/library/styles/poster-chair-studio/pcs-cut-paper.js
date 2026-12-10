// Cut Paper Wall: a sheet of butter-yellow paper covers the backdrop and each word is knife-cut out of it,
// revealing the pale studio behind. Cut edges show the paper's white core and throw a soft inner shadow.
VFX.style({
  id: "pcs-cut-paper", name: "Cut Paper Wall", bg: "chair-studio", family: "inverse", collection: "poster",
  fonts: ["Anton", "Inter"],
  desc: "Butter-yellow paper covers the studio wall and each spoken word is cut out of it as a window, showing the pale seamless behind with a crisp white paper edge and inner shadow.",
  use: "Bold, punchy statements and brand colour moments; anything that should feel crafted.",
  needs: ["cut"], assets: [PCS.TEX("paper.jpg"), PCS.TEX("grain.png")],
  render(c, S) {
    const C = PCS.C, ex = PCS.exit(S), hd = S.head;
    const fontAt = (w, s) => U.font(s, "Anton", 400);
    const words = S.words.map(w => ({ ...w, w: w.w.toUpperCase() }));
    const zones = PCS.zonesAround(S, { top: 318, bandEnd: hd.y0 + hd.h * 0.05, colEnd: 1060, x0: 62, x1: 1018, gap: 26, bandAlign: "left", right: true });
    const B = PCS.memo("cutp|" + S.text + "|" + PCS.zkey(zones), () => PCS.zoneFlow(c, words, zones, fontAt, { lhK: 0.95, gapK: 0.16, heroK: 1.5, max: 280, capK: 0.88, isHero: w => w.emph }));
    // hole mask
    const M = U.layer("pcs-cutp-m"); M.c.textBaseline = "alphabetic"; M.c.fillStyle = "#000";
    B.lines.forEach(ln => ln.words.forEach(w => {
      const e = U.outCubic(PCS.inn(w, S, 0.22, 0.04)); if (e <= 0) return;
      M.c.save(); M.c.font = fontAt(w, ln.size);
      // the knife reveals the cut left to right
      M.c.beginPath(); M.c.rect(w.x - 10, ln.y - ln.size, (w.width + 20) * e, ln.size * 1.3); M.c.clip();
      M.c.fillText(w.w, w.x, ln.y); M.c.restore();
    }));
    // paper sheet
    const P = U.layer("pcs-cutp-p");
    const slide = U.outCubic(U.inv(0, 0.4, S.lt));
    P.c.fillStyle = C.butter; P.c.fillRect(0, 0, S.W, S.H);
    const pat = PCS.pattern(P.c, S, "paper.jpg");
    if (pat) { P.c.globalCompositeOperation = "multiply"; P.c.fillStyle = pat; P.c.fillRect(0, 0, S.W, S.H); }
    // studio light falloff on the paper
    const g = P.c.createLinearGradient(0, 0, S.W, S.H); g.addColorStop(0, "rgba(255,255,255,0.18)"); g.addColorStop(1, "rgba(60,50,20,0.22)");
    P.c.globalCompositeOperation = "soft-light"; P.c.fillStyle = g; P.c.fillRect(0, 0, S.W, S.H);
    P.c.globalCompositeOperation = "destination-out"; P.c.drawImage(M.cv, 0, 0);
    // white paper core along the cut (offset toward the light)
    const E = U.layer("pcs-cutp-e"); E.c.drawImage(M.cv, -3, -3); E.c.globalCompositeOperation = "destination-out"; E.c.drawImage(M.cv, 0, 0);
    E.c.globalCompositeOperation = "source-in"; E.c.fillStyle = "#fffaf0"; E.c.fillRect(0, 0, S.W, S.H);
    // drop the paper onto the frame (slides down at the start), with its shadow inside the holes
    const oy = (1 - slide) * -S.H * 0.06;
    c.save(); c.globalAlpha = ex;
    const SH = U.layer("pcs-cutp-s"); SH.c.drawImage(P.cv, 0, 0); SH.c.globalCompositeOperation = "source-in"; SH.c.fillStyle = "rgba(20,30,40,1)"; SH.c.fillRect(0, 0, S.W, S.H);
    c.save(); c.globalAlpha = 0.45 * ex; c.filter = "blur(9px)"; c.drawImage(SH.cv, 12, 16 + oy); c.restore();
    c.globalAlpha = ex * U.clamp(slide * 1.5);
    c.drawImage(P.cv, 0, oy); c.drawImage(E.cv, 0, oy);
    c.restore();
    c.save(); c.globalAlpha = ex; PCS.occlude(c, S, PCS.CHAIR); c.restore();
    S.person(c);
    PCS.meta(c, "PAPER 300 GSM · BUTTER", 1010, 1468, { size: 14, a: 0.6 * ex * slide, sp: 3, align: "right" });
    PCS.grain(c, S, 0.1);
  },
});
