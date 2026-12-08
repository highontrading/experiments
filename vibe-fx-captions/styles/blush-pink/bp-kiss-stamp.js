// Kiss Stamp: a bold serif caption; on the key word a big cherry lipstick kiss print slams
// down behind it like a stamp, and the word flips to cream on top of the kiss.
VFX.style({
  id: "bp-kiss-stamp", name: "Kiss Stamp", bg: "blush-pink", family: "emphasis",
  fonts: ["Abril Fatface"],
  desc: "A bold berry serif caption where the key word gets a big cherry lipstick kiss print stamped down behind it, the word flipping to cream on the kiss.",
  use: "Flirty lines, favourites, 'chef's kiss' moments and beauty recommendations.",
  needs: [],
  render(c, S) {
    const C = BP.C, lt = S.lt, out = BP.out(S);
    const F = s => U.font(s, "Abril Fatface", 400);
    const size = BP.fitWords(c, S.words, 760, 112, F, 56);
    const L = BP.page(c, S, { max: 4, chars: 17, font: F(size), maxW: 800, lh: size * 1.32, cy: 1150 });
    if (!L) return;
    const pgw = L.pg.words;
    let key = pgw.find(w => w.emph); if (!key) key = pgw.reduce((a, b) => (b.w.length > a.w.length ? b : a));
    const it = L.items.find(x => x.i === key.i);
    const kd = lt - key.t0 - 0.02;
    const stamped = kd > 0.1;
    // kiss print behind the key word
    if (it && kd > 0) {
      const k = U.outCubic(U.clamp(kd / 0.1));
      const sc = U.lerp(2.2, 1, k) * (1 + 0.04 * Math.exp(-Math.max(0, kd - 0.1) * 12) * Math.cos(kd * 40));
      const kw = Math.max(it.width + 80, size * 2.6), kh = kw * 0.52;
      const cx = it.x + it.width / 2, cy = it.y - size * 0.34;
      c.save(); c.globalAlpha = out * U.clamp(k * 1.5); c.translate(cx, cy); c.rotate(-0.08 + U.rnd(key.i + S.seed, -0.06, 0.06)); c.scale(sc * kw / 300, sc * kh / 156);
      const lip = (upper) => {
        c.beginPath();
        if (upper) { c.moveTo(-150, 6); c.bezierCurveTo(-110, -30, -60, -78, -24, -64); c.quadraticCurveTo(0, -50, 0, -40); c.quadraticCurveTo(0, -50, 24, -64); c.bezierCurveTo(60, -78, 110, -30, 150, 6); c.bezierCurveTo(80, -6, 40, 0, 0, -4); c.bezierCurveTo(-40, 0, -80, -6, -150, 6); }
        else { c.moveTo(-148, 12); c.bezierCurveTo(-80, 16, -40, 12, 0, 14); c.bezierCurveTo(40, 12, 80, 16, 148, 12); c.bezierCurveTo(110, 66, 50, 84, 0, 82); c.bezierCurveTo(-50, 84, -110, 66, -148, 12); }
        c.closePath();
      };
      const g = c.createLinearGradient(0, -80, 0, 84); g.addColorStop(0, "#e01b3c"); g.addColorStop(1, "#a50c26");
      for (const up of [true, false]) { lip(up); c.fillStyle = g; c.fill(); }
      // lip creases (print texture)
      c.strokeStyle = "rgba(255,170,180,0.4)"; c.lineWidth = 2.2; c.lineCap = "round";
      for (let j = -6; j <= 6; j++) {
        if (j === 0) continue;
        const x = j * 21;
        c.beginPath(); c.moveTo(x * 0.9, -6 - Math.abs(j) * 0.5); c.quadraticCurveTo(x * 1.05, -30 + Math.abs(j) * 2.5, x * 1.1, -50 + Math.abs(j) * 5); c.stroke();
        c.beginPath(); c.moveTo(x * 0.9, 20); c.quadraticCurveTo(x * 1.0, 45, x * 0.95, 72 - Math.abs(j) * 4); c.stroke();
      }
      c.restore();
    }
    c.font = F(size); c.textBaseline = "alphabetic";
    for (const w of L.items) {
      const a = U.outCubic(U.inv(w.t0 - 0.05, w.t0 + 0.15, lt)); if (a <= 0) continue;
      const onKiss = w.i === key.i && stamped;
      c.save(); c.globalAlpha = out * a;
      if (!onKiss) { c.shadowColor = "rgba(255,244,247,0.95)"; c.shadowBlur = 16; }
      c.fillStyle = onKiss ? "#fff3e6" : C.berry;
      c.fillText(w.w, w.x, w.y + (1 - a) * 14);
      c.restore();
    }
  },
});
