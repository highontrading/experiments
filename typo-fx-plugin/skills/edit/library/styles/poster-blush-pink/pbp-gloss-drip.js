// Gloss Drip: words are brushed on in wet cherry lip gloss; after they land, glossy drips keep
// running down from the bottoms of the letters and catch the light.
VFX.style({
  id: "pbp-gloss-drip", name: "Gloss Drip", bg: "blush-pink", family: "reveal", collection: "poster",
  fonts: ["DM Serif Display", "Inter"],
  desc: "Each word is swept on in wet cherry lip gloss with a thick serif, then shiny drips slowly run down from the letters and keep catching the studio light.",
  use: "Beauty, lip and skincare launches, and sultry, juicy statements.",
  needs: [],
  render(c, S) {
    const P = PBP, C = P.C, lt = S.lt, out = P.out(S);
    const F = s => U.font(s, "DM Serif Display", 400);
    const lay = P.cache(`gd-lay|${P.key(S)}`, () => P.layout(c, S.words, { font: F, maxW: 980, maxH: 860, max: 250, min: 60, lh: 1.02, gap: 0.2, top: 580, valign: "middle", scale: w => w.emph ? 1.15 : 1 }));
    lay.items.forEach((w, i) => {
      const t = lt - w.t0 + 0.05; if (t <= 0) return;
      const emph = w.emph;
      const mk = P.mask(w.txt, F(w.size), Math.round(w.size * 0.18));
      // drips: positions where letters have a bottom edge
      const drips = P.cache(`gd-d|${w.txt}|${w.size}`, () => {
        const d = mk.cv.getContext("2d").getImageData(0, 0, mk.w, mk.h).data, out = [], by = -mk.oy;
        for (let j = 0; j < 4; j++) {
          const x = Math.floor(mk.w * (0.1 + 0.8 * U.hash(j * 3.3 + w.size + w.txt.length)));
          let y = mk.h - 1; while (y > 0 && d[(y * mk.w + x) * 4 + 3] < 200) y--;
          if (y > by - w.size * 0.25) out.push([x + mk.ox, y + mk.oy, 0.12 + U.hash(j * 7.1 + i) * 0.38, U.hash(j * 1.9 + i)]);
        }
        return out;
      });
      const key = `gd|${w.txt}|${w.size}|${emph}`;
      const base = emph ? [255, 96, 150] : [196, 8, 34];
      const lit = P.lit(key, mk, { blur: Math.round(w.size * 0.04), depth: w.size * 0.22, base, deep: emph ? [255, 140, 180] : [235, 30, 56], amb: 0.55, dif: 0.5, spec: 1.6, shin: 140, spec2: 0.55, shin2: 18, rim: emph ? [150, 20, 70] : [90, 0, 14], rimK: 0.8 });
      const sh = P.shadow(key, mk, Math.round(w.size * 0.04), "rgb(110,10,30)");
      const sweep = U.outCubic(U.clamp(t / 0.3));
      c.save(); c.globalAlpha = out;
      c.beginPath(); c.rect(w.x + mk.ox, w.y + mk.oy, mk.w * sweep, mk.h + 400); c.clip();
      c.globalAlpha = out * 0.35; c.drawImage(sh.cv, w.x + sh.ox + 4, w.y + sh.oy + 10);
      c.globalAlpha = out;
      // drips under the letters
      const col = `rgb(${base})`;
      for (const d of drips) {
        const L = w.size * d[2] * U.outCubic(U.clamp((t - 0.25 - d[3] * 0.3) / 1.6)); if (L <= 1) continue;
        const x = w.x + d[0], y = w.y + d[1] - 6, r = w.size * (0.028 + 0.018 * d[3]);
        const g = c.createLinearGradient(x - r, 0, x + r, 0); g.addColorStop(0, U.rgba("#5a0010", 1)); g.addColorStop(0.35, col); g.addColorStop(0.55, "#ffd4dc"); g.addColorStop(0.75, col); g.addColorStop(1, "#6a0414");
        c.fillStyle = g; c.beginPath(); c.moveTo(x - r * 0.9, y); c.lineTo(x - r * 0.7, y + L); c.arc(x, y + L, r * 1.25, Math.PI, 0, true); c.lineTo(x + r * 0.9, y); c.closePath(); c.fill();
        c.fillStyle = "rgba(255,255,255,0.85)"; c.beginPath(); c.ellipse(x - r * 0.35, y + L - r * 0.2, r * 0.3, r * 0.5, 0, 0, Math.PI * 2); c.fill();
      }
      c.drawImage(lit.cv, w.x + lit.ox, w.y + lit.oy);
      c.restore();
    });
    const a = U.outCubic(U.inv(0.2, 0.6, lt)) * out;
    c.globalAlpha = a;
    P.meta(c, "N°07 CHERRY GLAZE — HIGH SHINE", 540, lay.top - 20, 20, C.cherryD, "center", 5);
    c.globalAlpha = 1;
    P.grain(c, S, 0.05);
  },
});
