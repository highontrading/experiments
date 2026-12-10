// Roller Paint: two giant condensed words-columns are rolled onto the studio wall in cream paint on
// either side of the speaker, streaky and patchy like real emulsion, with him standing in front.
VFX.style({
  id: "pbp-roller-paint", name: "Roller Paint", bg: "blush-pink", family: "reveal", collection: "poster",
  fonts: ["Anton", "Caveat", "Inter"],
  desc: "A paint roller rolls the line onto the studio wall in streaky cream emulsion as two towering vertical columns either side of the speaker, who stands in front of the fresh paint.",
  use: "Bold statements, mantras and 'write it on the wall' moments.",
  needs: ["cut"],
  render(c, S) {
    const P = PBP, C = P.C, lt = S.lt, out = P.out(S);
    const F = s => U.font(s, "Anton", 400);
    const colL = 1180, colW = 235;
    const lay = P.cache(`rol-lay|${P.key(S)}`, () => {
      const o = { font: F, upper: true, strip: true, max: 300, min: 50, lh: 0.98, gap: 0.2, maxW: colL, maxH: colW, top: 0, cx: colL / 2, maxLines: 3 };
      return P.split(c, S.words, o, o, 1);
    });
    const nz = P.noiseData(9);
    const paint = (w) => P.cache(`rol|${w.txt}|${w.size}`, () => {
      const mk = P.mask(w.txt, F(w.size), 16);
      const cv = P.canvas(mk.w, mk.h), g = cv.getContext("2d");
      g.drawImage(mk.cv, 0, 0); g.globalCompositeOperation = "source-in";
      g.fillStyle = "#fff4e6"; g.fillRect(0, 0, mk.w, mk.h);
      // roller streaks along the text direction + patchy coverage
      g.globalCompositeOperation = "destination-out";
      for (let y = 0; y < mk.h; y += 2) { g.globalAlpha = 0.1 + 0.25 * Math.pow(U.hash(y * 0.71 + w.size), 3); g.fillRect(0, y, mk.w, 2); }
      g.globalAlpha = 0.55;
      for (let j = 0; j < 40; j++) { const x = U.hash(j * 3.7 + w.size) * mk.w, y = U.hash(j * 9.1) * mk.h; g.fillRect(x, y, 6 + U.hash(j) * 40, 1.5); }
      g.globalCompositeOperation = "source-atop"; g.globalAlpha = 0.18; g.fillStyle = "#d8b9a6";
      for (let y = 0; y < mk.h; y += 3) if (U.hash(y * 1.3) > 0.7) g.fillRect(0, y, mk.w, 1);
      return { cv, ox: mk.ox, oy: mk.oy, w: mk.w, h: mk.h };
    });
    let roller = null;
    const draw = (w, i, side) => {
      const t = lt - w.t0 + 0.05; if (t <= 0) return;
      const p = U.inOut(U.clamp(t / 0.32));
      const bm = paint(w);
      const x0 = w.x + bm.ox;
      c.save(); c.beginPath(); c.rect(x0, w.y - w.size * 1.4, bm.w * p, w.size * 2); c.clip();
      c.globalAlpha = out * 0.95; c.drawImage(bm.cv, w.x + bm.ox, w.y + bm.oy);
      c.restore();
      if (p < 1) roller = { m: c.getTransform(), x: x0 + bm.w * p, y: w.y - w.size * 0.36, s: w.size };
    };
    const hA = lay.a.lines.reduce((s, l) => s + l.h, 0), hB = lay.b ? lay.b.lines.reduce((s, l) => s + l.h, 0) : 0;
    const lx = U.clamp(S.body.x0 - 6, colW + 40, 330), rx = U.clamp(S.body.x1 + 6, 750, 1040 - colW);
    c.save(); c.translate(lx - (colW - hA) / 2 - hA + hA, 300 + colL); c.rotate(-Math.PI / 2); c.translate(0, -hA);
    lay.items.forEach((w, i) => { if (i < lay.n) draw(w, i); });
    c.restore();
    c.save(); c.translate(rx + (colW - hB) / 2 + hB, 300); c.rotate(Math.PI / 2);
    lay.items.forEach((w, i) => { if (i >= lay.n) draw(w, i); });
    c.restore();
    if (roller) { // the roller, drawn in its column's rotated space
      c.save(); c.setTransform(roller.m); c.translate(roller.x, roller.y);
      const s = roller.s * 1.05;
      c.fillStyle = "rgba(80,20,30,0.25)"; U.rr(c, -s * 0.12 + 8, -s * 0.55 + 10, s * 0.24, s * 1.1, s * 0.1); c.fill();
      const g = c.createLinearGradient(-s * 0.12, 0, s * 0.12, 0); g.addColorStop(0, "#e8d8c8"); g.addColorStop(0.5, "#fff7ee"); g.addColorStop(1, "#cdb8a6");
      c.fillStyle = g; U.rr(c, -s * 0.12, -s * 0.55, s * 0.24, s * 1.1, s * 0.1); c.fill();
      c.strokeStyle = "#9b9ba6"; c.lineWidth = 6; c.beginPath(); c.moveTo(0, -s * 0.55); c.lineTo(0, -s * 0.7); c.lineTo(s * 0.5, -s * 0.7); c.stroke();
      c.fillStyle = "#c8102e"; U.rr(c, s * 0.5, -s * 0.78, s * 0.45, s * 0.16, s * 0.08); c.fill();
      c.restore();
    }
    S.person(c);
    const a = U.outCubic(U.inv(0.3, 0.8, lt)) * out;
    c.globalAlpha = a; c.fillStyle = C.ink; c.font = U.font(46, "Caveat", 700); c.textAlign = "center";
    c.fillText("wet paint, don't touch", 540, 1500);
    c.globalAlpha = 1;
    P.grain(c, S, 0.06);
  },
});
