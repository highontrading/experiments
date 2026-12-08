// Hypno Vortex: the studio wall is replaced by a slowly turning hypnotic swirl of lavender and
// indigo bands centred on his head; the line stacks in 70s Shrikhand with a deep extruded shadow.
VFX.style({
  id: "pvi-hypno-vortex", name: "Hypno Vortex", bg: "violet", collection: "poster", family: "layout",
  fonts: ["Shrikhand", "Space Grotesk"],
  desc: "The whole backdrop becomes a turning psychedelic vortex of lavender and indigo bands that twists into his head, while the line stacks up in cream 70s display type with a long tangerine extrusion.",
  use: "Mind-blown hooks, 'this changed everything' lines and trippy edits.",
  needs: ["cut"], assets: PVI.A("grain.png"),
  render(c, S) {
    const C = PVI.C, out = PVI.out(S);
    const cx = S.head.cx, cy = S.head.cy;
    const k0 = U.outCubic(U.inv(0, 0.45, S.lt));
    // vortex: 28 wedges with a log twist, alternating colours
    const N = 28, rot = S.t * 0.5, tw = 1.25 + 0.15 * Math.sin(S.t * 0.7);
    c.save(); c.globalAlpha = k0;
    c.fillStyle = "#24135f"; c.fillRect(0, 0, 1080, 1920);
    for (let i = 0; i < N; i += 2) {
      c.beginPath();
      const a0 = i / N * Math.PI * 2 + rot, a1 = (i + 1) / N * Math.PI * 2 + rot;
      for (let r = 6; r < 2300; r *= 1.12) { const a = a0 + tw * Math.log(r); c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
      for (let r = 2300; r > 6; r /= 1.12) { const a = a1 + tw * Math.log(r); c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
      c.closePath(); c.fillStyle = i % 4 ? "#b9a3ff" : "#d9ccff"; c.fill();
    }
    // depth: dark core and glowing rim
    const g = c.createRadialGradient(cx, cy, 0, cx, cy, 1100);
    g.addColorStop(0, "rgba(20,8,60,0.85)"); g.addColorStop(0.12, "rgba(20,8,60,0.35)"); g.addColorStop(0.5, "rgba(20,8,60,0)"); g.addColorStop(1, "rgba(10,4,30,0.55)");
    c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
    c.restore();
    PVI.grain(c, S, 0.16);
    // he stands in front, with a soft dark halo so he separates from the swirl
    c.save(); c.globalAlpha = 0.6 * k0; c.filter = "blur(18px) brightness(0)"; c.drawImage(S.personCanvas, 0, 0); c.restore();
    S.person(c);
    // the line: stack in the lower half, cream with a tangerine extrusion
    const F = s => U.font(s, "Shrikhand", 400);
    const G = PVI.stack(c, S.words, { id: "hyp", font: F, maxW: 960, maxH: 620, maxSize: 230, lh: 0.93, cy: 1160, minLines: 2, gap: 0.24, capH: 0.7 });
    c.save(); c.textBaseline = "alphabetic"; c.lineJoin = "round";
    G.all.forEach((w, i) => {
      const k = PVI.k(w, S.lt, 0.32); if (k <= 0) return;
      const e = U.outBack(k, 2), rr = -0.06;
      c.save(); c.globalAlpha = out * U.clamp(k * 2.5);
      c.translate(w.x + w.width / 2, w.base); c.rotate(rr * (1 - e) + (i % 2 ? 0.015 : -0.015)); c.scale(e, e); c.translate(-w.width / 2, 0);
      c.font = F(w.size);
      const depth = Math.round(w.size * 0.12);
      for (let d = depth; d > 0; d -= 2) { c.fillStyle = d > depth * 0.5 ? "#7a2a12" : C.tang; c.fillText(w.w, d * 0.7, d); }
      c.strokeStyle = "#1b0f4d"; c.lineWidth = w.size * 0.05; c.strokeText(w.w, 0, 0);
      c.fillStyle = w.emph ? C.acid : C.cream; c.fillText(w.w, 0, 0);
      c.restore();
    });
    c.restore();
  },
});
