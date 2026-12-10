// Marker Markup: black marker handwriting scrawled over the frame, key word looped in acid yellow, arrows at him.
VFX.style({
  id: "prr-marker-markup", name: "Marker Markup", bg: "rouge-red", family: "emphasis", collection: "poster",
  fonts: ["Permanent Marker", "Caveat"],
  desc: "The line is scrawled across the frame in fat black marker as it is spoken; the key word gets looped in acid yellow, an arrow points at his head and a squiggle underlines the end.",
  use: "Hot takes, reactions and commentary where you are marking up your own footage.",
  needs: [], assets: PRR.ALL,
  render(c, S) {
    const K = PRR.C, lt = S.lt;
    const fontFn = s => U.font(s, "Permanent Marker", 400);
    const fit = PRR.fit(c, S.words, 880, 4, 128, fontFn, 56, 0.22);
    c.font = fontFn(fit.size); const asc = PRR.cap(c), lh = asc * 1.42;
    const top = Math.max(640, S.head.y1 + 120);
    const out = PRR.out(S);
    c.save(); c.globalAlpha = out; c.textBaseline = "alphabetic";
    const boxes = [];
    fit.lines.forEach((ln, li) => {
      const x0 = S.W / 2 - ln.width / 2 + (li % 2 ? 26 : -18), y = top + asc + li * lh;
      ln.words.forEach((w, wi) => {
        const x = x0 + w.x, rot = (U.hash(w.i * 3.3 + S.seed) - 0.5) * 0.07;
        boxes.push({ w, x, y, rot });
        if (!PRR.on(w, lt)) return;
        const k = U.inv(w.t0 - 0.03, w.t0 + Math.max(0.16, (w.t1 - w.t0) * 0.8), lt);
        c.save(); c.translate(x, y); c.rotate(rot);
        c.beginPath(); c.rect(-12, -asc * 1.5, (w.width + 24) * k, asc * 2.2); c.clip();
        c.font = fontFn(fit.size);
        c.fillStyle = "rgba(10,8,9,0.35)"; c.fillText(w.w, 1.5, 2);
        c.fillStyle = "#0e0b0c"; c.fillText(w.w, 0, 0);
        c.restore();
      });
    });
    // doodles
    c.lineCap = "round"; c.lineJoin = "round";
    const f = PRR.boil(S, 8);
    boxes.forEach(b => {
      if (!b.w.emph || !PRR.on(b.w, lt)) return;
      const p = U.inv(b.w.t0 + 0.05, b.w.t0 + 0.45, lt);
      c.strokeStyle = K.acid; c.lineWidth = 9;
      PRR.drawPath(c, PRR.loop(b.x + b.w.width / 2, b.y - asc * 0.45, b.w.width / 2 + 34, asc * 0.9, b.w.i + f * 0.1), p);
    });
    const first = boxes[0];
    if (first && PRR.on(first.w, lt)) {
      const p = U.inv(first.w.t0 + 0.1, first.w.t0 + 0.5, lt);
      const [sh, hl, hr] = PRR.arrow(S.head.x1 + 190, S.head.y0 + 40, S.head.x1 + 18, S.head.cy, -0.35, 3, 30);
      c.strokeStyle = K.acid; c.lineWidth = 8;
      PRR.drawPath(c, sh, p); if (p >= 1) { PRR.drawPath(c, hl, 1); PRR.drawPath(c, hr, 1); }
      c.save(); c.globalAlpha = out * U.clamp(p * 2); c.fillStyle = K.acid; c.font = U.font(52, "Caveat", 700); c.translate(S.head.x1 + 120, S.head.y0 - 4); c.rotate(-0.12); c.fillText("this guy", 0, 0); c.restore();
    }
    const last = boxes[boxes.length - 1];
    if (last && lt > last.w.t1) {
      const p = U.inv(last.w.t1, last.w.t1 + 0.35, lt);
      const pts = []; const x0 = last.x - 10, x1 = last.x + last.w.width + 20;
      for (let i = 0; i <= 24; i++) pts.push([x0 + (x1 - x0) * i / 24, last.y + 26 + Math.sin(i * 1.3) * 9]);
      c.strokeStyle = K.acid; c.lineWidth = 7; PRR.drawPath(c, pts, p);
    }
    c.restore();
    PRR.grain(c, S, 0.2);
  },
});
