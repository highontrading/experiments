// Volume Weight: the live word's weight and width swell with the loudness of the voice; quiet words stay hairline.
VFX.style({
  id: "rr-volume-weight", name: "Volume Weight", bg: "rouge-red", family: "voice",
  fonts: ["Archivo"],
  desc: "A variable grotesk that listens: the word being spoken thickens from hairline to black weight and stretches wider with the loudness of the voice, while said words settle back to light.",
  use: "Podcasts, rants and emotional delivery where vocal intensity is part of the message.",
  needs: [],
  render(c, S) {
    const K = RR.C, lt = S.lt, a = RR.out(S);
    const pages = U.pages(S.words, { max: 4, chars: 20 });
    const pg = U.pageAt(pages, lt); if (!pg) return;
    const act = U.activeIdx(S.words, lt);
    const amp = U.clamp(S.amp());
    const ampS = U.clamp((S.amp() + S.amp(S.t - 0.04) + S.amp(S.t - 0.08)) / 3);
    const stretches = ["extra-condensed", "condensed", "semi-condensed", "normal", "semi-expanded", "expanded"];
    const styleOf = w => {
      if (w.i === act) { const v = U.clamp(ampS * 1.15); return { wt: Math.round(250 + 650 * v), st: stretches[Math.min(5, Math.floor(1 + v * 5))], v }; }
      return { wt: 280, st: "condensed", v: 0 };
    };
    const ws = RR.up(pg.words);
    let size = 128;
    const meas = () => ws.map(w => { const s = styleOf(w); c.fontStretch = s.st; c.font = U.font(size, "Archivo", s.wt); return c.measureText(w.w).width; });
    let wd = meas(), gap = size * 0.24;
    // two lines max: break when wider than 900
    const layout = () => { const lines = [[]]; let x = 0; ws.forEach((w, k) => { if (x > 0 && x + wd[k] > 900) { lines.push([]); x = 0; } lines[lines.length - 1].push({ w, k, x }); x += wd[k] + gap; }); return lines; };
    let lines = layout();
    while (lines.length > 2 && size > 60) { size -= 8; gap = size * 0.24; wd = meas(); lines = layout(); }
    c.fontStretch = "normal"; c.font = U.font(size, "Archivo", 400);
    const cap = RR.cap(c), lh = size * 1.02;
    const yTop = 1260 - (lines.length - 1) * lh / 2 + cap / 2;
    c.textBaseline = "alphabetic";
    RR.scrim(c, S.W / 2, yTop - cap / 2 + (lines.length - 1) * lh / 2, 760, (lines.length - 1) * lh + cap, 0.4 * a * U.smooth(0.1, 0.4, lt));
    lines.forEach((ln, li) => {
      const lw = ln[ln.length - 1].x + wd[ln[ln.length - 1].k];
      const x0 = S.W / 2 - lw / 2, y = yTop + li * lh;
      ln.forEach(o => {
        const w = o.w; if (!RR.on(w, lt)) return;
        const s = styleOf(w);
        c.fontStretch = s.st; c.font = U.font(size, "Archivo", s.wt);
        const e = U.outCubic(U.inv(w.t0 - 0.04, w.t0 + 0.12, lt));
        c.globalAlpha = a * e;
        if (w.i === act) {
          // loudness bar under the live word
          c.fillStyle = K.blood; const bh = 6 + 26 * s.v; c.fillRect(x0 + o.x, y + 16, wd[o.k], bh);
          c.fillStyle = K.cream;
        } else c.fillStyle = "rgba(248,236,224,0.82)";
        c.shadowColor = "rgba(10,0,2,0.55)"; c.shadowBlur = 16;
        c.fillText(w.w, x0 + o.x, y); c.shadowBlur = 0;
      });
    });
    c.fontStretch = "normal";
  },
});
