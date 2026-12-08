// Fridge Magnets: the line is spelled out in chunky glossy plastic alphabet magnets, each letter
// snapping on at its own little angle in a mix of candy colours.
VFX.style({
  id: "pbp-fridge-magnets", name: "Fridge Magnets", bg: "blush-pink", family: "kinetic", collection: "poster",
  fonts: ["Baloo 2", "Caveat", "Inter"],
  desc: "Each word is spelled letter by letter in chunky glossy plastic fridge magnets that snap on at playful angles in cherry, butter, mint, lilac and bubblegum.",
  use: "Kids, family, home, to-do and 'note to self' content with a nostalgic twist.",
  needs: [],
  render(c, S) {
    const P = PBP, C = P.C, lt = S.lt, out = P.out(S);
    const F = s => U.font(s, "Baloo 2", 800);
    const lay = P.cache(`fm-lay|${P.key(S)}`, () => P.layout(c, S.words, { font: F, upper: true, strip: true, maxW: 980, maxH: 860, max: 220, min: 56, lh: 0.95, gap: 0.32, top: 600, valign: "middle", pad: 0.06 }));
    const COL = [[230, 22, 52], [255, 200, 40], [60, 200, 150], [150, 110, 235], [255, 100, 170], [40, 150, 240]];
    lay.items.forEach((w, i) => {
      const font = F(w.size); c.font = font;
      let x = w.x; const chars = [...w.txt];
      const dur = Math.max(0.2, Math.min(0.45, (w.t1 - w.t0)));
      chars.forEach((ch, j) => {
        const cw = c.measureText(ch).width + w.size * 0.04;
        const t = lt - w.t0 + 0.05 - (j / chars.length) * dur * 0.7;
        if (t > 0 && ch.trim()) {
          const col = COL[Math.floor(U.hash(i * 13.1 + j * 3.7 + S.seed) * COL.length)];
          const mk = P.mask(ch, font, Math.round(w.size * 0.12));
          const key = `fm|${ch}|${w.size}|${col}`;
          const lit = P.lit(key, mk, { blur: Math.round(w.size * 0.05), depth: w.size * 0.16, base: col, deep: col.map(v => Math.min(255, v + 30)), amb: 0.5, dif: 0.6, spec: 1.0, shin: 70, spec2: 0.25, shin2: 8, rim: col.map(v => v * 0.5), rimK: 0.8 });
          const sh = P.shadow(key, mk, Math.round(w.size * 0.03), "rgb(90,20,40)");
          const rot = (U.hash(i * 7.7 + j * 1.3) - 0.5) * 0.3, yj = (U.hash(i * 2.1 + j * 5.3) - 0.5) * w.size * 0.08;
          const sn = U.clamp(t / 0.12), sc = 1.35 - 0.35 * U.outCubic(sn) + (t > 0.12 ? Math.sin((t - 0.12) * 30) * Math.exp(-(t - 0.12) * 14) * 0.05 : 0);
          const pv = [cw / 2, -w.size * 0.35];
          c.save(); c.globalAlpha = out * 0.4 * sn;
          P.blit(c, sh, x + 3 + (1 - sn) * 20, w.y + yj + 6 + (1 - sn) * 30, 1, rot, pv[0], pv[1]);
          c.globalAlpha = out * U.clamp(sn * 3);
          P.blit(c, lit, x, w.y + yj, sc, rot, pv[0], pv[1]);
          c.restore();
        }
        x += cw;
      });
    });
    const a = U.outCubic(U.inv(0.3, 0.8, lt)) * out;
    c.globalAlpha = a; c.fillStyle = C.ink; c.font = U.font(48, "Caveat", 700); c.textAlign = "left";
    c.save(); c.translate(90, lay.top - 24); c.rotate(-0.04); c.fillText("note to self:", 0, 0); c.restore();
    c.globalAlpha = 1;
    P.grain(c, S, 0.05);
  },
});
