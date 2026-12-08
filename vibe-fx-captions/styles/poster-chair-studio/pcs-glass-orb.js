// Glass Orb: a surreal floating crystal ball drifts along the line and magnifies the word being spoken; the
// key words are set in tomato. The orb throws a soft shadow and a bright caustic onto the wall.
VFX.style({
  id: "pcs-glass-orb", name: "Glass Orb", bg: "chair-studio", family: "emphasis", collection: "poster",
  fonts: ["Fraunces", "Inter"],
  desc: "The line builds in soft graphite serif behind the sitter while a floating glass orb glides from word to word, magnifying the one being spoken and casting a caustic on the wall.",
  use: "Explainers and 'look closer' lines; detail, focus and attention.",
  needs: ["cut"], assets: [PCS.TEX("grain.png")],
  render(c, S) {
    const C = PCS.C, ex = PCS.exit(S), hd = S.head;
    const fontAt = (w, s) => U.font(s, "Fraunces", w.emph ? 700 : 500, w.emph ? "italic" : "normal");
    const zones = PCS.zonesAround(S, { top: 330, bandEnd: hd.y0 + hd.h * 0.05, colEnd: 1030, x0: 66, x1: 1014, gap: 30, bandAlign: "left" });
    const B = PCS.memo("orb|" + S.text + "|" + PCS.zkey(zones), () => PCS.zoneFlow(c, S.words, zones, fontAt, { lhK: 1.08, gapK: 0.26, max: 120, capK: 0.82 }));
    // composite background (footage + text) to magnify
    const L = U.layer("pcs-orb-bg"); L.c.drawImage(S.footage, 0, 0);
    const pos = [];
    B.lines.forEach(ln => ln.words.forEach(w => {
      pos[w.i] = [w.x + w.width / 2, ln.y - ln.size * 0.32, ln.size];
      const a = U.outCubic(PCS.inn(w, S, 0.3)); if (a <= 0) return;
      L.c.globalAlpha = ex * a; L.c.font = fontAt(w, ln.size); L.c.fillStyle = w.emph ? C.tomato : C.ink; L.c.fillText(w.w, w.x, ln.y);
    }));
    L.c.globalAlpha = 1;
    c.drawImage(L.cv, 0, 0);
    // orb position: glides between word centres
    let px = 0, py = 0, ps = 80;
    S.words.forEach((w, i) => { if (!pos[i]) return; const e = i === 0 ? 1 : U.inOut(U.inv(w.t0 - 0.25, w.t0 + 0.05, S.lt)); if (i === 0) { [px, py, ps] = pos[0]; } else { px = U.lerp(px, pos[i][0], e); py = U.lerp(py, pos[i][1], e); ps = U.lerp(ps, pos[i][2], e); } });
    const R = U.clamp(ps * 1.3, 90, 150) * U.outBack(U.inv(0.0, 0.45, S.lt));
    py += Math.sin(S.t * 1.6) * 4;
    if (R > 2) {
      // shadow + caustic on the wall
      c.save(); c.globalAlpha = ex;
      PCS.contact(c, px + R * 0.5, py + R * 1.25, R * 0.9, R * 0.35, 0.28);
      c.globalCompositeOperation = "screen"; const cg = c.createRadialGradient(px + R * 0.45, py + R * 1.15, 0, px + R * 0.45, py + R * 1.15, R * 0.4);
      cg.addColorStop(0, "rgba(255,250,235,0.8)"); cg.addColorStop(1, "rgba(255,250,235,0)"); c.fillStyle = cg; c.fillRect(px - R, py, R * 3, R * 3); c.restore();
      // magnified, slightly inverted refraction inside the sphere
      c.save(); c.globalAlpha = ex; c.beginPath(); c.arc(px, py, R, 0, Math.PI * 2); c.clip();
      const m = 1.7; c.translate(px, py); c.scale(m, m); c.translate(-px, -py); c.drawImage(L.cv, 0, 0); c.restore();
      c.save(); c.globalAlpha = ex;
      // glass shading: dark rim, inner light, specular
      const g = c.createRadialGradient(px - R * 0.25, py - R * 0.3, R * 0.1, px, py, R);
      g.addColorStop(0, "rgba(255,255,255,0.10)"); g.addColorStop(0.75, "rgba(255,255,255,0)"); g.addColorStop(0.93, "rgba(40,60,80,0.25)"); g.addColorStop(1, "rgba(20,30,40,0.55)");
      c.fillStyle = g; c.beginPath(); c.arc(px, py, R, 0, Math.PI * 2); c.fill();
      c.globalCompositeOperation = "screen";
      const sp = c.createRadialGradient(px - R * 0.42, py - R * 0.48, 0, px - R * 0.42, py - R * 0.48, R * 0.32);
      sp.addColorStop(0, "rgba(255,255,255,0.95)"); sp.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = sp; c.fillRect(px - R, py - R, R * 2, R * 2);
      c.strokeStyle = "rgba(255,255,255,0.5)"; c.lineWidth = 2; c.beginPath(); c.arc(px, py, R - 3, Math.PI * 0.15, Math.PI * 0.75); c.stroke();
      c.restore();
    }
    S.person(c);
    PCS.grain(c, S, 0.1);
  },
});
