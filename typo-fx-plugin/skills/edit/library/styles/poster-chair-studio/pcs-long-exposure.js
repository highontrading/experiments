// Long Exposure: each word streaks in from the right like a long-exposure photograph of moving type, a smear of
// ghost copies that collapses into crisp heavy Didone; key words leave a lingering tomato trail.
VFX.style({
  id: "pcs-long-exposure", name: "Long Exposure", bg: "chair-studio", family: "reveal", collection: "poster",
  fonts: ["Rozha One", "Inter"],
  desc: "Each word streaks in from the right as a long-exposure smear of ghost copies that collapses into crisp heavy Didone, key words keeping a faint tomato trail.",
  use: "Fast, energetic lines; speed, momentum and 'moving forward' messages.",
  needs: ["cut"], assets: [PCS.TEX("grain.png")],
  render(c, S) {
    const C = PCS.C, ex = PCS.exit(S), hd = S.head;
    const fontAt = (w, s) => U.font(s, "Rozha One", 400);
    const zones = PCS.zonesAround(S, { top: 318, bandEnd: hd.y0 + hd.h * 0.05, colEnd: 1035, x0: 66, x1: 1014, gap: 28, bandAlign: "right" });
    const B = PCS.memo("lexp|" + S.text + "|" + PCS.zkey(zones), () => PCS.zoneFlow(c, S.words, zones, fontAt, { lhK: 0.98, gapK: 0.24, heroK: 1.5, max: 160, capK: 0.8, isHero: w => w.emph }));
    B.lines.forEach(ln => ln.words.forEach(w => {
      const p = U.inv(w.t0 - 0.1, w.t0 + 0.32, S.lt); if (p <= 0) return;
      const e = U.outExpo(p);
      const dist = 520 * (1 - e);
      c.save(); c.font = fontAt(w, ln.size);
      // smear: ghost copies behind the leading edge
      const n = 14;
      for (let k = n; k >= 1; k--) {
        const f = k / n, gx = dist + 380 * f * (1 - e * 0.85);
        c.globalAlpha = ex * (0.12 * (1 - f) + 0.02) * (w.emph ? 1.4 : 1) * (1 - e * 0.85);
        c.fillStyle = w.emph ? C.tomato : C.slateDp; c.fillText(w.w, w.x + gx, ln.y);
      }
      if (w.emph) { c.globalAlpha = ex * 0.18 * e; c.filter = "blur(6px)"; c.fillStyle = C.tomato; c.fillText(w.w, w.x + 26, ln.y); c.filter = "none"; }
      c.globalAlpha = ex * U.clamp(e * 1.2); c.fillStyle = w.emph ? C.tomato : C.ink; c.fillText(w.w, w.x + dist, ln.y);
      c.restore();
    }));
    S.person(c);
    PCS.meta(c, "1/4 S · ƒ/16 · ISO 50", 66, 1468, { size: 14, a: 0.55 * ex, sp: 3 });
    PCS.grain(c, S, 0.1);
  },
});
