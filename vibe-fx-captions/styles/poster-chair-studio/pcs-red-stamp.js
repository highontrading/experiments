// Red Stamp: the line types out in a typewriter face on the wall and every key word is slammed on top as a
// worn tomato rubber stamp, rotated and inky, the frame giving a tiny shake on impact.
VFX.style({
  id: "pcs-red-stamp", name: "Red Stamp", bg: "chair-studio", family: "emphasis", collection: "poster",
  fonts: ["Special Elite", "Archivo Black", "Inter"],
  desc: "The line types out in a worn typewriter face and each key word is slammed over it as an inky tomato rubber stamp, the frame jolting on impact.",
  use: "Approvals, verdicts, myths busted and 'officially' moments.",
  needs: ["cut"], assets: [PCS.TEX("grunge.jpg"), PCS.TEX("grain.png")],
  render(c, S) {
    const C = PCS.C, ex = PCS.exit(S), hd = S.head, hero = PCS.heroSet(S);
    // impact shake
    let shake = 0; S.words.forEach(w => { if (hero.has(w.i)) shake += U.pulse(S.lt, w.t0, 0.12); });
    if (shake > 0) { c.save(); c.drawImage(S.footage, Math.sin(S.lt * 90) * 5 * shake, Math.cos(S.lt * 70) * 4 * shake); c.restore(); }
    const fontAt = (w, s) => U.font(s, "Special Elite", 400);
    const zones = PCS.zonesAround(S, { top: 340, bandEnd: hd.y0 + hd.h * 0.05, colEnd: 1030, x0: 70, x1: 1010, gap: 30, bandAlign: "left" });
    const B = PCS.memo("stamp|" + S.text + "|" + PCS.zkey(zones), () => PCS.zoneFlow(c, S.words, zones, fontAt, { lhK: 1.2, gapK: 0.3, max: 74, capK: 0.8 }));
    const stamps = [];
    B.lines.forEach(ln => ln.words.forEach(w => {
      // typewriter: letters appear one by one across the word's duration
      const n = w.w.length, k = Math.floor(U.clamp((S.lt - w.t0 + 0.04) / Math.max(0.12, (w.t1 - w.t0) * 0.8)) * n + (S.lt >= w.t0 - 0.04 ? 1 : 0));
      if (k <= 0) return;
      c.save(); c.globalAlpha = ex * 0.9; c.font = fontAt(w, ln.size); c.fillStyle = C.ink; c.fillText(w.w.slice(0, Math.min(n, k)), w.x, ln.y); c.restore();
      if (hero.has(w.i)) stamps.push({ w, x: w.x + w.width / 2, y: ln.y - ln.size * 0.35, size: ln.size });
    }));
    S.person(c);
    // stamps on top of everything
    stamps.forEach(({ w, x, y, size }, k) => {
      const t = S.lt - w.t0; if (t < -0.02) return;
      const slam = 1 + 1.4 * (1 - U.outCubic(U.clamp(t / 0.12)));
      const word = PCS.clean(PCS.strip(w.w)).toUpperCase();
      const fs = Math.min(150, Math.max(90, size * 1.5));
      const art = PCS.memo("stampart|" + word + "|" + fs, () => {
        const m = PCS.canvas(4, 4).getContext("2d"); m.font = U.font(fs, "Archivo Black", 400); const tw = m.measureText(word).width;
        const W = tw + 90, H = fs * 1.05 + 70, cv = PCS.canvas(W, H), x2 = cv.getContext("2d");
        x2.strokeStyle = "#000"; x2.lineWidth = 9; U.rr(x2, 10, 10, W - 20, H - 20, 14); x2.stroke();
        x2.lineWidth = 3; U.rr(x2, 24, 24, W - 48, H - 48, 8); x2.stroke();
        x2.font = U.font(fs, "Archivo Black", 400); x2.textAlign = "center"; x2.textBaseline = "middle"; x2.fillText(word, W / 2, H / 2 + fs * 0.05);
        return PCS.paint(S, "stamp|" + word + fs, cv, { color: PCS.rgb(C.tomato), tex: "grunge.jpg", rough: 0.9, edge: 1.2, drips: 0, cover: 1.05, seed: word.length });
      });
      const rot = U.rnd(w.i * 3.3 + 1, -0.16, 0.12);
      c.save(); c.globalAlpha = ex * U.clamp(t / 0.06) * 0.92; c.globalCompositeOperation = "multiply";
      c.translate(U.clamp(x, art.width / 2 * 0.8, S.W - art.width / 2 * 0.8), y); c.rotate(rot); c.scale(slam * 0.8, slam * 0.8);
      c.drawImage(art, -art.width / 2, -art.height / 2); c.restore();
    });
    PCS.grain(c, S, 0.1);
  },
});
