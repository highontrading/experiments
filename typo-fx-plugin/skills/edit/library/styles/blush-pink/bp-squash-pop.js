// Squash Pop: rubbery words drop in, squash flat on landing, stretch back up and settle,
// with a contact shadow that breathes with every bounce.
VFX.style({
  id: "bp-squash-pop", name: "Squash Pop", bg: "blush-pink", family: "kinetic",
  fonts: ["Fredoka"],
  desc: "Rounded berry words drop in on their beat, squash flat as they land, stretch back up and wobble to rest over a breathing contact shadow.",
  use: "Upbeat tips, punchy lists and bouncy, high-energy delivery.",
  needs: [],
  render(c, S) {
    const C = BP.C, lt = S.lt, out = BP.out(S);
    const F = s => U.font(s, "Fredoka", 700);
    const size = BP.fitWords(c, S.words, 820, 140, F, 70);
    const L = BP.page(c, S, { max: 3, chars: 14, font: F(size), maxW: 880, lh: size * 1.12, cy: 800, gap: size * 0.26 });
    if (!L) return;
    c.font = F(size); c.textBaseline = "alphabetic";
    const fall = 0.17;
    for (const w of L.items) {
      const dt = lt - w.t0 + 0.08; if (dt <= 0) continue;
      let y = 0, sx = 1, sy = 1;
      if (dt < fall) {                                   // falling, stretched
        const k = U.inCubic(dt / fall);
        y = -(1 - k) * 260; sx = 0.86; sy = 1.2;
      } else {                                           // impact: squash then damped stretch
        const t = dt - fall;
        const e = Math.exp(-t * 7) * Math.cos(t * 26);
        sy = 1 - 0.32 * e; sx = 1 + 0.26 * e;
        y = -Math.max(0, Math.sin(Math.min(t, 0.24) / 0.24 * Math.PI)) * 26 * Math.exp(-t * 4);
      }
      const bx = w.x + w.width / 2, by = w.y;
      // contact shadow
      const sh = dt < fall ? U.inCubic(dt / fall) : 1;
      c.save(); c.globalAlpha = out * 0.22 * sh; c.fillStyle = C.berry;
      c.beginPath(); c.ellipse(bx, by + 14, w.width * 0.5 * sx * (0.6 + 0.4 * sh), 11 * sx, 0, 0, Math.PI * 2); c.fill(); c.restore();
      c.save(); c.globalAlpha = out * U.clamp(dt / 0.05);
      c.translate(bx, by + y); c.scale(sx, sy);
      c.lineJoin = "round";
      c.strokeStyle = "#fff6f8"; c.lineWidth = 16; c.strokeText(w.w, -w.width / 2, 0);
      const g = c.createLinearGradient(0, -size * 0.75, 0, 0);
      if (w.emph) { g.addColorStop(0, "#ff5c93"); g.addColorStop(1, C.rasp); } else { g.addColorStop(0, "#7d1d45"); g.addColorStop(1, C.berry); }
      c.fillStyle = g; c.fillText(w.w, -w.width / 2, 0);
      c.globalAlpha *= 0.35; c.fillStyle = "#fff"; c.save(); c.beginPath(); c.rect(-w.width / 2, -size * 0.72, w.width, size * 0.16); c.clip(); c.fillText(w.w, -w.width / 2, 0); c.restore();
      c.restore();
    }
  },
});
