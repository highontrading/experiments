// Blackout: the studio wall drops to deep graphite while the sitter stays lit like a fashion cut-out, and the
// line rises behind him in tall, thin, high-fashion capitals in warm white with a tomato key word.
VFX.style({
  id: "pcs-blackout", name: "Blackout", bg: "chair-studio", family: "inverse", collection: "poster",
  fonts: ["Italiana", "Inter"],
  desc: "The pale studio flips to deep graphite while the sitter stays lit, and the line rises behind him in tall, thin, warm-white fashion capitals with a tomato key word.",
  use: "Luxury, fashion and night-mode statements; dramatic reveals.",
  needs: ["cut"], assets: [PCS.TEX("grain.png")],
  render(c, S) {
    const C = PCS.C, ex = PCS.exit(S), hd = S.head;
    const k = U.inOut(U.inv(0, 0.45, S.lt));
    // dark set: keep the backdrop's own tonal texture, multiplied way down
    // the top of the cyc still catches the overhead light (keeps the label legible), falling to black
    const D = U.layer("pcs-black"); D.c.filter = "brightness(0.2) contrast(1.4) saturate(0.6)"; D.c.drawImage(S.footage, 0, 0); D.c.filter = "none";
    const fall = D.c.createLinearGradient(0, 150, 0, 430); fall.addColorStop(0, "rgba(0,0,0,0.78)"); fall.addColorStop(1, "rgba(0,0,0,0)");
    const g = D.c.createRadialGradient(560, 860, 120, 560, 960, 1100); g.addColorStop(0, "rgba(60,72,84,0.3)"); g.addColorStop(1, "rgba(8,10,12,0.55)");
    D.c.fillStyle = g; D.c.fillRect(0, 0, S.W, S.H);
    D.c.globalCompositeOperation = "destination-out"; D.c.fillStyle = fall; D.c.fillRect(0, 0, S.W, 440);
    c.save(); c.globalAlpha = k; c.drawImage(D.cv, 0, 0); c.restore();
    const fontAt = (w, s) => U.font(s, "Italiana", 400);
    const words = S.words.map(w => ({ ...w, w: w.w.toUpperCase() }));
    const zones = PCS.zonesAround(S, { top: 318, bandEnd: hd.y0 + hd.h * 0.1, colEnd: 1040, x0: 60, x1: 1020, gap: 24, bandAlign: "center", right: true });
    const B = PCS.memo("black|" + S.text + "|" + PCS.zkey(zones), () => PCS.zoneFlow(c, words, zones, fontAt, { lhK: 0.98, gapK: 0.26, heroK: 1.5, max: 200, capK: 0.8, sp: 4, isHero: w => w.emph }));
    B.lines.forEach(ln => ln.words.forEach(w => {
      const e = U.outCubic(PCS.inn(w, S, 0.55)); if (e <= 0) return;
      c.save(); c.globalAlpha = ex * e; c.font = fontAt(w, ln.size); c.letterSpacing = "4px"; c.fillStyle = w.emph ? C.tomato : "#f4ede1";
      c.shadowColor = w.emph ? "rgba(232,69,44,0.4)" : "rgba(255,240,220,0.25)"; c.shadowBlur = 18;
      c.fillText(w.w, w.x, ln.y + (1 - e) * 24); c.restore();
    }));
    c.save(); c.globalAlpha = k; PCS.occlude(c, S, PCS.CHAIR); c.restore();
    // rim light on the cut-out
    S.person(c);
    c.save(); c.globalAlpha = 0.16 * k * ex; c.globalCompositeOperation = "screen"; c.filter = "blur(8px)"; c.drawImage(S.personCanvas, -6, -4); c.restore();
    S.person(c, k);
    PCS.meta(c, "AUTUMN / WINTER — LOOK " + (12 + S.index), 1010, 1470, { size: 13, a: 0.65 * ex * k, sp: 3, align: "right", col: "#e8e0d2" });
    PCS.grain(c, S, 0.22);
  },
});
