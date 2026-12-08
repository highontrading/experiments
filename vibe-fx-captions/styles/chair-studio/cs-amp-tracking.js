// Breathing tracking: letter-spacing of the line opens and closes with the loudness of the voice.
VFX.style({
  id: "cs-amp-tracking", name: "Breathing Tracking", bg: "chair-studio", family: "voice",
  fonts: ["Hanken Grotesk", "IBM Plex Mono"],
  desc: "Light capitals whose letter-spacing breathes with the voice: louder syllables push the letters apart, pauses let them settle back tight.",
  use: "Voice-led, emotive or musical delivery where the rhythm of speech should be visible.",
  needs: [],
  render(c, S) {
    const pg = CS.page(S, 3, 16); if (!pg) return;
    const ex = CS.exit(S), edge = CS.edge(S), head = CS.head(S);
    const amp = S.amp(), ampS = (S.amp() + S.amp(S.t - 0.05) + S.amp(S.t - 0.1)) / 3;
    const cx = Math.min(330, (76 + Math.min(edge(520, 900), head.x0)) / 2 + 10);
    const size = 70, base = 4;
    c.textBaseline = "alphabetic"; c.textAlign = "center";
    const act = CS.act(S);
    let y = 600;
    pg.words.forEach(w => {
      const e = U.outCubic(U.inv(w.t0 - 0.08, w.t0 + 0.3, S.lt)); if (e <= 0) { y += size * 1.25; return; }
      const live = w.i === act;
      const sp = base + (live ? ampS * 30 : 0) + (1 - e) * 20;
      const wt = Math.round(300 + (live ? ampS * 300 : 0));
      c.letterSpacing = sp.toFixed(1) + "px";
      const txt = w.w.toUpperCase();
      const maxW = 2 * (cx - 74);
      let sz = size; c.font = U.font(sz, "Hanken Grotesk", wt);
      sz = CS.fitSize(c, txt, maxW, size, q => U.font(q, "Hanken Grotesk", wt), 30);
      c.globalAlpha = ex * e; c.fillStyle = w.emph ? CS.walnut : CS.ink;
      c.fillText(txt, cx + sp / 2, y);
      y += size * 1.25;
    });
    c.letterSpacing = "0px";
    // breath meter: hairline that widens with amplitude
    const mw = 40 + amp * 200;
    c.globalAlpha = ex; c.fillStyle = CS.ink; c.fillRect(cx - mw / 2, 500, mw, 2);
    CS.meta(c, "VOICE  " + Math.round(amp * 100).toString().padStart(2, "0"), cx, 478, { size: 14, a: 0.55 * ex, align: "center", sp: 3 });
    c.textAlign = "left"; c.globalAlpha = 1;
  },
});
