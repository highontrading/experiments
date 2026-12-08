// Orbit ring: spaced capitals run around a thin circle that orbits the sitter's head like a badge.
VFX.style({
  id: "cs-orbit-ring", name: "Orbit Ring", bg: "chair-studio", family: "person",
  fonts: ["Space Grotesk"],
  desc: "A hairline circle locks around the sitter's head and the spoken words set themselves in spaced capitals along its upper arc, slowly rotating like a design-studio badge.",
  use: "Personal-brand intros, names, titles and short slogans.",
  needs: ["cut"],
  render(c, S) {
    const pg = CS.page(S, 4, 22); if (!pg) return;
    const ex = CS.exit(S), head = CS.head(S);
    const cx = head.cx, cy = head.cy + head.h * 0.05;
    const r = Math.max(150, head.h * 0.88);
    const d = U.inOut(U.inv(0, 0.6, S.lt));
    // ring: back half behind the person
    c.save(); c.globalAlpha = ex * 0.75; c.strokeStyle = CS.ink; c.lineWidth = 1.5;
    c.beginPath(); c.arc(cx, cy, r - 50, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * d); c.stroke(); c.restore();
    S.person(c);
    // text along arc (outside the ring)
    const size = 50, sp = 7, rt = r + 6;
    c.font = U.font(size, "Space Grotesk", 500); c.textBaseline = "alphabetic";
    const chars = [];
    pg.words.forEach((w, wi) => { const s = (wi ? " " : "") + w.w.toUpperCase(); for (const ch of s) chars.push({ ch, w }); });
    const widths = chars.map(q => c.measureText(q.ch).width + sp);
    const total = widths.reduce((a, b) => a + b, 0);
    const span = total / rt;
    const rot = (S.t * 0.06) % (Math.PI * 2) * 0 + Math.sin(S.lt * 0.6) * 0.06;
    let ang = -Math.PI / 2 - span / 2 + rot;
    chars.forEach((q, i) => {
      const a0 = ang + widths[i] / 2 / rt; ang += widths[i] / rt;
      const e = U.outCubic(U.inv(q.w.t0 - 0.06, q.w.t0 + 0.25, S.lt)); if (e <= 0) return;
      c.save(); c.translate(cx + Math.cos(a0) * rt, cy + Math.sin(a0) * rt); c.rotate(a0 + Math.PI / 2);
      c.globalAlpha = ex * e; c.fillStyle = q.w.emph ? CS.orange : CS.ink;
      c.textAlign = "center"; c.fillText(q.ch, 0, (1 - e) * -14);
      c.restore();
    });
    // tiny dot at the start of the ring
    c.globalAlpha = ex * d; c.fillStyle = CS.orange; c.beginPath(); c.arc(cx, cy - r + 50, 5, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;
  },
});
