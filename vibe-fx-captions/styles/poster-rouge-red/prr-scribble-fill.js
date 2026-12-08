// Scribble Fill: the wall behind him gets furiously coloured in with black marker zigzags; white handwriting over his legs.
VFX.style({
  id: "prr-scribble-fill", name: "Scribble Fill", bg: "rouge-red", family: "person", collection: "poster",
  fonts: ["Caveat", "Inter"],
  desc: "Frantic black marker zigzags colour in the whole wall behind him in a few strokes, red still peeking through, so he pops like a cut-out, and the line is handwritten in thick white and acid marker below.",
  use: "Personal stories, journaling vibes and raw honest takes with a sketchbook feel.",
  needs: ["cut"], assets: PRR.ALL,
  render(c, S) {
    const K = PRR.C, lt = S.lt, out = PRR.out(S);
    const L = U.layer("prr-scr"), g = L.c;
    g.strokeStyle = "#0d0a0b"; g.lineCap = "round"; g.lineJoin = "round";
    const bands = 9, bh = 1920 / bands;
    for (let b = 0; b < bands; b++) {
      const t0 = 0.02 + b * 0.05, p = U.inv(t0, t0 + 0.32, lt);
      if (p <= 0) continue;
      for (let pass = 0; pass < 2; pass++) {
        const pts = PRR.zigzag(-60, b * bh - 40 + pass * 20, 1200, bh + 80, 40 + pass * 14, b * 7 + 1 + pass * 31, pass ? -0.5 : 0.35).map(([x, y], i) => [x + U.noise1(i * 0.7 + b) * 10, y + U.noise1(i * 0.9 + b + 3) * 14]);
        if ((b + pass) % 2) pts.reverse();
        g.lineWidth = 22 + U.hash(b + pass) * 10; g.globalAlpha = pass ? 0.75 : 0.93;
        PRR.drawPath(g, pts, U.inv(pass * 0.15, 1, p));
      }
    }
    PRR.erode(g, S, 3, 1, 1.3, 0.35);
    c.save(); c.globalAlpha = out; c.drawImage(L.cv, 0, 0); c.restore();
    // white rim so he pops
    c.save(); c.globalAlpha = out * U.smooth(0.2, 0.6, lt); c.drawImage(PRR.ring(S, K.bone, 7, 2, 0.2), 0, 0, S.W, S.H); c.restore();
    S.person(c);
    // handwriting
    const fontFn = s => U.font(s, "Caveat", 700);
    const yTop = PRR.legsTop(S), yBot = 1490;
    const fb = PRR.fitBox(c, S.words, 940, yBot - yTop, fontFn, 190, 0.95, 50, 0.22);
    c.save(); c.globalAlpha = out; c.font = fontFn(fb.size);
    fb.lines.forEach((ln, li) => {
      const x0 = S.W / 2 - ln.width / 2 + (li % 2 ? 20 : -20), y = yTop + fb.asc + li * fb.lh;
      ln.words.forEach(w => {
        if (!PRR.on(w, lt)) return;
        const k = U.inv(w.t0 - 0.03, w.t0 + Math.max(0.16, (w.t1 - w.t0) * 0.8), lt);
        c.save(); c.translate(x0 + w.x, y); c.rotate((U.hash(w.i + S.seed) - 0.5) * 0.06);
        c.beginPath(); c.rect(-10, -fb.asc * 1.6, (w.width + 20) * k, fb.asc * 2.6); c.clip();
        c.lineJoin = "round"; c.lineWidth = fb.size * 0.12; c.strokeStyle = "#0d0a0b"; c.strokeText(w.w, 0, 0);
        c.fillStyle = w.emph ? K.acid : "#fbf7ee"; c.fillText(w.w, 0, 0);
        c.restore();
        if (w.emph) { const p = U.inv(w.t0 + 0.2, w.t0 + 0.5, lt); c.strokeStyle = K.acid; c.lineWidth = 7; c.lineCap = "round"; PRR.drawPath(c, PRR.loop(x0 + w.x + w.width / 2, y - fb.asc * 0.35, w.width / 2 + 30, fb.asc * 0.85, w.i * 3), p); }
      });
    });
    c.restore();
    PRR.grain(c, S, 0.22);
  },
});
