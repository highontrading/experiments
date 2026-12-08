// Slot reel: every word gets its own slot window that spins a blur of letters and lands on the word with a mechanical overshoot.
VFX.style({
  id: "vi-slot-reel", name: "Slot Reel", bg: "violet", family: "kinetic",
  fonts: ["Bungee", "JetBrains Mono"],
  desc: "Each word drops into its own chrome-rimmed slot window that spins through a motion-blurred reel of letters and clunks to a stop on the spoken word.",
  use: "Reveals, numbers, wins and 'guess what' moments: turns the line into a jackpot.",
  needs: [],
  render(c, S) {
    const { pg } = VI.page(S, { max: 3, chars: 14 });
    if (!pg) return;
    const F = s => U.font(s, "Bungee", 400);
    const b = VI.block(c, pg.words, { font: F, size: 96, maxW: 820, maxLines: 2, lh: 1.55, cy: 1215, upper: true, gap: 0.62 });
    const sz = b.size, out = 1 - S.outP;
    c.save(); c.globalAlpha = out; c.font = F(sz); c.textBaseline = "alphabetic"; c.textAlign = "center";
    VI.allWords(b).forEach(w => {
      if (S.lt < w.t0 - 0.12) return;
      const open = U.outBack(U.inv(w.t0 - 0.12, w.t0 + 0.06, S.lt), 1.5);
      const p = U.inv(w.t0 - 0.06, w.t0 + 0.34, S.lt);
      const padX = sz * 0.22, top = w.y - sz * 0.98, hh = sz * 1.22, x0 = w.x - padX, ww = w.width + padX * 2;
      // window
      c.save(); c.translate(w.cx, top + hh / 2); c.scale(1, open); c.translate(-w.cx, -(top + hh / 2));
      U.rr(c, x0, top, ww, hh, 16);
      const g = c.createLinearGradient(0, top, 0, top + hh);
      g.addColorStop(0, "#07040f"); g.addColorStop(0.5, "#231a48"); g.addColorStop(1, "#07040f");
      c.fillStyle = g; c.fill();
      c.lineWidth = 5; c.strokeStyle = VI.chrome(c, top, top + hh); c.stroke();
      c.clip();
      // reel strip: offset scrolls from many rows above down to 0 with overshoot
      const ease = p >= 1 ? 1 : U.outBack(p, 1.2);
      const rows = 7, off = (1 - ease) * rows * hh;
      const speed = (1 - U.outCubic(p)) * 1;
      for (let r = 0; r <= rows; r++) {
        const y = w.y + off - r * hh;
        if (y < top - hh || y > top + hh * 2.2) continue;
        const txt = r === 0 ? w.w : [...w.w].map((_, j) => VI.glyph(j * 7 + r * 31 + w.i * 3)).join("").replace(/[^A-Z0-9]/g, "X");
        const col = r === 0 ? (w.emph ? "#ffe45f" : "#ffffff") : "#c7b6ff";
        // motion blur ghosts
        const n = speed > 0.05 ? 4 : 1;
        for (let k = 0; k < n; k++) { c.globalAlpha = out * (n > 1 ? 0.28 : 1); c.fillStyle = col; c.fillText(txt, w.cx, y - k * speed * 26); }
      }
      c.globalAlpha = out;
      // glass shading
      const sh = c.createLinearGradient(0, top, 0, top + hh);
      sh.addColorStop(0, "rgba(0,0,0,0.75)"); sh.addColorStop(0.28, "rgba(0,0,0,0)"); sh.addColorStop(0.72, "rgba(0,0,0,0)"); sh.addColorStop(1, "rgba(0,0,0,0.75)");
      c.fillStyle = sh; c.fillRect(x0, top, ww, hh);
      c.fillStyle = "rgba(255,255,255,0.08)"; c.fillRect(x0, top, ww, hh * 0.42);
      c.restore();
    });
    c.restore();
  },
});
