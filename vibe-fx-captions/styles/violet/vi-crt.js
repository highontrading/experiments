// CRT phosphor: a little curved CRT screen powers on (line, then bloom) and shows the words in glowing VT323 with scanlines and a rolling bar.
VFX.style({
  id: "vi-crt", name: "CRT Phosphor", bg: "violet", family: "format",
  fonts: ["VT323"],
  desc: "A curved CRT screen powers on with the classic white line and bloom, then shows each spoken word in glowing phosphor pixels with scanlines, RGB fringing and a rolling refresh bar.",
  use: "Retro-computing, nostalgia, gaming and lo-fi music reels.",
  needs: [],
  render(c, S) {
    const out = 1 - S.outP;
    const X0 = 100, Y0 = 1040, Wd = 880, Ht = 400;
    const on = U.inv(0.0, 0.3, S.lt);
    const sy = on < 0.5 ? 0.01 + U.inCubic(on * 2) * 0.05 : 0.06 + U.outBack((on - 0.5) * 2, 1.4) * 0.94;
    const sx = on < 0.5 ? U.outCubic(on * 2) : 1;
    const offK = S.outP;
    c.save(); c.globalAlpha = 1 - offK * 0.4;
    c.translate(540, Y0 + Ht / 2); c.scale(sx * (1 - offK * 0.9), sy * (1 - offK * 0.97)); c.translate(-540, -(Y0 + Ht / 2));
    // bezel + screen
    U.rr(c, X0 - 24, Y0 - 24, Wd + 48, Ht + 48, 46); c.fillStyle = "#120d22"; c.fill();
    U.rr(c, X0, Y0, Wd, Ht, 40);
    const sg = c.createRadialGradient(540, Y0 + Ht / 2, 50, 540, Y0 + Ht / 2, Wd * 0.62);
    sg.addColorStop(0, "#1b1640"); sg.addColorStop(1, "#05030c");
    c.fillStyle = sg; c.fill();
    c.save(); U.rr(c, X0, Y0, Wd, Ht, 40); c.clip();
    if (on < 0.55) { c.fillStyle = `rgba(255,255,255,${1 - on})`; c.fillRect(X0, Y0, Wd, Ht); }
    // words
    const { pg } = VI.page(S, { max: 4, chars: 16 });
    if (pg) {
      const F = s => U.font(s, "VT323", 400);
      const b = VI.block(c, pg.words, { font: F, size: 140, maxW: Wd - 120, maxLines: 2, lh: 0.95, cy: Y0 + Ht / 2 + 36, upper: true });
      c.font = F(b.size); c.textBaseline = "alphabetic";
      const jit = U.noise1(S.t * 30) * 1.5;
      VI.allWords(b).forEach(w => {
        if (S.lt < w.t0 - 0.03) return;
        const fl = 1 - U.inv(w.t0 - 0.03, w.t0 + 0.15, S.lt);
        const col = w.emph ? "#ffd36b" : "#c9fff6";
        c.globalCompositeOperation = "lighter";
        c.globalAlpha = 0.5; c.fillStyle = "#ff2b8a"; c.fillText(w.w, w.x - 3 + jit, w.y);
        c.fillStyle = "#2b6bff"; c.fillText(w.w, w.x + 3 + jit, w.y);
        c.globalCompositeOperation = "source-over";
        c.globalAlpha = 1; c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 18 + 30 * fl; c.fillText(w.w, w.x + jit, w.y); c.shadowBlur = 0;
      });
    }
    // scanlines + rolling bar + vignette
    c.globalAlpha = 1; c.fillStyle = "rgba(0,0,0,0.32)";
    for (let y = Y0; y < Y0 + Ht; y += 5) c.fillRect(X0, y, Wd, 2);
    const ry = Y0 + ((S.t * 0.35) % 1) * (Ht + 120) - 60;
    const rg = c.createLinearGradient(0, ry - 60, 0, ry + 60); rg.addColorStop(0, "rgba(255,255,255,0)"); rg.addColorStop(0.5, "rgba(255,255,255,0.07)"); rg.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = rg; c.fillRect(X0, ry - 60, Wd, 120);
    const vg = c.createRadialGradient(540, Y0 + Ht / 2, Ht * 0.5, 540, Y0 + Ht / 2, Wd * 0.62); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,0.6)");
    c.fillStyle = vg; c.fillRect(X0, Y0, Wd, Ht);
    // glass glare
    c.fillStyle = "rgba(255,255,255,0.05)"; c.beginPath(); c.ellipse(420, Y0 + 60, 380, 70, -0.05, 0, Math.PI * 2); c.fill();
    c.restore();
    c.restore();
  },
});
