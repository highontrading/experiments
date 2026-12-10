// Lipstick Circle: a soft serif caption; the key word gets circled in waxy cherry lipstick,
// a loose hand-drawn loop that overshoots, finished with a quick swoosh underline.
VFX.style({
  id: "bp-lipstick-circle", name: "Lipstick Circle", bg: "blush-pink", family: "emphasis",
  fonts: ["Fraunces"],
  desc: "A soft serif caption where the key word gets circled by hand in waxy cherry lipstick, a loose looping scribble with a flicked swoosh underneath.",
  use: "Tips and reviews where one word is the takeaway: the product, the price, the result.",
  needs: [],
  render(c, S) {
    const C = BP.C, lt = S.lt, out = BP.out(S);
    const F = s => U.font(s, "Fraunces", 600);
    const size = BP.fitWords(c, S.words, 760, 108, F, 56);
    const L = BP.page(c, S, { max: 4, chars: 17, font: F(size), maxW: 800, lh: size * 1.3, cy: 800 });
    if (!L) return;
    const pgw = L.pg.words;
    let key = pgw.find(w => w.emph); if (!key) key = pgw.reduce((a, b) => (b.w.length > a.w.length ? b : a));
    c.font = F(size); c.textBaseline = "alphabetic";
    for (const w of L.items) {
      const a = U.outCubic(U.inv(w.t0 - 0.05, w.t0 + 0.18, lt)); if (a <= 0) continue;
      c.save(); c.globalAlpha = out * a; c.shadowColor = "rgba(255,244,247,0.9)"; c.shadowBlur = 14;
      c.fillStyle = C.berry; c.fillText(w.w, w.x, w.y + (1 - a) * 14); c.restore();
    }
    const it = L.items.find(x => x.i === key.i); if (!it) return;
    const k = U.inOut(U.inv(key.t0 + 0.08, key.t0 + 0.55, lt));
    if (k <= 0) return;
    const cx = it.x + it.width / 2, cy = it.y - size * 0.32, rx = it.width / 2 + 34, ry = size * 0.62;
    const lip = BP.memo("lipTex2", () => {
      const cv = document.createElement("canvas"); cv.width = 128; cv.height = 128; const x = cv.getContext("2d");
      x.fillStyle = "#c8102e"; x.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 120; i++) { x.strokeStyle = U.rnd(i * 3.3) > 0.5 ? "rgba(255,110,130,0.35)" : "rgba(110,0,20,0.3)"; x.lineWidth = 1 + U.rnd(i) * 2; const y = U.rnd(i * 1.7) * 128, xx = U.rnd(i * 2.9) * 128; x.beginPath(); x.moveTo(xx, y); x.lineTo(xx + 30, y + 6); x.stroke(); }
      return cv;
    });
    // loop: ~1.15 turns with a drifting radius, drawn as a tapered stroke
    const turns = 1.18, N = 90, a0 = -2.4 + U.rnd(key.i + S.seed, -0.3, 0.3);
    const pts = [];
    for (let j = 0; j <= N * k; j++) {
      const u = j / N, th = a0 + u * turns * Math.PI * 2;
      const r = 1 + 0.06 * Math.sin(u * 7) + u * 0.08;
      pts.push([cx + Math.cos(th) * rx * r, cy + Math.sin(th) * ry * r - u * 10]);
    }
    c.save(); c.globalAlpha = out * 0.95; c.lineCap = "round"; c.lineJoin = "round";
    c.strokeStyle = c.createPattern(lip, "repeat");
    c.shadowColor = "rgba(110,0,20,0.25)"; c.shadowBlur = 3; c.shadowOffsetY = 1.5;
    for (let j = 1; j < pts.length; j++) {
      const u = j / N; c.lineWidth = 5 + 7 * Math.sin(Math.min(1, u / turns * 1.05) * Math.PI);
      c.beginPath(); c.moveTo(pts[j - 1][0], pts[j - 1][1]); c.lineTo(pts[j][0], pts[j][1]); c.stroke();
    }
    // swoosh underline
    const k2 = U.outCubic(U.inv(key.t0 + 0.45, key.t0 + 0.7, lt));
    if (k2 > 0) {
      const y = it.y + size * 0.42, x0 = it.x - 10, x1 = it.x + it.width + 60;
      c.beginPath(); c.moveTo(x0, y + 4);
      const xe = U.lerp(x0, x1, k2);
      c.quadraticCurveTo((x0 + xe) / 2, y + 14, xe, y - 10 * k2);
      c.lineWidth = 7; c.stroke();
    }
    c.restore();
  },
});
