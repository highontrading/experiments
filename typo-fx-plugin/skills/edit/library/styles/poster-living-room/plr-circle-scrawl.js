// Circle Scrawl: the line is hand-lettered around him like a badge, the top arc behind his head and the bottom arc across his chest.
VFX.style({
  id: "plr-circle-scrawl", name: "Circle Scrawl", bg: "living-room", collection: "poster", family: "person",
  fonts: ["Permanent Marker"],
  desc: "A hand-drawn marker loop circles him like a badge: the first half of the line runs along the top arc behind his head, the second half along the bottom arc in front of his chest, letter by letter as he speaks.",
  use: "Personal brand lines, mottos, 'this is me' intros and anything that should orbit the speaker.",
  needs: ["cut"],
  assets: PLR.A("tooth.png", "grain.jpg"),
  render(c, S) {
    const P = PLR, out = P.out(S);
    const h = S.head;
    const cx = h.cx, cy = h.cy + h.h * 0.45, rx = Math.min(430 * Math.min(1.25, S.zoom), h.cx - 62, 1018 - h.cx), ry = rx * 0.7;
    const ms = U.layer("plr-measure", 8, 8).c;
    // split the words into two halves by characters
    const split = P.memo("csp" + P.segKey(S), () => {
      const tot = S.words.reduce((a, w) => a + w.w.length + 1, 0); let acc = 0, k = 0;
      S.words.forEach((w, i) => { if (acc < tot / 2) k = i + 1; acc += w.w.length + 1; });
      return Math.max(1, Math.min(S.words.length - 1, k));
    });
    const arcs = [
      { words: S.words.slice(0, split), a0: Math.PI * 1.08, a1: Math.PI * 1.92, top: true },
      { words: S.words.slice(split), a0: Math.PI * 0.86, a1: Math.PI * 0.14, top: false },
    ];
    const arcLen = (a0, a1) => { let L2 = 0; for (let i = 0; i < 60; i++) { const t0 = a0 + (a1 - a0) * i / 60, t1 = a0 + (a1 - a0) * (i + 1) / 60; L2 += Math.hypot(rx * (Math.cos(t1) - Math.cos(t0)), ry * (Math.sin(t1) - Math.sin(t0))); } return L2; };
    const pt = (a) => [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
    const drawArc = (g, A, col) => {
      const text = A.words.map(w => w.w.toUpperCase()).join(" ");
      const len = arcLen(A.a0, A.a1);
      let fs = 96; ms.font = U.font(fs, "Permanent Marker", 400); ms.letterSpacing = "4px";
      while (fs > 30 && ms.measureText(text).width > len * 0.95) { fs -= 2; ms.font = U.font(fs, "Permanent Marker", 400); }
      const tw = ms.measureText(text).width; ms.letterSpacing = "0px";
      // character positions by arc length
      const lut = []; let acc = 0; const N = 200;
      for (let i = 0; i <= N; i++) { const a = A.a0 + (A.a1 - A.a0) * i / N; if (i) { const b = A.a0 + (A.a1 - A.a0) * (i - 1) / N; acc += Math.hypot(rx * (Math.cos(a) - Math.cos(b)), ry * (Math.sin(a) - Math.sin(b))); } lut.push([acc, a]); }
      const angAt = s => { for (let i = 1; i < lut.length; i++) if (lut[i][0] >= s) { const f = (s - lut[i - 1][0]) / (lut[i][0] - lut[i - 1][0] || 1); return lut[i - 1][1] + (lut[i][1] - lut[i - 1][1]) * f; } return A.a1; };
      let s = (len - tw) / 2;
      g.font = U.font(fs, "Permanent Marker", 400); g.textBaseline = "alphabetic";
      A.words.forEach((w, wi) => {
        const t = w.w.toUpperCase(), n = t.length, d = Math.max(0.15, Math.min(0.35, w.t1 - w.t0));
        [...t].forEach((ch, j) => {
          const cw = g.measureText(ch).width + 4;
          const tt = w.t0 - 0.04 + d * j / n;
          const p = U.inv(tt, tt + 0.08, S.lt);
          if (p > 0) {
            const a = angAt(s + cw / 2), [x, y] = pt(a);
            const tang = Math.atan2(Math.cos(a) * ry, -Math.sin(a) * rx);   // derivative direction
            g.save(); g.translate(x, y);
            g.rotate(A.top ? tang : tang + Math.PI);
            g.globalAlpha = U.clamp(p * 2);
            g.fillStyle = w.emph ? "#ffd23c" : col;
            g.fillText(ch, -cw / 2 + 2, A.top ? -8 : fs * 0.72);
            g.restore();
          }
          s += cw;
        });
        s += g.measureText(" ").width + 4;
      });
    };
    const loop = (g, a0, a1, prog, seed, rOff) => {
      const pts = []; for (let i = 0; i <= 80; i++) { const a = a0 + (a1 - a0) * i / 80; pts.push([cx + Math.cos(a) * (rx + rOff + U.noise1(seed + i * 0.1) * 6), cy + Math.sin(a) * (ry + rOff * 0.7 + U.noise1(seed + 9 + i * 0.1) * 6)]); }
      P.strokes(g, [pts], prog, { col: "#f6efe0", w: 6 });
    };
    const lp = U.inv(0.0, 0.8, S.lt);
    // back half (behind him): top arc text + loop
    const B = U.layer("plr-cs-b").c;
    loop(B, Math.PI, Math.PI * 2, lp, 3, 92); loop(B, Math.PI, Math.PI * 2, U.inv(0.2, 1, lp), 7, -16);
    drawArc(B, arcs[0], "#f6efe0");
    const tt = P.img(S, "tooth.png"); if (tt) P.erode(B, tt, 0.35, 0.7);
    c.save(); c.globalAlpha = out; P.shadow(c, 10, 0.5, 3); c.drawImage(B.canvas, 0, 0); c.restore();
    S.person(c);
    const Fr = U.layer("plr-cs-f").c;
    loop(Fr, 0, Math.PI, lp, 5, 92); loop(Fr, 0, Math.PI, U.inv(0.2, 1, lp), 11, -16);
    drawArc(Fr, arcs[1], "#f6efe0");
    if (tt) P.erode(Fr, tt, 0.35, 0.7);
    c.save(); c.globalAlpha = out; P.shadow(c, 10, 0.55, 3); c.drawImage(Fr.canvas, 0, 0); c.restore();
    P.grain(c, S, 0.07);
  },
});
