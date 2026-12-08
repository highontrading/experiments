// Bead Garland: the line is threaded onto strings of alphabet beads that sag across the frame;
// garlands hang across the frame in front of him.
VFX.style({
  id: "pbp-bead-garland", name: "Bead Garland", bg: "blush-pink", family: "person", collection: "poster",
  fonts: ["Inter", "Caveat"],
  desc: "Every word is threaded letter by letter onto friendship-bracelet strings of white alphabet cubes and pastel round beads that sag across the frame in front of the speaker like party garlands.",
  use: "Friendship, nostalgia, crafts and cute personal messages.",
  needs: [],
  render(c, S) {
    const P = PBP, C = P.C, lt = S.lt, out = P.out(S);
    const ws = S.words.map(w => ({ ...w, s: (P.bare(w.w) || w.w).toUpperCase() }));
    const total = ws.reduce((a, w) => a + w.s.length + 1.6, 0);
    const nStr = U.clamp(Math.ceil(total / 13), 1, 5);
    const per = total / nStr;
    // assign words to strands
    const strands = []; let cur = [], cl = 0;
    ws.forEach(w => { if (cur.length && cl + w.s.length > per * 1.08 && strands.length < nStr - 1) { strands.push(cur); cur = []; cl = 0; } cur.push(w); cl += w.s.length + 1.6; });
    strands.push(cur);
    const maxLen = Math.max(...strands.map(s => s.reduce((a, w) => a + w.s.length + 1.6, 0)));
    const bs = Math.min(84, 960 / (maxLen + 0.5));
    const PASTEL = ["#ffb3c8", "#b8ead4", "#ffe59a", "#d6c6f6", "#ffd0b0"];
    const y0 = Math.max(S.head.y1 + 40, 580), gap = Math.min(260, (1380 - y0) / Math.max(1, nStr - 0.6));
    const drawStrand = (si) => {
      const st = strands[si], L = st.reduce((a, w) => a + w.s.length + 1.6, 0) - 1.6;
      const yA = y0 + si * gap, sag = 50 + si * 8;
      const curve = u => [540 + (u - 0.5) * 1240, yA + sag * (1 - Math.pow(2 * u - 1, 2))];
      const ang = u => Math.atan2(sag * -4 * (2 * u - 1) * 2 / 1240 * 0.5, 1);
      const a = U.outCubic(U.inv(0, 0.4, lt));
      c.save(); c.globalAlpha = out * a; c.strokeStyle = "rgba(255,250,245,0.9)"; c.lineWidth = 3; c.beginPath();
      for (let u = 0; u <= 1.001; u += 0.02) { const p = curve(u); u ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.stroke(); c.restore();
      let pos = (1240 - L * bs) / 2 / 1240;
      st.forEach((w, wi) => {
        [...w.s].forEach((ch, j) => {
          const u = pos + (j + 0.5) * bs / 1240, p = curve(u), r = ang(u) * 0;
          const t = lt - w.t0 + 0.05 - j * 0.03;
          if (t > 0) {
            const k = U.outBack(U.clamp(t / 0.22), 2.2), dy = (1 - U.clamp(t / 0.22)) * -60;
            const s = bs * 0.92;
            c.save(); c.globalAlpha = out * U.clamp(t * 6); c.translate(p[0], p[1] + dy); c.rotate(Math.sin(u * 20 + si) * 0.12); c.scale(k, k);
            c.fillStyle = "rgba(80,20,40,0.22)"; U.rr(c, -s / 2 + 4, -s / 2 + 7, s, s, s * 0.2); c.fill();
            const g = c.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2);
            if (w.emph) { g.addColorStop(0, "#ff86b6"); g.addColorStop(1, "#d8316f"); } else { g.addColorStop(0, "#ffffff"); g.addColorStop(1, "#e8dcd6"); }
            c.fillStyle = g; U.rr(c, -s / 2, -s / 2, s, s, s * 0.2); c.fill();
            c.fillStyle = "rgba(255,255,255,0.7)"; U.rr(c, -s / 2 + 4, -s / 2 + 3, s - 8, s * 0.18, s * 0.08); c.fill();
            c.font = U.font(s * 0.62, "Inter", 800); c.textAlign = "center"; c.textBaseline = "middle";
            c.fillStyle = w.emph ? "#fff" : "#1d1418"; c.fillText(ch, 0, s * 0.04);
            c.restore();
          }
        });
        pos += w.s.length * bs / 1240;
        // spacer: a round pastel bead (or heart) after each word
        if (wi < st.length - 1 || si < strands.length - 1) {
          const u = pos + 0.8 * bs / 1240, p = curve(u), t = lt - w.t1;
          if (t > 0 && u < 1) {
            const k = U.outBack(U.clamp(t / 0.2), 2.5), r = bs * 0.36 * k, col = PASTEL[(wi + si) % PASTEL.length];
            const g = c.createRadialGradient(p[0] - r * 0.4, p[1] - r * 0.4, r * 0.1, p[0], p[1], r);
            g.addColorStop(0, "#fff"); g.addColorStop(0.45, col); g.addColorStop(1, P.mix(col, "#6a2040", 0.35));
            c.save(); c.globalAlpha = out; c.fillStyle = g;
            if ((wi + si) % 3 === 2) { P.heartPath(c, p[0], p[1], r * 1.1); c.fill(); } else { c.beginPath(); c.arc(p[0], p[1], r, 0, Math.PI * 2); c.fill(); }
            c.restore();
          }
        }
        pos += 1.6 * bs / 1240;
      });
    };
    for (let i = 0; i < strands.length; i++) drawStrand(i);
    const a = U.outCubic(U.inv(0.3, 0.8, lt)) * out;
    c.globalAlpha = a; c.fillStyle = C.choc; c.font = U.font(44, "Caveat", 700); c.textAlign = "center";
    c.fillText("made with love (and string)", 540, Math.min(1500, y0 + nStr * gap + 40));
    c.globalAlpha = 1;
    P.grain(c, S, 0.05);
  },
});
