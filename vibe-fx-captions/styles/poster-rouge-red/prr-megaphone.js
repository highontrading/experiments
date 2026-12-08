// Megaphone: the line spreads out of him like sound from a bullhorn, lines widening, sound arcs pumping with the voice.
VFX.style({
  id: "prr-megaphone", name: "Megaphone", bg: "rouge-red", family: "voice", collection: "poster",
  fonts: ["Bowlby One", "Inter"],
  desc: "Hand-drawn sound arcs pump out from his head with the loudness of the voice, and the line spreads downward in a widening cone of heavy outlined type, each line bigger than the last, rattling while he speaks.",
  use: "Announcements, calls to action and anything you would shout through a bullhorn.",
  needs: [], assets: PRR.ALL,
  render(c, S) {
    const K = PRR.C, lt = S.lt, out = PRR.out(S), a = S.amp(), f = PRR.boil(S, 10);
    c.save(); c.globalAlpha = out;
    // sound arcs both sides of the head
    c.lineCap = "round"; c.strokeStyle = K.acid;
    for (let side = -1; side <= 1; side += 2) for (let i = 0; i < 4; i++) {
      const r = 90 + i * 46 + a * 40, al = U.clamp(a * 1.6 - i * 0.22) * U.smooth(0.1, 0.4, lt);
      if (al <= 0.02) continue;
      c.globalAlpha = out * al; c.lineWidth = 9 - i * 1.4;
      c.beginPath(); c.arc(S.head.cx + side * (S.head.w * 0.35) + U.noise1(f + i) * 2, S.head.cy + 10, r, side > 0 ? -0.6 : Math.PI - 0.6 + 1.2 - 1.2, side > 0 ? 0.6 : Math.PI + 0.6); c.stroke();
    }
    c.globalAlpha = out;
    // cone of lines
    const fontFn = s => U.font(s, "Bowlby One", 400);
    const words = PRR.up(S.words);
    const n = Math.min(words.length, Math.max(2, Math.ceil(words.length / 2.5)));
    const groups = PRR.split(words, n);
    const yTop = S.head.y1 + 150; let y = yTop;
    const sizes = groups.map((g, i) => { c.font = fontFn(100); const w100 = c.measureText(g.map(w => w.w).join(" ")).width; const W = U.lerp(560, 960, n > 1 ? i / (n - 1) : 1); return Math.min(170, 100 * W / w100); });
    const total = sizes.reduce((s, z) => s + z * 0.95, 0), room = 1470 - yTop;
    const sc = Math.min(1, room / total);
    groups.forEach((g, i) => {
      const size = sizes[i] * sc; c.font = fontFn(size); const asc = PRR.cap(c);
      y += asc;
      const txt = g.map(w => w.w).join(" "), tw = c.measureText(txt).width, sp = c.measureText(" ").width;
      let x = S.W / 2 - tw / 2;
      g.forEach(w => {
        const ww = c.measureText(w.w).width;
        if (PRR.on(w, lt)) {
          const k = U.outBack(PRR.k(w, lt, 0.18), 2.4), speaking = lt < w.t1 + 0.05 && lt >= w.t0;
          const jx = speaking ? U.noise1(S.t * 40 + w.i) * a * 7 : 0, jy = speaking ? U.noise1(S.t * 40 + w.i + 9) * a * 7 : 0;
          c.save(); c.translate(x + ww / 2 + jx, y - asc / 2 + jy); c.scale(k, k); c.lineJoin = "round";
          c.lineWidth = size * 0.16; c.strokeStyle = K.black; c.strokeText(w.w, -ww / 2, asc / 2);
          c.fillStyle = w.emph ? K.acid : K.bone; c.fillText(w.w, -ww / 2, asc / 2);
          c.restore();
        }
        x += ww + sp;
      });
      y += asc * 0.3;
    });
    c.restore();
    PRR.grain(c, S, 0.2);
  },
});
