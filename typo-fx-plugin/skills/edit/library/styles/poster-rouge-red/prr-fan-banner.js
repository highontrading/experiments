// Fan Banner: a hand-painted bedsheet banner stretched across the lower frame like the stands on match day.
VFX.style({
  id: "prr-fan-banner", name: "Fan Banner", bg: "rouge-red", family: "material", collection: "poster",
  fonts: ["Bowlby One", "Caveat"],
  desc: "A rippling white bedsheet banner is stretched across the lower frame on two poles, and the line is brush-painted onto the fabric in black and tomato, soaking into the folds as it is spoken.",
  use: "Support, fandom, shout-outs, celebrations and community moments.",
  needs: [], assets: PRR.ALL,
  render(c, S) {
    const K = PRR.C, lt = S.lt, out = PRR.out(S);
    const rise = U.outBack(U.inv(0, 0.45, lt), 1.2);
    const top = Math.max(S.head.y1 + 470, 1000) + (1 - rise) * 700, bot = 1500 + (1 - rise) * 700;
    const B = U.layer("prr-fb"), g = B.c;
    // sheet with sagging top edge and ripples
    const x0 = 30, x1 = 1050;
    const wave = (x, y) => Math.sin(x * 0.012 + S.t * 1.6) * 9 + Math.sin(x * 0.031 + S.t * 2.3) * 4;
    g.beginPath(); g.moveTo(x0, top);
    for (let x = x0; x <= x1; x += 15) g.lineTo(x, top + Math.sin((x - x0) / (x1 - x0) * Math.PI) * 26 + wave(x) * 0.4);
    for (let x = x1; x >= x0; x -= 15) g.lineTo(x, bot + wave(x + 300));
    g.closePath(); g.fillStyle = "#f4efe4"; g.fill();
    // paint
    g.save(); g.clip(); g.globalCompositeOperation = "multiply";
    const fontFn = s => U.font(s, "Bowlby One", 400);
    const fb = PRR.fitBox(c, PRR.up(S.words), 880, bot - top - 110, fontFn, 140, 1.12, 30, 0.22);
    g.font = fontFn(fb.size);
    const blockH = fb.asc + (fb.lines.length - 1) * fb.lh, y0 = (top + bot) / 2 - blockH / 2 + fb.asc + 10;
    fb.lines.forEach((ln, li) => {
      const lx = S.W / 2 - ln.width / 2;
      ln.words.forEach(w => {
        if (!PRR.on(w, lt)) return;
        const k = U.inv(w.t0 - 0.03, w.t0 + 0.2, lt), x = lx + w.x, y = y0 + li * fb.lh + wave(x) * 0.5;
        g.save(); g.beginPath(); g.rect(x - 10, y - fb.asc * 1.4, (w.width + 20) * k, fb.asc * 2.2); g.clip();
        g.fillStyle = w.emph ? K.tomato : "#141012"; g.fillText(w.w, x, y);
        g.restore();
        PRR.drips(g, x + 6, x + w.width - 6, y - 4, U.inv(w.t0 + 0.2, w.t0 + 2.2, lt), w.i * 7 + 2, w.emph ? K.tomato : "#141012", 2, 40, 6);
      });
    });
    g.restore();
    PRR.erode(g, S, 14, 1, 0.5, 0.25);
    // fabric folds
    const wr = PRR.img(S, "wrinkle.jpg"), cl = PRR.img(S, "cloth.jpg");
    g.save(); g.globalCompositeOperation = "source-atop";
    if (wr) { g.globalAlpha = 0.6; g.globalCompositeOperation = "overlay"; g.fillStyle = PRR.pat(g, wr, S.t * 4, 0, 1.6); g.fillRect(0, top - 40, S.W, bot - top + 80); }
    g.globalCompositeOperation = "source-atop"; g.globalAlpha = 1;
    for (let i = 0; i < 8; i++) { const xx = 80 + i * 130 + Math.sin(S.t + i) * 10; const fg = g.createLinearGradient(xx - 50, 0, xx + 50, 0); fg.addColorStop(0, "rgba(0,0,0,0)"); fg.addColorStop(0.5, "rgba(40,20,20,0.13)"); fg.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = fg; g.fillRect(xx - 50, top - 40, 100, bot - top + 80); }
    if (cl) { g.globalCompositeOperation = "overlay"; g.globalAlpha = 0.25; g.fillStyle = PRR.pat(g, cl, 0, 0, 0.5); g.fillRect(0, top - 40, S.W, bot - top + 80); }
    g.restore();
    // poles
    c.save(); c.globalAlpha = out;
    [x0 - 6, x1 - 10].forEach(px => { const pg = c.createLinearGradient(px, 0, px + 16, 0); pg.addColorStop(0, "#5c5c5c"); pg.addColorStop(0.5, "#d9d9d9"); pg.addColorStop(1, "#4a4a4a"); c.fillStyle = pg; c.fillRect(px, top - 60, 16, 1200); });
    c.shadowColor = "rgba(0,0,0,0.5)"; c.shadowBlur = 30; c.shadowOffsetY = 14; c.drawImage(B.cv, 0, 0);
    c.restore();
    PRR.grain(c, S, 0.22);
  },
});
