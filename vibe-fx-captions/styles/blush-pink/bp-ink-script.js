// Ink Script: calligraphy that writes itself. Each word's glyph contours are traced with a
// growing dash (the "pen"), sweeping left to right, then the ink floods in.
VFX.style({
  id: "bp-ink-script", name: "Ink Script", bg: "blush-pink", family: "reveal",
  fonts: ["Great Vibes"],
  desc: "Each word is hand-lettered in flowing berry calligraphy, its strokes tracing on left to right before the ink floods in.",
  use: "Soft, romantic or beauty talk where the words should feel personally written.",
  needs: [],
  render(c, S) {
    const C = BP.C, lt = S.lt;
    const F = s => U.font(s, "Great Vibes", 400);
    let size = 168;
    size = BP.fitWords(c, S.words, 860, size, F, 80);
    const L = BP.page(c, S, { max: 4, chars: 18, font: F(size), maxW: 900, lh: size * 0.95, cy: 780 });
    if (!L) return;
    const out = BP.out(S);
    c.globalAlpha = out;
    c.textBaseline = "alphabetic"; c.lineCap = "round"; c.lineJoin = "round";
    c.font = F(size);
    for (const w of L.items) {
      const dt = lt - (w.t0 - 0.05);
      if (dt <= 0) continue;
      const wl = Math.max(0.32, Math.min(0.55, w.w.length * 0.06));
      const sweep = U.inOut(dt / wl);                  // pen travel across the word
      const trace = U.outCubic(dt / (wl + 0.15));        // contour length drawn
      const flood = U.smooth(wl * 0.55, wl + 0.25, dt);   // ink fill
      const col = w.emph ? C.rasp : C.berry;
      c.save();
      // soft paper-glow so the ink lifts off the busy areas
      c.shadowColor = "rgba(255,240,244,0.75)"; c.shadowBlur = 18;
      c.beginPath(); c.rect(w.x - 30, w.y - size * 1.1, (w.width + 60) * sweep + 1, size * 1.6); c.clip();
      c.setLineDash([trace * 700 + 1, 3000]);
      c.strokeStyle = col; c.lineWidth = 2.4; c.strokeText(w.w, w.x, w.y);
      c.setLineDash([]);
      c.globalAlpha = out * flood; c.fillStyle = col; c.fillText(w.w, w.x, w.y);
      c.restore();
      // pen nib glint at the writing front
      if (sweep < 1 && sweep > 0.04) {
        const nx = w.x - 10 + (w.width + 20) * sweep, ny = w.y - size * 0.28 + Math.sin(dt * 40) * size * 0.12;
        c.save(); c.globalAlpha = out * (1 - sweep) ; c.fillStyle = col;
        c.beginPath(); c.arc(nx, ny, 5, 0, Math.PI * 2); c.fill(); c.restore();
      }
    }
  },
});
