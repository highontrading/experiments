// Letter Arch: typographic architecture. The line is carved into concentric plaster arches that rise behind the
// sitter's head like a monumental gateway, inscribed in Roman capitals that build ring by ring.
VFX.style({
  id: "pcs-letter-arch", name: "Letter Arch", bg: "chair-studio", family: "layout", collection: "poster",
  fonts: ["Cinzel", "Inter"],
  desc: "Concentric plaster arches rise behind the sitter's head like a gateway, and the line is inscribed along them in Roman capitals, ring by ring, as it is spoken.",
  use: "Grand, timeless statements, principles and manifestos.",
  needs: ["cut"], assets: [PCS.TEX("plaster.jpg"), PCS.TEX("grain.png")],
  render(c, S) {
    const C = PCS.C, ex = PCS.exit(S), hd = S.head, z = S.zoom;
    const radii = [440, 346, 252].map(r => r * Math.min(1.1, z));
    const band = 80 * Math.min(1.1, z);
    const cx = U.clamp(hd.cx, 520, 560), cy = Math.max(hd.cy + hd.h * 0.4, 318 + radii[0] + band / 2);
    const fam = "Cinzel";
    // distribute words over the rings (outer first), each ring spans the upper half circle
    const span = Math.PI * 0.94;
    const lens = radii.map(r => r * span);
    c.font = U.font(100, fam, 700); c.letterSpacing = "0px";
    const ws = S.words.map(w => ({ w, t: PCS.clean(w.w).toUpperCase(), wd: 0 }));
    const measure = fs => { c.font = U.font(fs, fam, 700); ws.forEach(o => { o.wd = 0; for (const ch of o.t) o.wd += c.measureText(ch).width + fs * 0.12; }); };
    const fill = fs => {
      measure(fs); const sp = fs * 0.55; const rings = radii.map(() => []); let ri = 0, used = 0;
      for (const o of ws) { if (used && used + sp + o.wd > lens[ri]) { ri++; used = 0; if (ri >= radii.length) return null; } rings[ri].push(o); used += (used ? sp : 0) + o.wd; }
      return rings;
    };
    let fs = 60, rings = null;
    for (let s = 62; s >= 24; s -= 2) { rings = fill(s); if (rings) { fs = s; break; } }
    if (!rings) rings = fill(24) || [ws];
    measure(fs);
    const appear = U.outCubic(U.inv(0, 0.5, S.lt));
    // arches (plaster bands) behind the type
    const pl = PCS.pattern(c, S, "plaster.jpg");
    c.save(); c.globalAlpha = ex;
    radii.forEach((r, i) => {
      const a = U.outCubic(U.inv(i * 0.1, 0.5 + i * 0.1, S.lt));
      if (a <= 0) return;
      const a0 = Math.PI + (Math.PI - span) / 2, a1 = a0 + span * a;
      // shadow on the wall
      c.save(); c.filter = "blur(10px)"; c.strokeStyle = "rgba(25,38,50,0.25)"; c.lineWidth = band; c.beginPath(); c.arc(cx + 14, cy + 18, r, a0, a1); c.stroke(); c.restore();
      c.lineWidth = band; c.strokeStyle = "#ebe6dc"; c.beginPath(); c.arc(cx, cy, r, a0, a1); c.stroke();
      if (pl) { c.save(); c.globalCompositeOperation = "multiply"; c.strokeStyle = pl; c.globalAlpha = 0.6; c.beginPath(); c.arc(cx, cy, r, a0, a1); c.stroke(); c.restore(); }
      // bevelled edges
      c.lineWidth = 2; c.strokeStyle = "rgba(255,255,255,0.9)"; c.beginPath(); c.arc(cx, cy, r + band / 2 - 1, a0, a1); c.stroke();
      c.strokeStyle = "rgba(60,55,48,0.35)"; c.beginPath(); c.arc(cx, cy, r - band / 2 + 1, a0, a1); c.stroke();
      // pillars continue the arch down to the floor
      if (a >= 1) {
        const yb = PCS.y(S, 1430);
        [cx - r, cx + r].forEach(px => {
          c.save(); c.filter = "blur(10px)"; c.fillStyle = "rgba(25,38,50,0.22)"; c.fillRect(px - band / 2 + 14, cy, band, yb - cy); c.restore();
          const gg = c.createLinearGradient(px - band / 2, 0, px + band / 2, 0); gg.addColorStop(0, "#f4f0e8"); gg.addColorStop(1, "#d3cdc1");
          c.fillStyle = gg; c.fillRect(px - band / 2, cy - 1, band, yb - cy + 1);
          if (pl) { c.save(); c.globalCompositeOperation = "multiply"; c.globalAlpha = 0.6; c.fillStyle = pl; c.fillRect(px - band / 2, cy - 1, band, yb - cy + 1); c.restore(); }
          PCS.contact(c, px + 8, yb, band * 0.7, 10, 0.35);
        });
      }
      // keystone
      if (a >= 1) { c.save(); c.translate(cx, cy - r); c.fillStyle = "#e2dccf"; c.beginPath(); c.moveTo(-band * 0.42, -band * 0.62); c.lineTo(band * 0.42, -band * 0.62); c.lineTo(band * 0.3, band * 0.62); c.lineTo(-band * 0.3, band * 0.62); c.closePath(); c.fill(); c.restore(); }
    });
    // inscription: letters engraved (dark with a light lower lip)
    c.textAlign = "center"; c.textBaseline = "middle"; c.font = U.font(fs, fam, 700);
    rings.forEach((ring, i) => {
      const r = radii[i]; if (!ring.length) return;
      let total = ring.reduce((n, o) => n + o.wd, 0) + fs * 0.55 * (ring.length - 1);
      let s = -total / 2;
      ring.forEach(o => {
        const e = U.outCubic(PCS.inn(o.w, S, 0.3));
        for (const ch of o.t) {
          const cw = c.measureText(ch).width + fs * 0.12, ang = -Math.PI / 2 + (s + cw / 2) / r;
          s += cw;
          if (e <= 0) continue;
          c.save(); c.translate(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r); c.rotate(ang + Math.PI / 2);
          c.globalAlpha = e;
          c.fillStyle = "rgba(255,255,255,0.85)"; c.fillText(ch, 0, 2);
          c.fillStyle = o.w.emph ? C.tomato : "#3b3a37"; c.fillText(ch, 0, 0);
          c.restore();
        }
        s += fs * 0.55;
      });
    });
    c.restore();
    S.person(c);
    PCS.grain(c, S, 0.1);
  },
});
