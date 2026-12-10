// Race Bib: a crinkled paper race number pinned to his chest with four safety pins, the line printed as his bib.
VFX.style({
  id: "prr-race-bib", name: "Race Bib", bg: "rouge-red", family: "format", collection: "poster",
  fonts: ["Archivo Black", "Inter"],
  desc: "A crinkled Tyvek race bib is pinned to his chest with four safety pins and moves with him; the line prints onto it in heavy black where the runner number would be, between a tomato header and a cobalt sponsor strip.",
  use: "Fitness, goals, challenges and 'day one' journeys: wear the message.",
  needs: [], assets: PRR.ALL,
  render(c, S) {
    const K = PRR.C, lt = S.lt, out = PRR.out(S);
    const bw = U.clamp(S.body.w * 0.66, 380, 600), bh = bw * 0.78;
    const cx = S.body.cx + S.body.w * 0.02, cy = S.head.y1 + (S.head.h) * 0.6 + bh * 0.55 + 40;
    const k = U.outBack(U.inv(0, 0.35, lt), 1.6);
    c.save(); c.globalAlpha = out; c.translate(cx, cy); c.rotate(0.025 + Math.sin(S.t * 1.3) * 0.006); c.scale(k, k);
    c.shadowColor = "rgba(30,10,10,0.35)"; c.shadowBlur = 12; c.shadowOffsetY = 6;
    c.fillStyle = "#f9f8f4"; U.rr(c, -bw / 2, -bh / 2, bw, bh, 10); c.fill(); c.shadowColor = "transparent";
    c.save(); U.rr(c, -bw / 2, -bh / 2, bw, bh, 10); c.clip();
    c.fillStyle = K.tomato; c.fillRect(-bw / 2, -bh / 2, bw, bh * 0.17);
    c.fillStyle = K.cobalt; c.fillRect(-bw / 2, bh / 2 - bh * 0.13, bw, bh * 0.13);
    c.fillStyle = "#fff"; c.font = U.font(bh * 0.075, "Inter", 900); c.textAlign = "center"; c.letterSpacing = "4px";
    c.fillText("RED ROOM 10K  ·  2026", 0, -bh / 2 + bh * 0.115);
    c.font = U.font(bh * 0.05, "Inter", 800); c.fillText("HYDRATE · FUEL · SPEAK UP", 0, bh / 2 - bh * 0.045); c.letterSpacing = "0px";
    // printed line
    const fontFn = s => U.font(s, "Archivo Black", 400);
    const fb = PRR.fitBox(c, PRR.up(S.words), bw - 50, bh * 0.62, fontFn, 120, 1.08, 18, 0.22);
    c.font = fontFn(fb.size); c.textAlign = "left";
    const blockH = fb.asc + (fb.lines.length - 1) * fb.lh, y0 = -bh / 2 + bh * 0.17 + (bh * 0.7 - blockH) / 2 + fb.asc;
    fb.lines.forEach((ln, li) => ln.words.forEach(w => {
      if (!PRR.on(w, lt)) return;
      c.globalAlpha = out * U.clamp(PRR.k(w, lt, 0.08) * 1.4); c.fillStyle = w.emph ? K.tomato : "#141012";
      c.fillText(w.w, -ln.width / 2 + w.x, y0 + li * fb.lh);
    }));
    c.globalAlpha = out;
    // crinkles + fabric shading from his tee
    const wr = PRR.img(S, "wrinkle.jpg");
    if (wr) { c.globalCompositeOperation = "overlay"; c.globalAlpha = 0.7 * out; c.fillStyle = PRR.pat(c, wr, 200, 80, 0.7); c.fillRect(-bw, -bh, bw * 2, bh * 2); }
    c.globalCompositeOperation = "source-over"; c.globalAlpha = out;
    const sh = c.createLinearGradient(-bw / 2, 0, bw / 2, 0); sh.addColorStop(0, "rgba(0,0,0,0.18)"); sh.addColorStop(0.5, "rgba(0,0,0,0)"); sh.addColorStop(1, "rgba(0,0,0,0.22)"); c.fillStyle = sh; c.fillRect(-bw, -bh, bw * 2, bh * 2);
    c.restore();
    // safety pins
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy], i) => {
      const px = sx * (bw / 2 - 26), py = sy * (bh / 2 - 22);
      c.save(); c.translate(px, py); c.rotate(sx * 0.5 + sy * 0.2);
      const mg = c.createLinearGradient(-30, -6, 30, 6); mg.addColorStop(0, "#8d8f94"); mg.addColorStop(0.5, "#f2f3f5"); mg.addColorStop(1, "#6d6f74");
      c.strokeStyle = mg; c.lineWidth = 3.2; c.lineCap = "round";
      c.beginPath(); c.moveTo(-26, -3); c.lineTo(22, -3); c.arc(22, 0, 3, -Math.PI / 2, Math.PI / 2); c.lineTo(-24, 3); c.stroke();
      c.fillStyle = mg; c.fillRect(-32, -6, 10, 12);
      c.restore();
    });
    c.restore();
    PRR.grain(c, S, 0.2);
  },
});
