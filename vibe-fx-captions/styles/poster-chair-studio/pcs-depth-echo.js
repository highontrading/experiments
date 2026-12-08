// Depth Echo: the spoken word in a giant Didone sits behind the sitter's head and echoes back into the wall as a
// tunnel of receding outlines toward a vanishing point; the whole line builds as a small caption underneath.
VFX.style({
  id: "pcs-depth-echo", name: "Depth Echo", bg: "chair-studio", family: "kinetic", collection: "poster",
  fonts: ["Bodoni Moda", "Inter"],
  desc: "Each spoken word sits in giant Didone behind the sitter's head and recedes into the wall as a stepped tunnel of fading copies, while the full line builds small underneath.",
  use: "Deep thoughts, reflective lines and 'go deeper' moments.",
  needs: ["cut"], assets: [PCS.TEX("grain.png")],
  render(c, S) {
    const C = PCS.C, ex = PCS.exit(S), hd = S.head;
    const ai = U.activeIdx(S.words, S.lt + 0.05);
    if (ai >= 0) {
      const w = S.words[ai], word = PCS.clean(PCS.strip(w.w)).toUpperCase();
      const fs = PCS.fitW(c, word, 960, 380, s => U.font(s, "Bodoni Moda", 900), -4);
      const cy = Math.max(330 + fs * 0.36, hd.y0 + hd.h * 0.2), cx = S.W / 2;
      const vx = hd.cx, vy = hd.cy - hd.h * 0.6;                     // vanishing point just above the head
      const e = U.outCubic(PCS.inn(w, S, 0.45, 0.05));
      c.save(); c.globalAlpha = ex; c.textAlign = "center"; c.textBaseline = "middle"; c.font = U.font(fs, "Bodoni Moda", 900); c.letterSpacing = "-4px";
      const n = 12, far = [214, 222, 228], near = [86, 106, 124];
      for (let k = n; k >= 1; k--) {
        const f = Math.pow(0.9, k * e + (1 - e) * 0.5);
        const x = vx + (cx - vx) * f, y = vy + (cy - vy) * f, m = 1 - (k - 1) / n;
        c.save(); c.translate(x, y); c.scale(f, f);
        c.globalAlpha = ex * e * (0.35 + 0.65 * m);
        c.fillStyle = `rgb(${far.map((v, j) => Math.round(v + (near[j] - v) * m)).join(",")})`; c.fillText(word, 0, 0);
        if (k === n) { c.lineWidth = 2 / f; c.strokeStyle = C.tomato; c.globalAlpha = ex * e * 0.6; c.strokeText(word, 0, 0); }
        c.restore();
      }
      c.translate(cx, cy); const sc = 0.92 + 0.08 * e; c.scale(sc, sc);
      c.globalAlpha = ex * e; c.fillStyle = w.emph ? C.tomato : C.ink; c.fillText(word, 0, 0);
      c.restore(); c.letterSpacing = "0px";
    }
    S.person(c);
    // the full line, small, in the left column
    const fontAt = (q, s) => U.font(s, "Bodoni Moda", 500, "italic");
    const zones = [{ x: 74, y: Math.max(hd.y1 + 30, 720), w: Math.max(260, PCS.edge(S).L(hd.y1, PCS.y(S, 1030)) - 110), h: PCS.y(S, 1030) - Math.max(hd.y1 + 30, 720), align: "left" }];
    const B = PCS.memo("echo|" + S.text + "|" + PCS.zkey(zones), () => PCS.zoneFlow(c, S.words, zones, fontAt, { lhK: 1.05, gapK: 0.25, max: 62, capK: 0.8 }));
    B.lines.forEach(ln => ln.words.forEach(q => {
      const a = U.outCubic(PCS.inn(q, S, 0.25)); if (a <= 0) return;
      c.save(); c.globalAlpha = ex * a * (q.i === ai ? 1 : 0.7); c.font = fontAt(q, ln.size); c.fillStyle = q.emph ? C.tomato : C.ink; c.fillText(q.w, q.x, ln.y); c.restore();
    }));
    PCS.grain(c, S, 0.1);
  },
});
