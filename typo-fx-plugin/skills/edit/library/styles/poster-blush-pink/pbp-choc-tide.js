// Chocolate Tide: glossy melted chocolate rises up the frame in front of the speaker; the type is
// chocolate above the surface and turns to cream wherever the chocolate swallows it.
VFX.style({
  id: "pbp-choc-tide", name: "Chocolate Tide", bg: "blush-pink", family: "inverse", collection: "poster",
  fonts: ["Rammetto One", "Inter"],
  desc: "A tide of glossy melted chocolate rises up the frame as the line is spoken; the chunky type is chocolate above the rippling surface and flips to cream where it is submerged.",
  use: "Indulgent, cosy, food and 'deep dive' content, or a line that builds to a climax.",
  needs: [],
  render(c, S) {
    const P = PBP, C = P.C, lt = S.lt, out = P.out(S);
    const F = s => U.font(s, "Rammetto One", 400);
    const lay = P.cache(`ctd-lay|${P.key(S)}`, () => P.layout(c, S.words, { font: F, upper: true, strip: true, maxW: 980, maxH: 860, max: 200, min: 50, lh: 1.05, gap: 0.2, top: 600, valign: "middle" }));
    const last = S.words[S.words.length - 1];
    const lv = 1560 - (1560 - (lay.top + (lay.bottom - lay.top) * 0.45)) * U.inOut(U.clamp(lt / (last.t1 + 0.3)));
    const surf = (x) => lv + Math.sin(x * 0.012 + S.t * 2.2) * 14 + Math.sin(x * 0.031 - S.t * 3.1) * 6;
    const path = (g) => { g.beginPath(); g.moveTo(0, 1920); for (let x = 0; x <= 1080; x += 12) g.lineTo(x, surf(x)); g.lineTo(1080, 1920); g.closePath(); };
    const drawWords = (col) => lay.items.forEach(w => {
      const k = U.outBack(P.k(w, lt, 0.25), 1.8); if (k <= 0) return;
      c.save(); c.font = F(w.size); c.fillStyle = col; c.globalAlpha = out * U.clamp(k * 2);
      c.translate(w.x + w.width / 2, w.y); c.scale(k, k); c.fillText(w.txt, -w.width / 2, 0); c.restore();
    });
    // above: chocolate type with a soft shadow
    c.save(); c.shadowColor = "rgba(75,37,22,0.3)"; c.shadowOffsetY = 8; c.shadowBlur = 10; drawWords(C.choc); c.restore();
    // the chocolate
    c.save(); c.globalAlpha = out; path(c);
    const g = c.createLinearGradient(0, lv - 20, 0, 1920); g.addColorStop(0, "#7a3f24"); g.addColorStop(0.05, "#5a2a17"); g.addColorStop(0.4, "#3f1d10"); g.addColorStop(1, "#2a1209");
    c.fillStyle = g; c.fill(); c.clip();
    // under the surface: cream type
    drawWords("#fff1dc");
    // glossy reflections on the chocolate
    c.globalCompositeOperation = "screen";
    for (let j = 0; j < 4; j++) {
      c.strokeStyle = `rgba(255,210,180,${0.22 - j * 0.04})`; c.lineWidth = 10 - j * 2; c.beginPath();
      for (let x = 0; x <= 1080; x += 12) { const y = surf(x) + 16 + j * 26 + Math.sin(x * 0.02 + j + S.t * 1.7) * 8; x ? c.lineTo(x, y) : c.moveTo(x, y); }
      c.stroke();
    }
    c.restore();
    // surface highlight line
    c.save(); c.globalAlpha = out; c.strokeStyle = "rgba(255,220,190,0.75)"; c.lineWidth = 4; c.beginPath();
    for (let x = 0; x <= 1080; x += 12) { const y = surf(x) + 3; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.restore();
    const a = U.outCubic(U.inv(0.2, 0.6, lt)) * out;
    c.globalAlpha = a; P.meta(c, "70% COCOA — MELTED SLOWLY", 540, lay.top - 26, 20, C.choc, "center", 5); c.globalAlpha = 1;
    P.grain(c, S, 0.05);
  },
});
