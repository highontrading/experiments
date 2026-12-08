// Halo Ring: the line wraps in three concentric rings of heavy wide capitals around him, like the
// circular "made this" poster. Rings sit behind his head and torso and cross in front of his legs.
VFX.style({
  id: "pvi-halo-ring", name: "Halo Ring", bg: "violet", collection: "poster", family: "person",
  fonts: ["Unbounded", "Space Grotesk"],
  desc: "The line wraps itself letter by letter into three slowly counter-rotating rings of wide capitals around him, passing behind his head and torso and crossing in front of his legs.",
  use: "Statement lines and manifestos that deserve to orbit the speaker.",
  needs: ["cut"], assets: PVI.A("grain.png"),
  render(c, S) {
    const C = PVI.C, out = PVI.out(S), z = S.zoom;
    const cx = S.head.cx, cy = S.head.y1 + S.body.h * 0.17;
        // wall: deepen + soft halo of light behind him
    c.save(); c.fillStyle = "rgba(14,6,44,0.28)"; c.fillRect(0, 0, 1080, 1920);
    const g = c.createRadialGradient(cx, cy, 40, cx, cy, 700);
    g.addColorStop(0, "rgba(190,160,255,0.42)"); g.addColorStop(0.55, "rgba(120,80,240,0.12)"); g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
    c.restore();

    // one shared letter size; rings shrink inward by one line pitch; words fill the outer ring first
    const words = S.words, F = s => U.font(s, "Unbounded", 800);
    c.font = F(100); c.letterSpacing = "0px";
    const wid = words.map(w => c.measureText(w.w.toUpperCase() + "  ").width * 1.05);
    const r0 = 440 * Math.min(1.1, z);
    let size = 124, R;
    for (; size > 56; size -= 4) {
      R = [r0, r0 - size * 1.22, r0 - size * 2.44, r0 - size * 3.66].filter(r => r > 180);
      const cap = R.reduce((n, r) => n + 2 * Math.PI * r * 0.86, 0);
      if (wid.reduce((n, v) => n + v, 0) * size / 100 <= cap) break;
    }
    const ringOf = []; let j = 0, used = 0;
    words.forEach((w, i) => { const ww = wid[i] * size / 100; if (used + ww > 2 * Math.PI * R[j] * 0.86 && used > 0 && j < R.length - 1) { j++; used = 0; } ringOf.push(j); used += ww; });
    const rings = R.map((r, j) => ({ r, ws: words.filter((w, i) => ringOf[i] === j), size }));
    // fine engraved guide rings
    c.save(); c.strokeStyle = "rgba(230,220,255,0.18)"; c.lineWidth = 1.5;
    rings.forEach(rg => { if (!rg.ws.length) return; [-0.6, 0.6].forEach(d => { c.beginPath(); c.arc(cx, cy, rg.r + d * size, 0, Math.PI * 2); c.stroke(); }); });
    c.restore();
    const colOf = (j, w) => (w.emph ? C.acid : [C.cream, "#ffd9f0", C.lav][j]);

    const draw = (front) => {
      c.save();
      if (front) { c.beginPath(); c.rect(0, S.body.y0 + S.body.h * 0.42, 1080, 1920); c.clip(); }
      c.textAlign = "center"; c.textBaseline = "middle";
      rings.forEach((rg, j) => {
        if (!rg.ws.length) return;
        c.font = F(rg.size); c.letterSpacing = "0px";
        const rot = (j % 2 ? -1 : 1) * (S.lt * 0.07 + 0.02 * j);
        const chars = []; rg.ws.forEach((w, k) => { const s = w.w.toUpperCase(); [...s].forEach((ch, q) => chars.push({ ch, w, q })); if (k < rg.ws.length - 1) chars.push({ ch: " ", w, q: 99 }), chars.push({ ch: " ", w, q: 99 }); });
        const tr = rg.size * 0.05;
        let tot = 0; chars.forEach(o => (o.wd = c.measureText(o.ch).width + tr, tot += o.wd));
        let a = -Math.PI / 2 - Math.min(Math.PI * 0.42, tot / rg.r / 2) + rot;
        chars.forEach(o => {
          const da = o.wd / rg.r, am = a + da / 2; a += da;
          if (o.ch === " ") return;
          const k = U.clamp(U.inv(o.w.t0 - 0.05 + o.q * 0.018, o.w.t0 + 0.22 + o.q * 0.018, S.lt));
          if (k <= 0) return;
          const e = U.outBack(k, 2.2);
          c.save(); c.translate(cx + Math.cos(am) * rg.r, cy + Math.sin(am) * rg.r); c.rotate(am + Math.PI / 2);
          c.scale(e, e); c.globalAlpha = out * U.clamp(k * 2);
          if (!front) { c.shadowColor = "rgba(8,2,30,0.55)"; c.shadowBlur = 16; c.shadowOffsetY = 6; }
          c.fillStyle = colOf(j, o.w); c.fillText(o.ch, 0, 0);
          c.restore();
        });
        // star terminator after the last landed word of the ring
        const last = rg.ws[rg.ws.length - 1], kk = U.outBack(U.inv(last.t1, last.t1 + 0.3, S.lt));
        if (kk > 0) { const am = a + rg.size * 0.5 / rg.r; c.save(); c.globalAlpha = out; c.translate(cx + Math.cos(am) * rg.r, cy + Math.sin(am) * rg.r); c.rotate(am + S.lt); c.fillStyle = C.acid; PVI.sparkleStart(c, 0, 0, rg.size * 0.42 * kk); c.restore(); }
      });
      c.restore();
    };
    draw(false);
    S.person(c);
    draw(true);
    PVI.grain(c, S, 0.1);
  },
});
