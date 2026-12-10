// Fight Night: boxing-poster grade and lockup, spotlit beams behind him, stacked headline and bill matter.
VFX.style({
  id: "prr-fight-night", name: "Fight Night", bg: "rouge-red", family: "format", collection: "poster",
  fonts: ["Anton", "Archivo", "Inter"],
  desc: "The frame turns into a fight-night poster: punchy contrast grade, smoky spotlight beams behind him, a MAIN EVENT ribbon and the line stacking up in cream and acid-yellow block type with bill details underneath.",
  use: "Challenges, comparisons, big launches and anything framed as a showdown.",
  needs: ["cut"], assets: PRR.ALL,
  render(c, S) {
    const K = PRR.C, lt = S.lt, out = PRR.out(S);
    PRR.grade(c, S, "contrast(1.3) saturate(1.15) brightness(0.78)");
    // beams + smoke behind him
    c.save(); c.globalCompositeOperation = "screen";
    for (let i = 0; i < 5; i++) {
      const a = -0.5 + i * 0.25 + Math.sin(S.t * 0.6 + i) * 0.03, x = S.W / 2 + (i - 2) * 60;
      const gr = c.createLinearGradient(x, 0, x + Math.sin(a) * 1600, 1600);
      gr.addColorStop(0, "rgba(255,200,170,0.32)"); gr.addColorStop(1, "rgba(255,120,90,0)");
      c.fillStyle = gr; c.beginPath(); c.moveTo(x - 10, -20); c.lineTo(x + 10, -20); c.lineTo(x + Math.sin(a) * 1700 + 120, 1700); c.lineTo(x + Math.sin(a) * 1700 - 120, 1700); c.fill();
    }
    c.restore();
    PRR.vignette(c, S, 0.75, 0.4);
    // the graded person again on top of beams
    c.save(); c.filter = "contrast(1.3) saturate(1.15) brightness(0.8)"; c.drawImage(S.personCanvas, 0, 0); c.restore();
    const ry = U.clamp(S.map(0, 1180)[1], 1000, 1130);
    // lower shade for the lockup
    const gr = c.createLinearGradient(0, ry - 150, 0, 1600); gr.addColorStop(0, "rgba(8,0,2,0)"); gr.addColorStop(0.4, "rgba(8,0,2,0.55)"); gr.addColorStop(1, "rgba(8,0,2,0.85)");
    c.fillStyle = gr; c.fillRect(0, ry - 150, S.W, 1100);
    c.save(); c.globalAlpha = out;
    // ribbon
    const rk = U.outCubic(U.inv(0.05, 0.4, lt));
    c.save(); c.translate(S.W / 2, ry); c.rotate(-0.03); c.scale(rk, 1);
    c.fillStyle = K.tomato; c.fillRect(-230, -34, 460, 68);
    c.beginPath(); c.moveTo(-230, -34); c.lineTo(-268, 0); c.lineTo(-230, 34); c.moveTo(230, -34); c.lineTo(268, 0); c.lineTo(230, 34); c.fill();
    c.fillStyle = K.bone; c.font = U.font(34, "Archivo", 900); c.textAlign = "center"; c.letterSpacing = "9px"; c.fillText("★ MAIN EVENT ★", 0, 12); c.restore();
    c.letterSpacing = "0px";
    // headline
    const words = PRR.up(S.words);
    const fontFn = s => U.font(s, "Anton", 400);
    const yTop = ry + 60, yBot = 1450;
    const fb = PRR.fitBox(c, words, 960, yBot - yTop - 40, fontFn, 200, 1.0, 40, 0.18);
    c.font = fontFn(fb.size); c.textAlign = "left";
    fb.lines.forEach((ln, li) => {
      const x0 = S.W / 2 - ln.width / 2, y = yTop + fb.asc + li * fb.lh;
      ln.words.forEach(w => {
        if (!PRR.on(w, lt)) return;
        const k = PRR.k(w, lt, 0.16), sc = 1 + 0.35 * (1 - U.outCubic(k));
        c.save(); c.translate(x0 + w.x + w.width / 2, y - fb.asc / 2); c.scale(sc, sc); c.globalAlpha = out * U.clamp(k * 2);
        c.fillStyle = "#000"; c.fillText(w.w, -w.width / 2 + 6, fb.asc / 2 + 7);
        const g2 = c.createLinearGradient(0, -fb.asc / 2, 0, fb.asc / 2);
        if (w.emph) { g2.addColorStop(0, "#f5ff8a"); g2.addColorStop(1, K.acid); } else { g2.addColorStop(0, "#fffaf0"); g2.addColorStop(1, "#e3cfa8"); }
        c.fillStyle = g2; c.fillText(w.w, -w.width / 2, fb.asc / 2); c.restore();
      });
    });
    const by = Math.min(1490, yTop + fb.asc + (fb.lines.length - 1) * fb.lh + 58);
    c.globalAlpha = out * U.smooth(0.2, 0.7, lt); c.fillStyle = K.bone; c.font = U.font(22, "Inter", 700); c.textAlign = "center"; c.letterSpacing = "6px";
    c.fillText("SAT 12.08  ·  RED ROOM ARENA  ·  12 ROUNDS  ·  LIVE", S.W / 2, by);
    c.restore();
    PRR.grain(c, S, 0.3);
  },
});
