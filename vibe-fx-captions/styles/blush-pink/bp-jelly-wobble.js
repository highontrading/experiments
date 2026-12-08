// Jelly Wobble: translucent gummy-candy letters plop in one by one and jiggle like jelly,
// each letter on its own spring, in raspberry, lilac and peach.
VFX.style({
  id: "bp-jelly-wobble", name: "Jelly Wobble", bg: "blush-pink", family: "kinetic",
  fonts: ["Sniglet"],
  desc: "Translucent gummy-candy letters in raspberry, lilac and peach plop in one at a time and jiggle like jelly, each on its own springy wobble.",
  use: "Sweet, silly or feel-good lines, kids and candy content, playful brands.",
  needs: [],
  render(c, S) {
    const C = BP.C, lt = S.lt, out = BP.out(S);
    const F = s => U.font(s, "Sniglet", 800);
    const size = BP.fitWords(c, S.words, 820, 140, F, 60);
    const L = BP.page(c, S, { max: 3, chars: 14, font: F(size), maxW: 860, lh: size * 1.08, cy: 1170, gap: size * 0.25 });
    if (!L) return;
    const cols = [["#ff8fb5", "#c2185b"], ["#d6c2f5", "#7b5ea7"], ["#ffc4a8", "#d0603e"]];
    c.font = F(size); c.textBaseline = "alphabetic";
    for (const w of L.items) {
      let x = w.x;
      [...w.w].forEach((ch, j) => {
        const cw = c.measureText(ch).width;
        const dt = lt - w.t0 + 0.06 - j * 0.03;
        if (dt > 0 && ch.trim()) {
          const e = Math.exp(-dt * 5), ph = dt * 22 + j;
          const sy = 1 - 0.28 * e * Math.cos(ph), sx = 1 + 0.22 * e * Math.cos(ph);
          const rot = 0.18 * e * Math.sin(ph * 0.7 + j) + Math.sin(S.t * 3 + j + w.i) * 0.015;
          const drop = (1 - U.outCubic(dt / 0.12)) * -90;
          const [lc, dc] = w.emph ? cols[0] : cols[(w.i + j) % 3];
          c.save(); c.globalAlpha = out * U.clamp(dt / 0.06);
          c.translate(x + cw / 2, w.y + drop); c.rotate(rot); c.scale(sx, sy);
          const g = c.createLinearGradient(0, -size * 0.75, 0, 0);
          g.addColorStop(0, U.rgba(lc, 1)); g.addColorStop(1, U.rgba(dc, 0.95));
          c.shadowColor = U.rgba(dc, 0.45); c.shadowBlur = 16; c.shadowOffsetY = 8;
          c.lineJoin = "round"; c.strokeStyle = w.emph ? "#8e0f42" : U.rgba(dc, 1); c.lineWidth = 9; c.strokeText(ch, -cw / 2, 0);
          c.shadowColor = "transparent";
          c.fillStyle = g; c.fillText(ch, -cw / 2, 0);
          // sugar-gloss highlight (clipped band)
          c.save(); c.beginPath(); c.rect(-cw / 2, -size * 0.74, cw * 0.55, size * 0.22); c.clip();
          c.globalAlpha *= 0.55; c.fillStyle = "#fff"; c.fillText(ch, -cw / 2, 0); c.restore();
          c.restore();
        }
        x += cw;
      });
    }
  },
});
