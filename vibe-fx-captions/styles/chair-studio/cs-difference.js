// Difference: huge heavy words set in difference blend, inverting whatever they cross: wall, tee, chair.
VFX.style({
  id: "cs-difference", name: "Difference", bg: "chair-studio", family: "inverse",
  fonts: ["Inter"],
  desc: "Giant tight-set words cross the whole frame in a difference blend, turning dark on the wall and flipping the white tee and walnut chair.",
  use: "High-impact hooks on light footage, when the type should interact with the subject.",
  needs: [],
  render(c, S) {
    const pg = CS.page(S, 3, 14); if (!pg) return;
    const ex = CS.exit(S);
    const fam = "Inter", wt = 800;
    const rows = pg.words.map(w => w.w.toUpperCase());
    const sizes = rows.map(r => { c.letterSpacing = "-6px"; return Math.min(250, CS.fitSize(c, r, 930, 250, s => U.font(s, fam, wt), 60)); });
    const total = sizes.reduce((a, b) => a + b * 0.86, 0);
    let y = 860 - total / 2;
    c.save(); c.globalCompositeOperation = "difference"; c.fillStyle = "#ffffff"; c.textAlign = "center"; c.textBaseline = "alphabetic";
    c.letterSpacing = "-6px";
    pg.words.forEach((w, i) => {
      const s = sizes[i]; y += s * 0.86;
      const e = U.outExpo(U.inv(w.t0 - 0.06, w.t0 + 0.3, S.lt)); if (e <= 0) return;
      c.save(); c.globalAlpha = ex;
      const dx = (1 - e) * (i % 2 ? 1 : -1) * 120;
      c.beginPath(); c.rect(0, y - s * 0.78, S.W, s * 0.86); c.clip();
      c.font = U.font(s, fam, wt); c.fillText(rows[i], S.W / 2 + dx, y + (1 - e) * s * 0.4);
      c.restore();
    });
    c.restore(); c.letterSpacing = "0px";
  },
});
