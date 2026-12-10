// Reflection floor: a glossy black stage line; words rise out of the floor and stand on it with a mirror reflection fading below.
VFX.style({
  id: "vi-reflect-floor", name: "Mirror Stage", bg: "violet", family: "layout",
  fonts: ["Red Hat Display"],
  desc: "A glossy black stage with a glowing horizon line sits under his waist; each word rises up out of the floor and stands on it with a crisp mirror reflection that fades into the gloss.",
  use: "Premium reveals, launches and award-style statements; feels like a showroom floor.",
  needs: [],
  render(c, S) {
    const { pg } = VI.page(S, { max: 4, chars: 18 });
    if (!pg) return;
    const out = 1 - S.outP, inK = U.outCubic(U.inv(0, 0.45, S.lt));
    const F = s => U.font(s, "Red Hat Display", 900);
    c.font = F(110);
    const size = Math.min(118, U.fit(c, pg.words.map(w => w.w.toUpperCase()).join(" "), 900, 118, F, 50));
    const floor = Math.min(1290, VI.capY(S, 1270));
    c.save(); c.globalAlpha = out * inK;
    // glossy floor band
    const g = c.createLinearGradient(0, floor, 0, floor + 230);
    g.addColorStop(0, "rgba(6,3,18,0.92)"); g.addColorStop(1, "rgba(6,3,18,0)");
    c.fillStyle = g; c.fillRect(0, floor, 1080, 230);
    const lg = c.createLinearGradient(70, 0, 1010, 0);
    lg.addColorStop(0, "rgba(199,182,255,0)"); lg.addColorStop(0.5, "rgba(230,220,255,1)"); lg.addColorStop(1, "rgba(199,182,255,0)");
    c.fillStyle = lg; c.shadowColor = "#b48cff"; c.shadowBlur = 20; c.fillRect(70 + 470 * (1 - inK), floor - 1, 940 * inK, 3); c.shadowBlur = 0;
    c.restore();
    // words on one line, standing on the floor
    const ws = pg.words.map(w => ({ ...w, w: w.w.toUpperCase() }));
    c.font = F(size); c.letterSpacing = (0.04 * size) + "px";
    const sp = c.measureText(" ").width; let total = 0; const wd = ws.map(w => c.measureText(w.w).width); total = wd.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
    let x = 540 - total / 2;
    c.save(); c.textBaseline = "alphabetic";
    ws.forEach((w, j) => {
      const k = U.outCubic(U.inv(w.t0 - 0.06, w.t0 + 0.32, S.lt));
      if (k > 0) {
        const rise = (1 - k) * size * 0.95;
        // standing word (clipped above floor)
        c.save(); c.beginPath(); c.rect(0, 0, 1080, floor - 4); c.clip();
        const fg = c.createLinearGradient(0, floor - size * 0.8, 0, floor);
        fg.addColorStop(0, "#ffffff"); fg.addColorStop(1, w.emph ? "#7ff8ff" : "#cdbdff");
        c.globalAlpha = out; c.fillStyle = fg; c.fillText(w.w, x, floor - 10 + rise); c.restore();
        // reflection (clipped below floor)
        c.save(); c.beginPath(); c.rect(0, floor + 2, 1080, 400); c.clip();
        c.translate(0, 2 * floor + 4); c.scale(1, -1);
        c.globalAlpha = out * 0.32; c.fillStyle = w.emph ? "#7ff8ff" : "#cdbdff"; c.fillText(w.w, x, floor - 10 + rise); c.restore();
      }
      x += wd[j] + sp;
    });
    c.restore();
    // fade the reflection into the gloss
    c.save(); const fade = c.createLinearGradient(0, floor + 10, 0, floor + size * 0.9);
    fade.addColorStop(0, "rgba(6,3,18,0)"); fade.addColorStop(1, `rgba(6,3,18,${0.85 * out * inK})`);
    c.fillStyle = fade; c.fillRect(0, floor + 10, 1080, size * 0.9); c.restore();
    c.letterSpacing = "0px";
  },
});
