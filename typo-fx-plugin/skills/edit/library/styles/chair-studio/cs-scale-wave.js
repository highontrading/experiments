// Scale waveform: an architect's scale bar whose ticks rise and fall with the voice, scrolling under the caption.
VFX.style({
  id: "cs-scale-wave", name: "Scale Waveform", bg: "chair-studio", family: "voice",
  fonts: ["Inter", "IBM Plex Mono"],
  desc: "A drafting scale bar of fine ticks runs under the caption and every tick's height is the voice's loudness, so the speech scrolls past as a measured waveform.",
  use: "Podcasts, voice notes and talking-head clips where the audio is the star.",
  needs: [],
  render(c, S) {
    const pg = CS.page(S, 4, 20); if (!pg) return;
    const ex = CS.exit(S), edge = CS.edge(S);
    const x0 = 76, size = 70, lh = size * 1.12;
    const font = w => U.font(size, "Inter", w.emph ? 700 : 500);
    const lines = CS.flow(c, S, pg.words, { x0, y0: 560, lh, maxW: 860, size, gap: 50, font, space: size * 0.26 });
    c.textBaseline = "alphabetic";
    let lastY = 560;
    lines.forEach(ln => { lastY = ln.y; ln.words.forEach(w => {
      const e = U.outQuint(U.inv(w.t0 - 0.08, w.t0 + 0.3, S.lt)); if (e <= 0) return;
      c.globalAlpha = ex * e; c.font = font(w); c.fillStyle = w.emph ? CS.walnut : CS.ink;
      c.fillText(w.w, x0 + w.x, ln.y + (1 - e) * 16);
    }); });
    // waveform scale bar below
    const by = Math.max(lastY, 560 + lh) + 110;
    const right = Math.min(1000, edge(by - 90, by + 30) - 30);
    const step = 9, n = Math.floor((right - x0) / step);
    const a0 = U.smooth(0, 0.35, S.lt) * ex;
    c.globalAlpha = a0; c.fillStyle = CS.ink;
    c.fillRect(x0, by, right - x0, 2);
    for (let i = 0; i < n; i++) {
      const x = right - i * step;            // newest at the right edge
      const amp = S.amp(S.t - i * 0.025);
      const h = 6 + amp * 80;
      const major = i % 10 === 0;
      c.globalAlpha = a0 * (major ? 1 : 0.75) * (1 - i / n * 0.6);
      c.fillStyle = i === 0 ? CS.orange : CS.ink;
      c.fillRect(x - 1, by - h, major ? 2.5 : 1.5, h);
      if (major && i > 0) { c.globalAlpha = a0 * 0.55; c.font = U.font(12, "IBM Plex Mono", 500); c.textAlign = "center"; c.fillText((i * 0.025).toFixed(2), x, by + 22); c.textAlign = "left"; }
    }
    CS.meta(c, "VOICE  /  1:1", x0, by + 50, { size: 14, a: 0.6 * a0, sp: 3 });
    c.globalAlpha = 1;
  },
});
