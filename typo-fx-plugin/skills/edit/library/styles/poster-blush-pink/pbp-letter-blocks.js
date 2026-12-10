// Letter Blocks: chunky painted wooden toy planks carry the words; each one slides in from the
// side and knocks into place, stacking into a tower of pastel blocks with real bevels and grain.
VFX.style({
  id: "pbp-letter-blocks", name: "Letter Blocks", bg: "blush-pink", family: "kinetic", collection: "poster",
  fonts: ["Fraunces", "Inter"],
  desc: "Each line is painted on a chunky pastel wooden plank with bevelled edges and wood grain; the planks slide in from alternating sides and knock into a stacked tower, words printed on as they are spoken.",
  use: "Step-by-step tips, building blocks of an idea, kids and learning content.",
  needs: [],
  render(c, S) {
    const P = PBP, C = P.C, lt = S.lt, out = P.out(S);
    const F = s => U.font(s, "Fraunces", 900);
    const lay = P.cache(`lb-lay|${P.key(S)}`, () => P.layout(c, S.words, { font: F, maxW: 760, maxH: 700, max: 150, min: 44, lh: 1.42, gap: 0.24, top: 640, valign: "bottom" }));
    const PAL = ["#ffd0dc", "#bfead6", "#ffe8a3", "#d9cbf7", "#ffd2b8"];
    lay.lines.forEach((ln, li) => {
      const w0 = ln.words[0];
      const t = lt - w0.t0 + 0.12; if (t <= 0) return;
      const dir = li % 2 ? 1 : -1;
      const s = U.clamp(t / 0.28), land = t - 0.28;
      const dx = s < 1 ? dir * 900 * Math.pow(1 - s, 2) : dir * -10 * Math.sin(land * 30) * Math.exp(-land * 10);
      const bw = ln.width + ln.h * 0.6, bh = ln.h * 0.86, x = ln.x0 - ln.h * 0.3 + dx, y = ln.top + ln.h * 0.07, d = bh * 0.22;
      const rot = (U.hash(li * 3.1 + S.seed) - 0.5) * 0.04;
      const col = PAL[(li + S.seed) % PAL.length];
      c.save(); c.globalAlpha = out; c.translate(x + bw / 2, y + bh / 2); c.rotate(rot); c.translate(-bw / 2, -bh / 2);
      c.fillStyle = "rgba(80,20,40,0.25)"; c.filter = "blur(8px)"; c.fillRect(10, bh - 4, bw + d, 22); c.filter = "none";
      // top + side faces
      c.fillStyle = P.mix(col, "#ffffff", 0.35); c.beginPath(); c.moveTo(0, 0); c.lineTo(d, -d); c.lineTo(bw + d, -d); c.lineTo(bw, 0); c.closePath(); c.fill();
      c.fillStyle = P.mix(col, "#7a3050", 0.3); c.beginPath(); c.moveTo(bw, 0); c.lineTo(bw + d, -d); c.lineTo(bw + d, bh - d); c.lineTo(bw, bh); c.closePath(); c.fill();
      // front face with grain
      const g = c.createLinearGradient(0, 0, 0, bh); g.addColorStop(0, P.mix(col, "#ffffff", 0.15)); g.addColorStop(1, P.mix(col, "#a05070", 0.12)); c.fillStyle = g; c.fillRect(0, 0, bw, bh);
      c.strokeStyle = "rgba(120,60,40,0.12)"; c.lineWidth = 1.5;
      for (let j = 0; j < 9; j++) { const yy = bh * (0.08 + j * 0.105); c.beginPath(); c.moveTo(0, yy); for (let xx = 0; xx <= bw; xx += 20) c.lineTo(xx, yy + Math.sin(xx * 0.02 + j * 1.7 + li) * 3); c.stroke(); }
      c.strokeStyle = "rgba(255,255,255,0.6)"; c.lineWidth = 3; c.strokeRect(2, 2, bw - 4, bh - 4);
      // printed words
      ln.words.forEach(w => {
        const k = U.clamp((lt - w.t0 + 0.05) / 0.15); if (k <= 0) return;
        c.save(); c.globalAlpha = out * k; c.font = F(w.size); c.textBaseline = "alphabetic";
        const tx = w.x - ln.x0 + ln.h * 0.3, ty = bh / 2 + w.size * 0.34;
        c.fillStyle = "rgba(255,255,255,0.5)"; c.fillText(w.txt, tx + 2, ty + 2);
        c.fillStyle = w.emph ? C.cherry : C.choc; c.fillText(w.txt, tx, ty);
        c.restore();
      });
      c.restore();
    });
    P.grain(c, S, 0.06);
  },
});
