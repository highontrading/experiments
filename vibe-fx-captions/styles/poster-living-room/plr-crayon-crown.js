// Crayon Crown: waxy kid-crayon letters scrawled on the wall behind him, a crayon crown and sparkles drawn over his head.
VFX.style({
  id: "plr-crayon-crown", name: "Crayon Crown", bg: "living-room", collection: "poster", family: "person",
  fonts: ["Luckiest Guy"],
  desc: "Big waxy crayon words in tomato, sky, mustard and green are scrawled across the wall behind him while a yellow crayon crown, sparkles and a squiggle get doodled straight onto the shot around his head.",
  use: "Playful wins, 'main character' moments, kids, family and anything that should feel joyful and hand-made.",
  needs: ["cut"],
  assets: PLR.A("tooth.png", "grain.jpg"),
  render(c, S) {
    const P = PLR, C = P.C, out = P.out(S);
    const cols = ["#e5482d", "#3d8fd6", "#e9b52f", "#4f9a55", "#e97aa0", "#f06c27"];
    const ms = U.layer("plr-measure", 8, 8).c;
    const L = P.memo("cc" + P.segKey(S), () => P.flow(ms, S.words, {
      maxW: 940, maxH: 440, size: 190, min: 60, lh: 1.0, gap: 0.24, txt: w => w.w.toUpperCase(),
      font: (s, w) => U.font(w.emph ? s * 1.15 : s, "Luckiest Guy", 400),
    }));
    const lay = U.layer("plr-cc"); const g = lay.c;
    const top = 330 + (430 - L.height) * 0.3;
    let k = 0, keyBox = null;
    L.lines.forEach((ln, li) => {
      const lx = 540 - ln.width / 2;
      ln.items.forEach(it => {
        const w = it.w, idx = k++;
        const d = Math.max(0.2, Math.min(0.4, w.t1 - w.t0));
        const p = U.inv(w.t0 - 0.05, w.t0 + d, S.lt); if (p <= 0) return;
        const col = w.emph ? C.tomato : cols[(idx + S.seed) % cols.length];
        const W = (() => {
          const ms2 = U.layer("plr-measure", 8, 8).c; ms2.font = it.f; const m = ms2.measureText(it.t), pad = 30;
          const asc = m.actualBoundingBoxAscent, hh = asc + m.actualBoundingBoxDescent + pad * 2;
          const cv = P.cache("ccw" + P.segKey(S) + idx + it.f, m.width + pad * 2, hh, q => {
            // coloured-in with crayon hatching, then a heavier crayon outline
            q.save(); q.strokeStyle = col; q.lineWidth = 7; q.lineCap = "round"; q.globalAlpha = 0.85;
            const ang = 0.9 + P.j(idx, 0.3), sp = 9;
            for (let t = -hh * 2; t < m.width + pad * 2 + hh * 2; t += sp) { q.beginPath(); q.moveTo(t + P.j(t + idx, 2), -10); q.lineTo(t - Math.cos(ang) * hh * 1.6, hh + 10); q.stroke(); }
            q.restore();
            q.globalCompositeOperation = "destination-in"; q.font = it.f; q.textBaseline = "alphabetic"; q.fillStyle = "#000"; q.fillText(it.t, pad, pad + asc);
            q.globalCompositeOperation = "source-over";
            q.lineJoin = "round"; q.strokeStyle = col; q.lineWidth = Math.max(5, L.s * 0.05); q.strokeText(it.t, pad, pad + asc);
            q.globalAlpha = 0.6; q.lineWidth = Math.max(3, L.s * 0.025); q.strokeText(it.t, pad + 3, pad + asc + 2); q.globalAlpha = 1;
            const tt = P.img(S, "tooth.png"); if (tt) P.erode(q, tt, 0.5, 0.8, U.hash(idx) * 300, 0);
          });
          return { cv, ox: pad, oy: pad + asc };
        })();
        const x = lx + it.x, y = top + ln.y + L.s * 0.82;
        const rot = P.j(S.seed + idx * 3.1, 0.05);
        g.save(); g.translate(x, y); g.rotate(rot);
        g.beginPath(); g.rect(-W.ox - 4, -W.oy - 10, (W.cv.width + 8) * U.outCubic(p), W.cv.height + 20); g.clip();
        g.drawImage(W.cv, -W.ox, -W.oy);
        g.restore();
        if (w.emph) keyBox = { x, y, w: it.width, p, s: L.s };
      });
    });
    g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(40,20,5,0.12)"; g.fillRect(0, 0, 1080, 1920); g.globalCompositeOperation = "source-over";
    c.save(); c.globalAlpha = out; c.drawImage(lay.cv, 0, 0); c.restore();
    S.person(c);
    // doodles over the shot (crayon), eroded by paper tooth
    const D = U.layer("plr-cc-d"); const d = D.c;
    const h = S.head, last = S.words[S.words.length - 1];
    const cp = U.inv(S.words[0].t0 + 0.2, S.words[0].t0 + 1.0, S.lt);
    if (cp > 0) {
      const cw = h.w * 1.15, by = h.y0 + h.h * 0.04;
      P.strokes(d, [P.shCrown(h.cx, by, cw, h.h * 0.55, S.seed)], cp, { col: "#f2c230", w: 15 });
      P.strokes(d, [P.shCrown(h.cx + 3, by + 2, cw * 0.96, h.h * 0.52, S.seed + 9)], U.inv(0.3, 1, cp), { col: "#ffe27a", w: 7, a: 0.8 });
    }
    const sp = U.inv(S.words[Math.min(2, S.words.length - 1)].t0, S.words[Math.min(2, S.words.length - 1)].t0 + 0.6, S.lt);
    if (sp > 0) {
      P.strokes(d, P.shSpark(h.x0 - h.w * 0.35, h.y0 + h.h * 0.1, 26, S.seed), sp, { col: "#3d8fd6", w: 8 });
      P.strokes(d, P.shSpark(h.x1 + h.w * 0.4, h.y0 + h.h * 0.35, 20, S.seed + 4), U.inv(0.3, 1, sp), { col: "#e97aa0", w: 7 });
      P.strokes(d, [P.shStar(h.x1 + h.w * 0.5, h.y0 - h.h * 0.12, 30, S.seed + 2)], U.inv(0.2, 1, sp), { col: "#e5482d", w: 7 });
    }
    if (keyBox) {
      const kp = U.inv(0.4, 1, keyBox.p);
      P.strokes(d, [P.shSquig(keyBox.x, keyBox.x + keyBox.w, keyBox.y + keyBox.s * 0.18, 9, Math.max(3, Math.round(keyBox.w / 70)), S.seed)], kp, { col: "#3d8fd6", w: 9 });
    }
    const lp = U.inv(last.t1, last.t1 + 0.5, S.lt);
    if (lp > 0) { const ah = P.shArrow(h.x0 - 150, h.y1 + 140, h.x0 - 30, h.y1 + 20, -0.35, S.seed + 5, 30); P.strokes(d, ah, lp, { col: "#4f9a55", w: 8 }); }
    const tt = P.img(S, "tooth.png"); if (tt) P.erode(d, tt, 0.55, 0.8, 40, 0);
    c.save(); c.globalAlpha = out; c.drawImage(D.cv, 0, 0); c.restore();
    P.grain(c, S, 0.08);
  },
});
