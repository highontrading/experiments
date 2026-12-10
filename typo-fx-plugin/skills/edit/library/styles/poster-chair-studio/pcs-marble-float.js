// Marble Float: every word is a carved Carrara-marble sculpture in a heavy Didone, levitating in front of the
// seamless behind the sitter, gently bobbing, with a soft shadow on the wall below it.
VFX.style({
  id: "pcs-marble-float", name: "Marble Float", bg: "chair-studio", family: "material", collection: "poster",
  fonts: ["Abril Fatface", "Inter"],
  desc: "Words become carved white-marble letters in a heavy Didone that levitate in front of the backdrop behind the sitter, veined and polished, casting soft shadows on the wall.",
  use: "Luxury, timeless or 'museum-grade' statements; quotes that deserve to be set in stone.",
  needs: ["cut"], assets: [PCS.TEX("marble.jpg"), PCS.TEX("grain.png")],
  render(c, S) {
    const C = PCS.C, ex = PCS.exit(S), hd = S.head;
    // museum hall: the backdrop deepens to slate so the white stone reads
    const k = U.smooth(0, 0.5, S.lt);
    PCS.wash(c, S, "#71879a", "multiply", 0.75 * k * ex);
    const vg = c.createRadialGradient(380, 600, 100, 400, 700, 1100); vg.addColorStop(0, "rgba(255,250,240,0.25)"); vg.addColorStop(1, "rgba(255,250,240,0)");
    c.save(); c.globalAlpha = k * ex; c.globalCompositeOperation = "soft-light"; c.fillStyle = vg; c.fillRect(0, 0, S.W, S.H); c.restore();
    c.save(); c.globalAlpha = k * ex; PCS.occlude(c, S, PCS.CHAIR); c.restore();
    const fontAt = (w, s) => U.font(s, "Abril Fatface", 400);
    const zones = PCS.zonesAround(S, { top: 312, bandEnd: hd.y0 + hd.h * 0.08, colEnd: 1030, x0: 60, x1: 1020, gap: 30, bandAlign: "left" });
    const B = PCS.memo("marble|" + S.text + "|" + PCS.zkey(zones), () => PCS.zoneFlow(c, S.words, zones, fontAt, { lhK: 1.0, gapK: 0.24, heroK: 1.6, max: 220, capK: 0.82, isHero: w => w.emph }));
    const items = [];
    B.lines.forEach(ln => ln.words.forEach(w => items.push({ ln, w })));
    // shadows first (on the wall), then the stones
    const draw = (pass) => items.forEach(({ ln, w }) => {
      const e = U.outCubic(PCS.inn(w, S, 0.6, 0.08)); if (e <= 0) return;
      const T = PCS.textCanvas(w.w, fontAt(w, ln.size), { pad: 14 });
      const bob = Math.sin(S.t * 1.3 + w.i * 1.9) * 5;
      const rise = (1 - e) * 60;
      const x = w.x - T.ox, y = ln.y - T.base + bob + rise;
      if (pass === 0) {
        c.save(); c.globalAlpha = ex * e * 0.45; c.filter = `blur(${10 + (1 - e) * 10}px)`;
        c.drawImage(PCS.tint("mshadow|" + w.w + Math.round(ln.size), T.cv, "#16222e"), x + 26, y + 34 - bob * 0.5); c.restore();
      } else {
        const rel = PCS.relief(S, "marble|" + w.w + "|" + Math.round(ln.size) + "|" + w.i, T.cv, { bevel: Math.max(3, ln.size * 0.03), profile: "chisel", depth: 1.4, tex: "marble.jpg", texScale: 1.6, texOff: [w.i * 173, w.i * 91], amb: 0.78, diff: 0.4, spec: 0.5, shin: 30, ao: 0.08 });
        c.save(); c.globalAlpha = ex * U.clamp(e * 1.6); c.drawImage(rel, x, y); c.restore();
      }
    });
    draw(0); draw(1);
    S.person(c);
    const a = U.smooth(0.2, 0.7, S.lt) * ex;
    PCS.meta(c, "CARRARA MARBLE · HAND FINISHED · " + (S.words.length) + " PIECES", 1010, 1468, { size: 14, a: 0.6 * a, sp: 3, align: "right" });
    PCS.grain(c, S, 0.1);
  },
});
