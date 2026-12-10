// Negative scan: a scanner band sweeps down and parks on the caption, showing the shot in photographic negative; the words sit inside in deep indigo.
VFX.style({
  id: "vi-negative-scan", name: "Negative Scan", bg: "violet", family: "inverse",
  fonts: ["Inter"],
  desc: "A scanner band sweeps down the frame and parks across his legs, flipping the footage inside it to a glowing photographic negative (black trousers turn white), with the words printed inside in deep indigo.",
  use: "X-ray, 'behind the scenes', analysis and reveal moments; an inverse look built from the footage itself.",
  needs: [],
  render(c, S) {
    const { pg } = VI.page(S, { max: 4, chars: 20 });
    const out = 1 - S.outP;
    const F = s => U.font(s, "Inter", 800);
    const b = pg ? VI.block(c, pg.words, { font: F, size: 104, maxW: 880, maxLines: 2, lh: 1.0, cy: VI.capY(S, 1240), track: -0.03 }) : null;
    const bh = b ? Math.max(400, b.bottom - b.top + 200) : 400;
    const k = U.outQuint(U.inv(0, 0.45, S.lt));
    const cy = U.lerp(400, VI.capY(S, 1240), k) + (b ? (b.top + b.bottom) / 2 - VI.capY(S, 1240) : 0) * k;
    const h = bh * (0.35 + 0.65 * k) * (1 - S.outP * 0.9);
    const y0 = cy - h / 2;
    c.save(); c.beginPath(); c.rect(0, y0, 1080, h); c.clip();
    c.filter = "invert(1) hue-rotate(180deg) saturate(1.4) brightness(1.05)"; c.drawImage(S.footage, 0, 0); c.filter = "none";
    c.fillStyle = "rgba(120,200,255,0.10)"; c.fillRect(0, y0, 1080, h);
    // fine scan lines
    c.fillStyle = "rgba(30,20,80,0.08)"; for (let y = Math.floor(y0); y < y0 + h; y += 4) c.fillRect(0, y, 1080, 1);
    if (b) {
      c.font = F(b.size); c.letterSpacing = (-0.03 * b.size) + "px"; c.textBaseline = "alphabetic";
      VI.allWords(b).forEach(w => {
        const a = U.outCubic(U.wordIn(w, S.lt, 0.16)); if (a <= 0) return;
        c.globalAlpha = out * a; c.fillStyle = w.emph ? "#7a1fd6" : "#140a3c";
        c.fillText(w.w, w.x, w.y + (1 - a) * 18);
      });
      c.letterSpacing = "0px";
    }
    c.restore();
    // band edges
    c.save(); c.globalAlpha = 0.9 * (1 - S.outP);
    c.fillStyle = "#3ff5ff"; c.shadowColor = "#3ff5ff"; c.shadowBlur = 18;
    c.fillRect(0, y0 - 2, 1080, 3); c.fillRect(0, y0 + h - 1, 1080, 3);
    c.restore();
  },
});
