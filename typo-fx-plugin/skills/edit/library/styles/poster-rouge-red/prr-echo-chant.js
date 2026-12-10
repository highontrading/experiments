// Echo Chant: the line lands in solid condensed type while the phrase being said echoes down the wall behind him like a chant.
VFX.style({
  id: "prr-echo-chant", name: "Echo Chant", bg: "rouge-red", family: "kinetic", collection: "poster",
  fonts: ["League Gothic", "Inter"],
  desc: "Behind him the phrase being said repeats down the whole wall in outline echoes that roll like a stadium chant, while the line itself builds up in solid condensed type across his legs.",
  use: "Mantras, catchphrases and repeated hooks: anything the crowd should chant back.",
  needs: ["cut"], assets: PRR.ALL,
  render(c, S) {
    const K = PRR.C, lt = S.lt, out = PRR.out(S);
    const fontFn = s => U.font(s, "League Gothic", 400);
    const pages = U.pages(PRR.up(S.words), { max: 3, chars: 16 });
    const cur = U.pageAt(pages, lt);
    const L = U.layer("prr-echo"), g = L.c;
    if (cur && lt >= cur.t0 - 0.05) {
      const full = cur.words.map(w => w.w).join(" "), txt = cur.words.filter(w => PRR.on(w, lt)).map(w => w.w).join(" ");
      g.font = fontFn(100); const s = Math.min(330, 100 * 1100 / Math.max(1, g.measureText(full).width));
      g.font = fontFn(s); g.textAlign = "center"; g.lineJoin = "round";
      const asc = PRR.cap(g), step = asc * 1.06, ph = ((lt - cur.t0) * 1.4) % 1;
      const pop = U.outCubic(U.inv(cur.t0 - 0.05, cur.t0 + 0.25, lt));
      for (let i = -1; i < 9; i++) {
        const y = 300 + (i + ph) * step;
        const a = (0.35 + 0.65 * (1 - Math.abs((y - 900) / 900))) * pop;
        if (i % 3 === 1) { g.globalAlpha = a * 0.85; g.fillStyle = K.bone; g.fillText(txt, S.W / 2, y); }
        else { g.globalAlpha = a; g.lineWidth = 4; g.strokeStyle = K.bone; g.strokeText(txt, S.W / 2, y); }
      }
      g.globalAlpha = 1;
    }
    PRR.light(g, S, 0.45);
    PRR.personShadow(g, S, 26, 14, 22, 0.45);
    c.save(); c.globalAlpha = out * 0.8; c.drawImage(L.cv, 0, 0); c.restore();
    S.person(c);
    // solid lines across his legs
    const yTop = PRR.legsTop(S), yBot = 1490;
    const fb = PRR.fitBox(c, PRR.up(S.words), 960, yBot - yTop, fontFn, 230, 1.0, 50, 0.2);
    c.save(); c.globalAlpha = out; c.font = fontFn(fb.size);
    fb.lines.forEach((ln, li) => {
      const x0 = S.W / 2 - ln.width / 2, y = yTop + fb.asc + li * fb.lh;
      ln.words.forEach(w => {
        if (!PRR.on(w, lt)) return;
        const k = U.outBack(PRR.k(w, lt, 0.18), 2);
        c.save(); c.translate(x0 + w.x + w.width / 2, y - fb.asc / 2); c.scale(k, k);
        c.lineJoin = "round"; c.lineWidth = fb.size * 0.08; c.strokeStyle = "rgba(10,2,4,0.9)"; c.strokeText(w.w, -w.width / 2, fb.asc / 2); c.fillStyle = "rgba(10,2,4,0.7)"; c.fillText(w.w, -w.width / 2 + 5, fb.asc / 2 + 6);
        c.fillStyle = w.emph ? K.acid : K.bone; c.fillText(w.w, -w.width / 2, fb.asc / 2); c.restore();
      });
    });
    c.restore();
    PRR.grain(c, S, 0.22);
  },
});
