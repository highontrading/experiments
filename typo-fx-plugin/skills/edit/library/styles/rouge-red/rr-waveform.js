// Waveform Rule: the caption sits on a live voice waveform that streams out from the centre as the speaker talks.
VFX.style({
  id: "rr-waveform", name: "Waveform Rule", bg: "rouge-red", family: "voice",
  fonts: ["Saira Condensed"],
  desc: "Clean condensed caps sit on top of a mirrored voice waveform that streams outward from the centre in real time, cream bars with a blood-red core that pulses with each syllable.",
  use: "Podcast clips, voice notes and interviews: shows that this is a real voice speaking.",
  needs: [],
  render(c, S) {
    const K = RR.C, lt = S.lt, a = RR.out(S);
    const base = 1330;
    // waveform: newest sample at centre, older outward
    const N = 46, bw = 8, gapX = 11, dt = 0.035;
    const on = U.outCubic(U.inv(0, 0.3, lt)) * a;
    c.save(); c.globalAlpha = on;
    for (let i = 0; i < N; i++) {
      const tt = S.t - i * dt;
      const v = (tt < S.t - lt) ? 0 : U.clamp(S.amp(tt));
      const h = 6 + v * 120 * (1 - i / N * 0.45);
      const fade = 1 - i / N;
      for (const side of [-1, 1]) {
        const x = S.W / 2 + side * (i * gapX + gapX / 2) - bw / 2;
        c.fillStyle = i < 5 ? K.blood : `rgba(248,236,224,${0.25 + 0.75 * fade})`;
        U.rr(c, x, base - h / 2, bw, h, bw / 2); c.fill();
      }
    }
    c.restore();
    const pages = U.pages(S.words, { max: 5, chars: 24 });
    const pg = U.pageAt(pages, lt); if (!pg) return;
    const fontFn = s => U.font(s, "Saira Condensed", 700);
    c.letterSpacing = "2px";
    const fit = RR.fitLines(c, RR.up(pg.words), 880, 2, 112, fontFn, 54, 0.28);
    c.font = fontFn(fit.size);
    const cap = RR.cap(c), lh = fit.size * 0.98;
    const yBot = base - 110;
    const act = U.activeIdx(S.words, lt);
    RR.scrimLines(c, S, fit.lines, S.W / 2, yBot - (fit.lines.length - 1) * lh, lh, cap, 0.4, S.words[0].t0);
    const amp = U.clamp(S.amp());
    c.textBaseline = "alphabetic";
    fit.lines.forEach((ln, li) => {
      const x0 = S.W / 2 - ln.width / 2, y = yBot - (fit.lines.length - 1 - li) * lh;
      ln.words.forEach(w => {
        if (!RR.on(w, lt)) return;
        const e = U.outCubic(U.inv(w.t0 - 0.04, w.t0 + 0.14, lt));
        const isA = w.i === act;
        const sc = isA ? 1 + amp * 0.08 : 1;
        c.save(); c.globalAlpha = a * e; c.translate(x0 + w.x + w.width / 2, y); c.scale(sc, sc);
        c.fillStyle = isA ? K.cream : "rgba(248,236,224,0.78)";
        c.shadowColor = "rgba(10,0,2,0.55)"; c.shadowBlur = 16;
        c.fillText(w.w, -w.width / 2, (1 - e) * 14); c.restore();
      });
    });
    c.letterSpacing = "0px";
  },
});
