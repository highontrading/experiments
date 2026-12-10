// Shout Lines: comic marker emanation lines burst from his mouth with the voice; each word is scrawled at the size of how loud it was.
VFX.style({
  id: "plr-shout-lines", name: "Shout Lines", bg: "living-room", collection: "poster", family: "voice",
  fonts: ["Rock Salt", "Permanent Marker"],
  desc: "Hand-drawn marker shout lines burst out from his mouth and stretch and wobble with his voice, while each word is scrawled on the wall above him at the size of how loudly it was said, inside a rough doodled shout bubble.",
  use: "Rants, hype, loud opinions and any line where the delivery matters as much as the words.",
  needs: [],
  assets: PLR.A("tooth.png", "grain.jpg"),
  render(c, S) {
    const P = PLR, out = P.out(S);
    const amp = S.amp();
    const segT0 = S.t - S.lt;
    const peak = w => { let pk = 0; const end = w.t1; for (let tt = w.t0; tt <= end; tt += 0.03) pk = Math.max(pk, S.amp(segT0 + tt)); return pk; };
    const ms = U.layer("plr-measure", 8, 8).c;
    // word sizes follow how loud each word is (whole-word peak, so the layout never jumps)
    const items = S.words.map(w => {
      const pk = peak(w), s = 78 + 84 * U.clamp(pk) + (w.emph ? 26 : 0);
      const t = w.w.toUpperCase(), f = U.font(s, "Rock Salt", 400);
      ms.font = f; const mm = ms.measureText(t); return { w, t, f, s, width: mm.actualBoundingBoxRight + mm.actualBoundingBoxLeft, bl: mm.actualBoundingBoxLeft, pk };
    });
    // flow into lines (sizes vary); shrink all sizes together until the block fits
    let lines, scale = 1;
    for (scale = 1; scale > 0.3; scale -= 0.05) {
      lines = []; let cur = { it: [], width: 0, h: 0 };
      items.forEach(it => { const gap = 46 * scale, wd = it.width * scale; if (cur.it.length && cur.width + gap + wd > 920) { lines.push(cur); cur = { it: [], width: 0, h: 0 }; } it.x = (cur.it.length ? cur.width + gap : 0) / scale; cur.it.push(it); cur.width = it.x * scale + wd; cur.h = Math.max(cur.h, it.s); });
      if (cur.it.length) lines.push(cur);
      if (lines.reduce((a2, l) => a2 + l.h * 1.25 * scale, 0) <= 520) break;
    }
    lines.forEach(l => { l.width /= scale; });
    const D = U.layer("plr-sl").c;
    let y = 360;
    const h = S.head;
    lines.forEach((ln, li) => {
      const lh = ln.h * 1.25 * scale; y += lh * 0.8;
      const lx = 540 - ln.width * scale / 2;
      ln.it.forEach(it => {
        const p = U.inv(it.w.t0 - 0.05, it.w.t0 + 0.18, S.lt); if (p <= 0) return;
        D.save(); D.translate(lx + (it.x + it.bl) * scale, y); D.rotate(P.j(it.w.i * 3 + S.seed, 0.05)); D.scale(scale * (0.7 + 0.3 * U.outBack(p, 3)), scale * (0.7 + 0.3 * U.outBack(p, 3)));
        D.font = it.f; D.globalAlpha = U.clamp(p * 3);
        D.lineJoin = "round"; D.strokeStyle = "rgba(20,14,10,0.85)"; D.lineWidth = it.s * 0.16; D.strokeText(it.t, 0, 0);
        D.fillStyle = it.w.emph ? "#ffd23c" : "#fbf6ea"; D.fillText(it.t, 0, 0);
        D.restore();
      });
      y += lh * 0.2;
    });
    // rough shout bubble around the words, breathing with the voice
    const bp = U.inv(S.words[0].t0 - 0.1, S.words[0].t0 + 0.4, S.lt);
    if (bp > 0) {
      const bx = 540, by = (360 + y) / 2, brx = 500 + amp * 18, bry = Math.min((y - 360) / 2 + 90, h.y0 - 10 - by) + amp * 14;
      const pts = []; const n = 22;
      for (let i = 0; i <= n; i++) { const an = i / n * Math.PI * 2, r = (i % 2 ? 0.92 : 1.06) + U.noise1(i * 1.3 + S.seed) * 0.03; pts.push([bx + Math.cos(an) * brx * r, by + Math.sin(an) * bry * r]); }
      // tail to his mouth
      const mx = h.cx, my = h.y0 + h.h * 0.72;
      P.strokes(D, [pts, [[bx - 70, by + bry * 0.95], [mx - 30, Math.max(by + bry + 30, h.y0 - 30)], [bx + 30, by + bry * 0.98]]], bp, { col: "#fbf6ea", w: 6 });
    }
    // shout lines from the mouth: length and wobble follow the voice
    const mx = h.cx, my = h.y0 + h.h * 0.92;
    const LN = [[-2.75, 1], [3.05, 0.9], [2.7, 0.75], [-0.4, 1], [0.08, 0.9], [0.45, 0.75]];
    LN.forEach(([an, k], i) => {
      const L0 = h.w * 0.72, L1 = L0 + (30 + 120 * amp) * k;
      const wob = Math.sin(S.t * 30 + i) * amp * 0.06;
      const a2 = an + wob;
      const x0 = mx + Math.cos(a2) * L0, y0 = my + Math.sin(a2) * L0 * 0.8, x1 = mx + Math.cos(a2) * L1, y1 = my + Math.sin(a2) * L1 * 0.8;
      if (amp > 0.05) P.strokes(D, [[[x0, y0], [(x0 + x1) / 2 + P.j(i + Math.floor(S.t * 8), 4), (y0 + y1) / 2], [x1, y1]]], 1, { col: i % 2 ? "#ffd23c" : "#fbf6ea", w: 7 + 5 * amp });
    });
    const tt = P.img(S, "tooth.png"); if (tt) P.erode(D, tt, 0.3, 0.7);
    c.save(); c.globalAlpha = out; P.shadow(c, 12, 0.45, 4); c.drawImage(D.canvas, 0, 0); c.restore();
    P.grain(c, S, 0.07);
  },
});
