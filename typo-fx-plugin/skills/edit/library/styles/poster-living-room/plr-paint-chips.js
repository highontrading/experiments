// Paint Chips: a paint fan deck swings open from the corner, one colour strip per word, each word named like a paint colour.
VFX.style({
  id: "plr-paint-chips", name: "Paint Chips", bg: "living-room", collection: "poster", family: "layout",
  fonts: ["Archivo", "Courier Prime"],
  desc: "A paint-store fan deck swings open from a brass rivet in the lower corner, fanning up across him, one colour strip per phrase in warm living-room shades, the spoken words printed on the strips like paint names with a tiny colour code.",
  use: "Design, interiors, colour, mood and 'pick your palette' choices.",
  needs: [],
  assets: PLR.A("paper.jpg", "grain.jpg"),
  render(c, S) {
    const P = PLR, out = P.out(S);
    const PAL = ["#c8452c", "#e07a3a", "#e8b13a", "#d9c58a", "#9db08f", "#5f7a5a", "#2f4f6e", "#6cb4e4", "#ef9aa8", "#8a5a3c", "#3b2a22", "#f1e6cf", "#b3563e", "#c99d3a"];
    const groups = P.memo("pcg" + P.segKey(S), () => { const tot = S.words.reduce((q, w) => q + w.w.length + 1, 0); return P.breakLines(S.words, Math.max(7, tot / 6), w => w.w, 6); });
    const N = groups.length;
    const PX = 80, PY = 1470, LEN = 930, SW = 132, A0 = -1.42, A1 = -0.08;
    const ms = U.layer("plr-measure", 8, 8).c;
    const pt = P.img(S, "paper.jpg");
    c.save(); c.globalAlpha = out * U.outCubic(U.inv(0, 0.3, S.lt));
    // the closed deck underneath
    c.save(); c.translate(PX, PY); c.rotate(A0 - 0.03); P.shadow(c, 30, 0.55, 14, 4); c.fillStyle = "#efe6d2"; c.fillRect(-60, -SW / 2, LEN + 60, SW); P.noShadow(c); c.restore();
    groups.forEach((grp, i) => {
      const w = grp[0], p = U.inv(w.t0 - 0.1, w.t0 + 0.22, S.lt); if (p <= 0) return;
      const target = N === 1 ? (A0 + A1) / 2 : A0 + (A1 - A0) * i / (N - 1);
      const ang = A0 - 0.03 + (target - A0 + 0.03) * U.outBack(p, 1.5);
      const emph = grp.some(q => q.emph), col = emph ? "#d63a24" : PAL[(i * 5 + S.seed) % PAL.length];
      c.save(); c.translate(PX, PY); c.rotate(ang);
      P.shadow(c, 14, 0.45, 6, 3); c.fillStyle = "#f6f1e6"; c.fillRect(-60, -SW / 2, LEN + 60, SW); P.noShadow(c);
      if (pt) { c.save(); c.globalCompositeOperation = "multiply"; c.globalAlpha *= 0.4; c.fillStyle = P.pat(c, pt, 0.7, i * 40); c.fillRect(-60, -SW / 2, LEN + 60, SW); c.restore(); }
      // colour chips near the rivet, name near the tip
      c.fillStyle = col; c.fillRect(150, -SW / 2 + 10, 200, SW - 20);
      c.fillStyle = U.rgba(col, 0.62); c.fillRect(358, -SW / 2 + 10, 60, SW - 20);
      c.fillStyle = U.rgba(col, 0.32); c.fillRect(426, -SW / 2 + 10, 60, SW - 20);
      c.font = U.font(15, "Courier Prime", 700); c.fillStyle = "rgba(255,255,255,0.8)"; c.textAlign = "left"; c.textBaseline = "alphabetic"; c.fillText("LR " + (700 + i * 13) + "-" + (i % 4 + 1), 162, SW / 2 - 18);
      const txt = grp.map(q => P.bare(q.w).toUpperCase()).join(" ");
      const fs = U.fit(ms, txt, LEN - 520, 84, z => U.font(z, "Archivo", 900), 22);
      c.font = U.font(fs, "Archivo", 900); let x = 505;
      grp.forEach(q => {
        const t = P.bare(q.w).toUpperCase(), ww = c.measureText(t).width;
        if (S.lt >= q.t0 - 0.05) { c.fillStyle = q.emph ? "#c8321e" : "#1f1a17"; c.fillText(t, x, fs * 0.36); }
        x += ww + c.measureText(" ").width;
      });
      c.restore();
    });
    // brass rivet
    P.pin(c, PX, PY, 22, "#c8a24a");
    c.restore();
    P.grain(c, S, 0.07);
  },
});
