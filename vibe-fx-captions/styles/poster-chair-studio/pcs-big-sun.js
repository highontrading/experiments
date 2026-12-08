// Big Sun: a minimal Scandinavian poster. One huge butter-yellow disc rises behind the sitter's head as the only
// colour, and the line sets itself small and calm in light lowercase, with a vertical meta line.
VFX.style({
  id: "pcs-big-sun", name: "Big Sun", bg: "chair-studio", family: "layout", collection: "poster",
  fonts: ["Hanken Grotesk", "Inter"],
  desc: "A huge butter-yellow sun disc rises behind the sitter's head as the poster's single colour, while the line sets itself in calm light lowercase in the empty wall.",
  use: "Calm, warm, optimistic lines; mornings, wellbeing and slow-living content.",
  needs: ["cut"], assets: [PCS.TEX("grain.png")],
  render(c, S) {
    const C = PCS.C, ex = PCS.exit(S), hd = S.head;
    const R = 360 * Math.min(1.15, S.zoom), cx = hd.cx + 30, rise = U.outCubic(U.inv(0, 0.9, S.lt));
    const cy = hd.cy + 40 + (1 - rise) * 260;
    c.save(); c.globalAlpha = ex;
    const g = c.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R);
    g.addColorStop(0, "#f8e19a"); g.addColorStop(1, "#efc95c");
    c.fillStyle = g; c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.fill();
    // printed edge texture: a faint rim
    c.strokeStyle = "rgba(180,130,30,0.18)"; c.lineWidth = 3; c.stroke();
    c.restore();
    PCS.occlude(c, S, PCS.CHAIR);
    S.person(c);
    // calm lowercase block, lower left, under the foot line
    const fontAt = (w, s) => U.font(s, "Hanken Grotesk", w.emph ? 600 : 300);
    const words = S.words.map(w => ({ ...w, w: w.w.toLowerCase() }));
    const x0 = 70, zw = Math.max(280, PCS.edge(S).L(330, hd.y1) - 120);
    const zones = [{ x: x0, y: 330, w: Math.min(520, zw), h: hd.y1 - 330, align: "left" }];
    const B = PCS.memo("sun|" + S.text + "|" + PCS.zkey(zones), () => PCS.zoneFlow(c, words, zones, fontAt, { lhK: 1.12, gapK: 0.28, max: 76, capK: 0.78, sp: -1 }));
    B.lines.forEach(ln => ln.words.forEach(w => {
      const a = U.outCubic(PCS.inn(w, S, 0.45)); if (a <= 0) return;
      c.save(); c.globalAlpha = ex * a; c.font = fontAt(w, ln.size); c.letterSpacing = "-1px"; c.fillStyle = C.ink; c.fillText(w.w, w.x, ln.y + (1 - a) * 10); c.restore();
    }));
    const a = U.smooth(0.3, 0.9, S.lt) * ex;
    c.save(); c.translate(1012, 330); c.rotate(Math.PI / 2);
    PCS.meta(c, "solstice — 21.12 — 08:47 — 15:12", 0, 0, { size: 15, a: 0.55 * a, sp: 3, wt: 500 }); c.restore();
    c.save(); c.globalAlpha = a; c.fillStyle = C.ink; c.fillRect(72, 1440, 44, 3); c.restore();
    PCS.meta(c, "NORDIC LIGHT SERIES", 72, 1470, { size: 13, a: 0.6 * a, sp: 3 });
    PCS.grain(c, S, 0.1);
  },
});
