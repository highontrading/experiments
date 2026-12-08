// Spiral Type: the line unspools along a slowly turning logarithmic spiral that grows outward from
// his chest; letters grow with the radius and the spiral passes behind his head.
VFX.style({
  id: "pvi-spiral-type", name: "Spiral Type", bg: "violet", collection: "poster", family: "kinetic",
  fonts: ["Righteous"],
  desc: "The line unspools letter by letter along a hypnotic, slowly turning spiral that starts on his chest and grows outward, letters swelling as they travel and sliding behind his head.",
  use: "Psychedelic hooks and 'down the rabbit hole' storytelling lines.",
  needs: ["cut"], assets: PVI.A("grain.png"),
  render(c, S) {
    const C = PVI.C, out = PVI.out(S);
    const cx = S.head.cx, cy = S.head.y1 + S.body.h * 0.15;
    const F = s => U.font(s, "Righteous", 400);
    const kG = Math.log(1.62) / (Math.PI * 2), sz = 0.34;
    // layout once: chars with their spiral angle (r = r0 * e^(kG * th))
    const lay = PVI.memo("spiral|" + S.text, () => {
      c.font = F(100);
      const chars = [];
      S.words.forEach((w, i) => { [...w.w.toUpperCase()].forEach((ch, q) => chars.push({ ch, w, q, wd: c.measureText(ch).width / 100 })); chars.push({ ch: " ", w, q: 99, wd: 0.45 }); });
      let th = 0; chars.forEach(o => { const da = o.wd * sz * 1.02; o.th = th + da / 2; th += da; });
      return { chars, total: th };
    });
    const r0 = U.clamp(480 / Math.exp(kG * lay.total), 120, 300) * Math.min(1.1, S.zoom);
    const rot = -2.4 - S.lt * 0.3;
    // guide spiral line
    c.save(); c.strokeStyle = "rgba(230,220,255,0.22)"; c.lineWidth = 2; c.beginPath();
    for (let th = -1; th < lay.total + 2.5; th += 0.05) { const r = r0 * Math.exp(kG * th) * 1.0 - r0 * Math.exp(kG * th) * sz * 0.55; const a = th + rot; th < -0.95 ? c.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r) : c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
    c.stroke(); c.restore();
    const cols = [C.acid, C.cream, "#ff9ad5", C.mint];
    c.save(); c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
    lay.chars.forEach(o => {
      if (o.ch === " ") return;
      const k = U.clamp(U.inv(o.w.t0 - 0.04 + o.q * 0.022, o.w.t0 + 0.2 + o.q * 0.022, S.lt));
      if (k <= 0) return;
      const r = r0 * Math.exp(kG * o.th), a = o.th + rot, s = r * sz;
      const e = U.outBack(k, 2.4);
      c.save(); c.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r); c.rotate(a + Math.PI / 2); c.scale(e, e);
      c.globalAlpha = out * U.clamp(k * 2);
      c.font = F(s);
      c.strokeStyle = "#160b45"; c.lineWidth = s * 0.2; c.strokeText(o.ch, 0, 0);
      c.fillStyle = o.w.emph ? C.tang : cols[o.w.i % 4]; c.fillText(o.ch, 0, 0);
      c.restore();
    });
    c.restore();
    // his head stays in front of the spiral
    c.save(); c.beginPath(); c.ellipse(S.head.cx, S.head.cy - S.head.h * 0.05, S.head.w * 0.85, S.head.h * 0.62, 0, 0, Math.PI * 2); c.clip(); S.person(c); c.restore();
    PVI.grain(c, S, 0.1);
  },
});
