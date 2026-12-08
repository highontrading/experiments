// Soap Bubbles: each word floats up inside its own iridescent soap bubble and bobs in place;
// when the phrase changes, the old bubbles pop into rings of droplets.
VFX.style({
  id: "bp-soap-bubbles", name: "Soap Bubbles", bg: "blush-pink", family: "kinetic",
  fonts: ["Quicksand"],
  desc: "Every word floats up inside its own iridescent soap bubble and bobs gently, and the bubbles pop into droplet rings when the phrase moves on.",
  use: "Light, airy, dreamy lines; skincare, bath and self-care content.",
  needs: [],
  render(c, S) {
    const C = BP.C, lt = S.lt, out = BP.out(S);
    const F = s => U.font(s, "Quicksand", 700);
    const pages = U.pages(S.words, { max: 3, chars: 16 });
    let cur = 0; pages.forEach((p, i) => { if (lt >= p.t0 - 0.06) cur = i; });
    const draw = (pg, popAt) => {
      const n = pg.words.length;
      const size = BP.fitWords(c, pg.words, 250, 86, F, 40);
      c.font = F(size); c.textBaseline = "middle"; c.textAlign = "center";
      pg.words.forEach((w, j) => {
        const ww = c.measureText(w.w).width;
        const r = Math.max(105, ww / 2 + 36);
        const slotX = n === 1 ? 540 : U.lerp(540 - Math.min(330, 150 * (n - 1)), 540 + Math.min(330, 150 * (n - 1)), j / (n - 1));
        const slotY = 1150 + (j % 2 ? -70 : 50);
        const dt = lt - w.t0 + 0.08; if (dt <= 0) return;
        const rise = U.outCubic(dt / 0.6);
        const x = slotX + Math.sin(S.t * 1.6 + w.i * 2) * 10;
        const y = U.lerp(1500, slotY, rise) + Math.sin(S.t * 2.1 + w.i) * 12;
        const sinceP = popAt != null ? lt - popAt - j * 0.05 : -1;
        if (sinceP >= 0) {           // pop
          const k = sinceP / 0.3; if (k > 1) return;
          c.save(); c.globalAlpha = out * (1 - k);
          for (let d = 0; d < 12; d++) { const an = d / 12 * Math.PI * 2; const rr = r * (1 + k * 0.5); c.fillStyle = "rgba(255,255,255,0.9)"; c.beginPath(); c.arc(x + Math.cos(an) * rr, y + Math.sin(an) * rr, 4 * (1 - k) + 1, 0, Math.PI * 2); c.fill(); }
          c.restore(); return;
        }
        const grow = U.outBack(U.clamp(dt / 0.35), 1.6);
        const rr = r * grow;
        c.save(); c.globalAlpha = out;
        // film: transparent centre, iridescent rim
        const g = c.createRadialGradient(x, y, rr * 0.55, x, y, rr);
        g.addColorStop(0, "rgba(255,255,255,0.22)"); g.addColorStop(0.75, "rgba(255,255,255,0.3)"); g.addColorStop(1, "rgba(255,255,255,0.7)");
        c.fillStyle = g; c.beginPath(); c.arc(x, y, rr, 0, Math.PI * 2); c.fill();
        const ir = c.createLinearGradient(x - rr, y - rr, x + rr, y + rr);
        const sh = (S.t * 0.3 + w.i * 0.2) % 1;
        ir.addColorStop(0, "rgba(160,220,255,0.75)"); ir.addColorStop(U.clamp(0.3 + sh * 0.2), "rgba(255,160,220,0.75)"); ir.addColorStop(0.7, "rgba(255,240,170,0.7)"); ir.addColorStop(1, "rgba(190,160,255,0.75)");
        c.strokeStyle = ir; c.lineWidth = 6; c.beginPath(); c.arc(x, y, rr - 2, 0, Math.PI * 2); c.stroke();
        c.fillStyle = "rgba(255,255,255,0.85)"; c.beginPath(); c.ellipse(x - rr * 0.42, y - rr * 0.48, rr * 0.2, rr * 0.09, -0.7, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.arc(x + rr * 0.5, y + rr * 0.45, rr * 0.05, 0, Math.PI * 2); c.fill();
        // word
        c.globalAlpha = out * U.clamp(grow);
        c.shadowColor = "rgba(255,255,255,0.9)"; c.shadowBlur = 10;
        c.fillStyle = w.emph ? C.rasp : C.berry; c.font = F(size); c.fillText(w.w, x, y + 3);
        c.restore();
      });
    };
    if (cur > 0) draw(pages[cur - 1], pages[cur].t0 - 0.06);
    draw(pages[cur], null);
    c.textAlign = "left";
  },
});
