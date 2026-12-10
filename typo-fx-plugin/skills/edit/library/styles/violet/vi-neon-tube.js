// Neon tube: each word ignites on its own beat like a gas tube (stutter, then a steady hum), throwing light on the wall.
VFX.style({
  id: "vi-neon-tube", name: "Neon Tube", bg: "violet", family: "reveal",
  fonts: ["Comfortaa"],
  desc: "Rounded monoline words ignite one by one like real neon tubes: a stutter of flicker, then a steady hot-pink glow spilling light onto the wall.",
  use: "Night-life, music and creator-brand reels where you want the caption to feel like a sign that switched on.",
  needs: [],
  render(c, S) {
    const { pg } = VI.page(S, { max: 4, chars: 20 });
    if (!pg) return;
    const F = s => U.font(s, "Comfortaa", 700);
    const b = VI.block(c, pg.words, { font: F, size: 150, maxW: 920, maxLines: 2, lh: 1.1, cy: VI.capY(S, 1235) });
    const out = 1 - S.outP;
    // flicker state of a word: 0..1
    const lit = (w) => {
      const dt = S.lt - w.t0 + 0.03;
      if (dt < 0) return 0;
      if (dt < 0.34) { const f = Math.floor(dt * 46); const on = U.hash(f * 7.3 + w.i * 13 + S.seed) > dt * 1.6 + 0.12; return on ? 0.55 + 0.45 * U.hash(f + 3) : 0.08; }
      // rare buzz-drop later
      const k = Math.floor(S.lt * 18); const drop = U.hash(k * 3.1 + w.i * 17) > 0.985 ? 0.35 : 1;
      return drop * (0.93 + 0.07 * Math.sin(S.t * 120 + w.i));
    };
    const all = VI.allWords(b);
    let total = 0; all.forEach(w => total += lit(w));
    // light spill on the wall
    if (total > 0) {
      c.save(); c.globalCompositeOperation = "screen";
      const g = c.createRadialGradient(540, b.lines[0].y - 30, 40, 540, b.lines[0].y, 620);
      const a = Math.min(0.42, total / all.length * 0.42) * out;
      g.addColorStop(0, `rgba(255,60,200,${a})`); g.addColorStop(0.5, `rgba(150,40,255,${a * 0.45})`); g.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = g; c.fillRect(0, 500, 1080, 1300); c.restore();
    }
    c.font = F(b.size); c.textBaseline = "alphabetic"; c.textAlign = "left";
    all.forEach(w => {
      const L = lit(w) * out; if (L <= 0) return;
      const hue = w.emph ? VI.C.cyan : "#ff4fd8";
      const core = w.emph ? "#eaffff" : "#fff0fb";
      c.save();
      // tube body (dim coloured) + glow
      c.globalAlpha = L;
      c.shadowColor = hue; c.fillStyle = hue;
      c.shadowBlur = 60; c.fillText(w.w, w.x, w.y);
      c.shadowBlur = 26; c.fillText(w.w, w.x, w.y);
      // hot core
      c.shadowBlur = 8; c.shadowColor = "#ffffff";
      c.lineWidth = b.size * 0.03; c.strokeStyle = core; c.lineJoin = "round";
      c.fillStyle = core; c.fillText(w.w, w.x, w.y);
      c.shadowBlur = 0; c.globalAlpha = L * 0.6; c.strokeStyle = hue; c.lineWidth = b.size * 0.022; c.strokeText(w.w, w.x, w.y);
      c.restore();
    });
  },
});
