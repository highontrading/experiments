// Speed Italic: sport-italic extended type whips in on a diagonal with motion smear and speed lines.
VFX.style({
  id: "prr-speed-italic", name: "Speed Italic", bg: "rouge-red", family: "kinetic", collection: "poster",
  fonts: ["Archivo", "Inter"],
  desc: "The line races across the frame on a steep diagonal in extended black italic, each word whipping in with a motion smear, speed lines and a cobalt offset stripe like a sportswear campaign.",
  use: "Fitness, sport, speed, launches and anything about momentum.",
  needs: [], assets: PRR.ALL,
  render(c, S) {
    const K = PRR.C, lt = S.lt, out = PRR.out(S);
    const fontFn = s => `italic 900 expanded ${Math.round(s)}px "Archivo"`;
    const words = PRR.up(S.words);
    const fb = PRR.fitBox(c, words, 800, 560, fontFn, 150, 1.08, 36, 0.22);
    c.save(); c.globalAlpha = out;
    c.translate(S.W / 2, Math.max(1080, S.head.y1 + 520)); c.rotate(-0.21);
    const blockH = fb.asc + (fb.lines.length - 1) * fb.lh, y0 = -blockH / 2 + fb.asc;
    c.font = fontFn(fb.size);
    // speed lines
    c.strokeStyle = "rgba(247,239,223,0.55)"; c.lineCap = "round";
    for (let i = 0; i < 16; i++) {
      const y = y0 - fb.asc + U.hash(i * 3.1) * (blockH + 60), ph = (S.t * 2.2 + U.hash(i)) % 1;
      const x = -900 + ph * 1800, L = 120 + U.hash(i * 7) * 260;
      c.lineWidth = 2 + U.hash(i * 5) * 4; c.globalAlpha = out * U.smooth(0.1, 0.5, lt) * 0.8;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + L, y); c.stroke();
    }
    c.globalAlpha = out;
    fb.lines.forEach((ln, li) => {
      const x0 = -ln.width / 2 + (li - (fb.lines.length - 1) / 2) * 24, y = y0 + li * fb.lh;
      ln.words.forEach(w => {
        if (!PRR.on(w, lt)) return;
        const k = U.outExpo(PRR.k(w, lt, 0.24)), dx = (1 - k) * 700;
        for (let j = 4; j >= 1; j--) { c.globalAlpha = out * 0.12 * (1 - k) * (5 - j); c.fillStyle = K.bone; c.fillText(w.w, x0 + w.x + dx + j * 60 * (1 - k) * 3, y); }
        c.globalAlpha = out;
        c.fillStyle = K.cobalt; c.fillText(w.w, x0 + w.x + dx + 9, y + 9);
        c.fillStyle = w.emph ? K.acid : K.bone; c.fillText(w.w, x0 + w.x + dx, y);
      });
    });
    c.globalAlpha = out * U.smooth(0.2, 0.6, lt); c.fillStyle = K.bone; c.font = U.font(20, "Inter", 800); c.letterSpacing = "6px";
    c.fillText("RUN IT BACK  —  FW26  —  0:00:07.21", -fb.lines[0].width / 2, y0 - fb.asc - 24);
    c.restore();
    PRR.grain(c, S, 0.22);
  },
});
