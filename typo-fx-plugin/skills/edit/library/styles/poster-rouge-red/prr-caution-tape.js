// Caution Tape: two taut hazard tapes cross the frame, one behind him and one in front, printed word by word.
VFX.style({
  id: "prr-caution-tape", name: "Caution Tape", bg: "rouge-red", family: "person", collection: "poster",
  fonts: ["Anton", "Inter"],
  desc: "Two crinkled acid-yellow hazard tapes snap taut across the frame, the upper one behind his head and the lower one across his body in front of him, and the line prints onto them word by word.",
  use: "Warnings, myths to avoid, controversial takes and 'do not do this' lists.",
  needs: ["cut"], assets: PRR.ALL,
  render(c, S) {
    const K = PRR.C, lt = S.lt, out = PRR.out(S);
    const words = PRR.up(S.words);
    const groups = words.length > 2 ? PRR.split(words, 2) : [words, []];
    const tapes = [
      { y: S.head.y0 + 10, rot: -0.2, front: false, ws: groups[0], t: 0.0 },
      { y: Math.min(1330, S.map(0, 1080)[1]), rot: 0.13, front: true, ws: groups[1], t: groups[1].length ? groups[1][0].t0 - 0.25 : 99 },
    ];
    const TH = 128, TL = 1700;
    const drawTape = (tp, ti) => {
      const k = U.outCubic(U.inv(tp.t, tp.t + 0.3, lt));
      if (k <= 0) return null;
      const T = U.layer("prr-ct-" + ti, TL, TH + 40), g = T.c;
      g.save(); g.translate(0, 20);
      g.fillStyle = "#ecd21c"; g.fillRect(0, 0, TL, TH);
      // printed hazard stripes on the edges
      g.fillStyle = "#151112";
      for (let x = -40; x < TL; x += 56) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 26, 0); g.lineTo(x + 6, 20); g.lineTo(x - 20, 20); g.fill(); g.beginPath(); g.moveTo(x, TH - 20); g.lineTo(x + 26, TH - 20); g.lineTo(x + 6, TH); g.lineTo(x - 20, TH); g.fill(); }
      // words
      const fontFn = s => U.font(s, "Anton", 400);
      g.font = fontFn(100); const txtW = tp.ws.reduce((a, w) => a + g.measureText(w.w).width, 0) + Math.max(0, tp.ws.length - 1) * 60;
      const size = Math.min(78, 78 * 960 / Math.max(1, txtW * 0.78));
      g.font = fontFn(size); const asc = PRR.cap(g);
      let x = (TL - (txtW * size / 100)) / 2;
      tp.ws.forEach((w, i) => {
        const ww = g.measureText(w.w).width;
        if (PRR.on(w, lt)) { g.globalAlpha = U.clamp(PRR.k(w, lt, 0.08) * 1.5); g.fillStyle = w.emph ? K.red : "#151112"; g.fillText(w.w, x, TH / 2 + asc / 2); g.globalAlpha = 1; }
        x += ww + size * 0.6;
        if (i < tp.ws.length - 1 && PRR.on(tp.ws[i + 1], lt)) { g.fillStyle = "#151112"; g.fillRect(x - size * 0.38, TH / 2 - 7, 14, 14); }
      });
      g.restore();
      // plastic crinkle + sheen
      const wr = PRR.img(S, "wrinkle.jpg");
      if (wr) { g.globalCompositeOperation = "overlay"; g.globalAlpha = 0.9; g.fillStyle = PRR.pat(g, wr, ti * 300, 0, 0.6); g.fillRect(0, 20, TL, TH); }
      g.globalCompositeOperation = "source-atop"; g.globalAlpha = 1;
      const sh = g.createLinearGradient(0, 20, 0, 20 + TH); sh.addColorStop(0, "rgba(255,255,255,0.35)"); sh.addColorStop(0.25, "rgba(255,255,255,0)"); sh.addColorStop(0.8, "rgba(0,0,0,0)"); sh.addColorStop(1, "rgba(0,0,0,0.3)");
      g.fillStyle = sh; g.fillRect(0, 0, TL, TH + 40);
      return { cv: T.cv, k };
    };
    const place = (tp, d) => {
      if (!d) return;
      c.save(); c.globalAlpha = out; c.translate(S.W / 2 + (1 - d.k) * (tp.front ? 1600 : -1600), tp.y); c.rotate(tp.rot);
      c.shadowColor = "rgba(8,0,2,0.55)"; c.shadowBlur = tp.front ? 30 : 14; c.shadowOffsetY = tp.front ? 26 : 10;
      c.drawImage(d.cv, -TL / 2, -(TH + 40) / 2); c.restore();
    };
    place(tapes[0], drawTape(tapes[0], 0));
    S.person(c);
    place(tapes[1], drawTape(tapes[1], 1));
    PRR.grain(c, S, 0.22);
  },
});
