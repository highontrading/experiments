// Roller Paint: thick cream roller strokes across the frame; the words are left unpainted, knocked out of the paint.
VFX.style({
  id: "prr-roller-paint", name: "Roller Paint", bg: "rouge-red", family: "inverse", collection: "poster",
  fonts: ["Anton", "Inter"],
  desc: "A paint roller lays thick streaky cream bands across the lower frame, following the voice, and every word is left unpainted, knocked out of the paint so the darkened scene shows through the letters.",
  use: "Fresh starts, makeovers and 'cover it up' messages; strong inverse type for any statement.",
  needs: [], assets: PRR.ALL,
  render(c, S) {
    const K = PRR.C, lt = S.lt, out = PRR.out(S);
    const fontFn = s => U.font(s, "Anton", 400);
    const words = PRR.up(S.words);
    const yBot = 1470, yTopMin = Math.max(S.head.y1 + 250, 820);
    const fb = PRR.fitBox(c, words, 900, yBot - yTopMin, fontFn, 190, 1.42, 40, 0.24);
    const bandH = fb.asc * 1.36;
    const blockH = bandH + (fb.lines.length - 1) * fb.lh;
    const top = yBot - blockH;
    const Pt = U.layer("prr-rp"), g = Pt.c;
    const erode = PRR.img(S, "erode.png");
    fb.lines.forEach((ln, li) => {
      const spoken = ln.words.filter(w => PRR.on(w, lt));
      if (!spoken.length) return;
      const x0 = S.W / 2 - ln.width / 2, last = spoken[spoken.length - 1];
      const tgt = x0 + last.x + last.width + 50;
      const lead = U.lerp(x0 - 40, tgt, U.outCubic(U.inv(last.t0 - 0.06, last.t0 + 0.2, lt)));
      const yb = top + li * fb.lh, y0 = yb - (bandH - fb.asc) / 2 - fb.asc + fb.asc;   // band top
      const bx0 = Math.min(40, x0 - 60), bx1 = spoken.length === ln.words.length ? Math.max(1040, lead) : lead;
      g.save();
      // band body with ragged top and bottom edges
      g.beginPath(); g.moveTo(bx0, y0);
      for (let x = bx0; x <= bx1; x += 12) g.lineTo(x, y0 + U.noise1(x * 0.05 + li * 9) * 5 + (U.hash(x + li) - 0.5) * 4);
      g.lineTo(bx1 + 8, y0 + bandH / 2); 
      for (let x = bx1; x >= bx0; x -= 12) g.lineTo(x, y0 + bandH + U.noise1(x * 0.05 + li * 3 + 40) * 5 + (U.hash(x * 3 + li) - 0.5) * 4);
      g.closePath(); g.fillStyle = li % 3 === 1 ? "#f3e9d3" : K.bone; g.fill();
      g.clip();
      // roller streaks + lap marks
      for (let i = 0; i < 26; i++) { const yy = y0 + U.hash(i * 7 + li) * bandH; g.fillStyle = `rgba(${U.hash(i) > 0.5 ? "255,255,255" : "120,90,60"},${0.05 + U.hash(i * 3) * 0.08})`; g.fillRect(bx0, yy, bx1 - bx0, 1 + U.hash(i * 5) * 3); }
      for (let x = bx0 + 180; x < bx1; x += 230) { g.fillStyle = "rgba(120,90,60,0.07)"; g.fillRect(x, y0, 6, bandH); }
      // wet leading edge
      const wg = g.createLinearGradient(bx1 - 120, 0, bx1, 0); wg.addColorStop(0, "rgba(255,255,255,0)"); wg.addColorStop(1, "rgba(255,255,255,0.35)"); g.fillStyle = wg; g.fillRect(bx1 - 120, y0, 120, bandH);
      g.restore();
      // knock the words out
      g.save(); g.globalCompositeOperation = "destination-out"; g.font = fontFn(fb.size);
      spoken.forEach(w => g.fillText(w.w, x0 + w.x, y0 + (bandH + fb.asc) / 2));
      g.restore();
    });
    // stipple from the roller nap
    if (erode) PRR.erode(g, S, 4 + S.seed, 1, 0.35, 0.35);
    // the scene seen through the letters is darkened so the knockouts read
    const D = U.layer("prr-rp-d"); D.c.filter = "brightness(0.42) saturate(1.2)"; D.c.drawImage(S.footage, 0, 0); D.c.filter = "none";
    D.c.globalCompositeOperation = "destination-in"; D.c.fillRect(0, top - 20, S.W, blockH + 60);
    c.save(); c.globalAlpha = out;
    c.save(); c.beginPath(); fb.lines.forEach((ln, li) => { if (ln.words.some(w => PRR.on(w, lt))) c.rect(0, top + li * fb.lh - 4, S.W, bandH + 8); }); c.clip(); c.drawImage(D.cv, 0, 0); c.restore();
    c.shadowColor = "rgba(10,0,2,0.45)"; c.shadowBlur = 14; c.shadowOffsetY = 6; c.drawImage(Pt.cv, 0, 0);
    c.restore();
    PRR.grain(c, S, 0.2);
  },
});
