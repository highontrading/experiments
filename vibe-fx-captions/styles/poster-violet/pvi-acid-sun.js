// Acid Sunburst: a big 70s sun rises behind him: striped acid-to-tangerine disc and turning
// pink rays; the line bends over it in shaded wide caps on concentric arcs, like a festival sticker.
VFX.style({
  id: "pvi-acid-sun", name: "Acid Sunburst", bg: "violet", collection: "poster", family: "layout",
  fonts: ["Bungee Shade", "Bungee"],
  desc: "A striped acid-yellow sun with slowly turning pink and tangerine rays rises behind him, and the line arches over it on concentric curves in chunky shaded capitals, letter by letter.",
  use: "Positive, sunny, good-news lines and summer or festival content.",
  needs: ["cut"], assets: PVI.A("grain.png"),
  render(c, S) {
    const C = PVI.C, out = PVI.out(S);
    const cx = S.head.cx, cy = S.head.y1 + S.body.h * 0.22;
    const rise = U.outCubic(U.inv(0, 0.6, S.lt));
    const sy = cy + (1 - rise) * 260;
    // rays
    c.save(); c.globalAlpha = rise; c.translate(cx, sy); c.rotate(S.t * 0.12);
    for (let i = 0; i < 24; i++) {
      c.rotate(Math.PI * 2 / 24); c.beginPath(); c.moveTo(0, -20); c.lineTo(-90, -1500); c.lineTo(90, -1500); c.closePath();
      c.fillStyle = i % 2 ? "rgba(255,61,154,0.42)" : "rgba(255,122,31,0.32)"; c.fill();
    }
    c.restore();
    // striped sun disc
    const R = 330;
    c.save(); c.globalAlpha = rise; c.beginPath(); c.arc(cx, sy, R, 0, Math.PI * 2); c.clip();
    const g = c.createLinearGradient(0, sy - R, 0, sy + R); g.addColorStop(0, C.acid); g.addColorStop(0.55, "#ffb02b"); g.addColorStop(1, C.tang); c.fillStyle = g; c.fillRect(cx - R, sy - R, R * 2, R * 2);
    c.fillStyle = "rgba(60,20,110,0.85)"; for (let i = 0; i < 7; i++) { const y = sy + 40 + i * 44, h = 6 + i * 4; c.fillRect(cx - R, y, R * 2, h); }
    c.restore();
    c.save(); c.globalAlpha = 0.5 * rise; c.filter = "blur(40px)"; c.fillStyle = "#ffcf5a"; c.beginPath(); c.arc(cx, sy, R * 1.05, 0, Math.PI * 2); c.fill(); c.restore();
    S.person(c);
    // arcs: words on 1-3 concentric arcs above, centred on the sun
    const words = S.words, F = s => U.font(s, "Bungee Shade", 400), F2 = s => U.font(s, "Bungee", 400);
    c.font = F(100);
    const wid = words.map(w => c.measureText(w.w.toUpperCase() + " ").width);
    const tot = wid.reduce((a, b) => a + b, 0);
    const radii = [505, 392, 285];
    const span = Math.PI * 0.78;
    // choose size so that the text fits on as few arcs as possible (outer first)
    let size = 130, arcs;
    for (; size > 50; size -= 4) {
      arcs = []; let j = 0, used = 0; let ok = true;
      words.forEach((w, i) => { const ww = wid[i] * size / 100, cap = radii[j] * span; if (used + ww > cap && used > 0) { j++; used = 0; } if (j > 2) ok = false; (arcs[j] = arcs[j] || []).push(i); used += ww; });
      if (ok && radii.slice(0, arcs.length).every((r, j) => j === 0 || radii[j - 1] - r > size * 1.05)) break;
    }
    c.save(); c.textAlign = "center"; c.textBaseline = "alphabetic";
    arcs.forEach((idx, j) => {
      const r = radii[j];
      const total = idx.reduce((n, i) => n + wid[i] * size / 100, 0) - size * 0.3;
      let a = -Math.PI / 2 - total / r / 2;
      idx.forEach(i => {
        const w = words[i], str = w.w.toUpperCase();
        [...str].forEach((ch, q) => {
          c.font = F(size); const cw = c.measureText(ch).width, am = a + cw / 2 / r; a += cw / r;
          const k = U.clamp(U.inv(w.t0 - 0.04 + q * 0.02, w.t0 + 0.2 + q * 0.02, S.lt)); if (k <= 0) return;
          c.save(); c.translate(cx + Math.cos(am) * r, sy + Math.sin(am) * r); c.rotate(am + Math.PI / 2);
          const e = U.outBack(k, 2.5); c.scale(e, e); c.globalAlpha = out;
          c.font = F2(size); c.fillStyle = w.emph ? C.acid : C.cream; c.fillText(ch, 0, 0);
          c.font = F(size); c.fillStyle = w.emph ? C.pink : "#2a0f5e"; c.fillText(ch, 0, 0);
          c.restore();
        });
        a += size * 0.3 / r;
      });
    });
    c.restore();
    PVI.grain(c, S, 0.14);
  },
});
