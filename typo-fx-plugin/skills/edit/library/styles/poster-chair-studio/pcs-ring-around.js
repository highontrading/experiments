// Ring Around: a cobalt satin ribbon circles the sitter and his chair in perspective, half behind him and half
// in front, and the spoken words are printed along it, turning so each new word swings round to the front.
VFX.style({
  id: "pcs-ring-around", name: "Ring Around", bg: "chair-studio", family: "kinetic", collection: "poster",
  fonts: ["Unbounded", "Inter"],
  desc: "A cobalt ribbon ring wraps around the sitter in perspective, passing behind and in front of him; words print along it and the ring turns so each new word swings to the front.",
  use: "Brand lines, mantras and anything that should feel like it orbits you.",
  needs: ["cut"], assets: [PCS.TEX("grain.png")],
  render(c, S) {
    const C = PCS.C, ex = PCS.exit(S), z = S.zoom;
    const [cx, cy] = S.map(470, 1060);
    const R = 455 * z, k = 0.25, band = 74 * z;
    const fam = "Unbounded";
    // text along the ring
    const parts = S.words.map(w => PCS.clean(w.w).toUpperCase());
    c.font = U.font(64, fam, 700); c.letterSpacing = "0px";
    const sep = "  •  ";
    const full = parts.join(sep) + sep;
    let fw = 0; for (const ch of full) fw += c.measureText(ch).width + 2;
    const fs = Math.min(60, 64 * (2 * Math.PI * R * 0.97) / fw) * 1;
    c.font = U.font(fs, fam, 700); c.letterSpacing = "0px";
    // per-char arc positions
    const chars = []; let s = 0;
    parts.forEach((p, i) => {
      const w = S.words[i]; const st = s;
      for (const ch of p) { const cw = c.measureText(ch).width + 2; chars.push({ ch, s: s + cw / 2, w, emph: w.emph }); s += cw; }
      w._c = (st + s) / 2;
      for (const ch of sep) { const cw = c.measureText(ch).width + 2; chars.push({ ch, s: s + cw / 2, w, sep: true }); s += cw; }
    });
    // rotation: the spoken word's centre sits at the front (phi = pi/2), easing between words
    const ai = Math.max(0, U.activeIdx(S.words, S.lt + 0.12));
    let centre = S.words[0]._c;
    S.words.forEach((w, i) => { if (i > 0) { const e = U.inOut(U.inv(w.t0 - 0.28, w.t0 + 0.12, S.lt)); centre = U.lerp(centre, w._c, e); } });
    const phi0 = Math.PI / 2 + centre / R + Math.sin(S.t * 0.5) * 0.01;
    const appear = U.outBack(U.inv(0, 0.5, S.lt));
    const P = (phi) => [cx + R * Math.cos(phi), cy + R * k * Math.sin(phi)];
    const drawBand = (front) => {
      const n = 160;
      for (let i = 0; i < n; i++) {
        const a0 = i / n * Math.PI * 2, a1 = (i + 1.04) / n * Math.PI * 2, am = (a0 + a1) / 2;
        const sn = Math.sin(am); if ((sn > 0) !== front) continue;
        const [x0, y0] = P(a0), [x1, y1] = P(a1);
        // shading: outside face lit from the left, inside face (seen at the back) darker
        const lit = front ? 0.72 + 0.28 * (-Math.cos(am) * 0.5 + 0.5) : 0.42 + 0.2 * (-Math.cos(am) * 0.5 + 0.5);
        const hb = band / 2 * appear;
        c.fillStyle = `rgb(${Math.round(35 * lit + 10)},${Math.round(71 * lit + 8)},${Math.round(214 * lit + 10)})`;
        c.beginPath(); c.moveTo(x0, y0 - hb); c.lineTo(x1, y1 - hb); c.lineTo(x1, y1 + hb); c.lineTo(x0, y0 + hb); c.closePath(); c.fill();
      }
      // satin sheen along the front
      if (front) {
        c.save(); c.globalCompositeOperation = "screen"; c.globalAlpha = 0.35; c.strokeStyle = "#9fb4ff"; c.lineWidth = 3 * z;
        c.beginPath(); for (let i = 0; i <= 60; i++) { const a = 0.15 + i / 60 * (Math.PI - 0.3); const [x, y] = P(a); i ? c.lineTo(x, y - band * 0.36 * appear) : c.moveTo(x, y - band * 0.36 * appear); } c.stroke(); c.restore();
      }
    };
    const drawText = (front) => {
      c.textBaseline = "middle"; c.textAlign = "center"; c.font = U.font(fs, fam, 700);
      chars.forEach(ch => {
        if (!PCS.on(ch.w, S, 0.02)) return;
        const phi = phi0 - ch.s / R, sn = Math.sin(phi); if ((sn > 0) !== front) return;
        const [x, y] = P(phi);
        const e = U.outCubic(PCS.inn(ch.w, S, 0.25));
        c.save(); c.translate(x, y + 2); c.scale(sn, 1);
        c.globalAlpha = ex * e * (front ? 1 : 0.5);
        c.fillStyle = ch.sep ? C.lime : ch.emph ? C.lime : C.white; c.fillText(ch.ch, 0, 0); c.restore();
      });
    };
    c.save(); c.globalAlpha = ex;
    // soft contact shadow of the ring onto the floor
    PCS.contact(c, cx + 30, PCS.y(S, 1560), R * 1.05, R * k * 0.7, 0.2 * appear);
    drawBand(false); drawText(false);
    c.restore();
    S.person(c);
    c.save(); c.globalAlpha = ex; drawBand(true); drawText(true); c.restore();
    PCS.grain(c, S, 0.1);
  },
});
