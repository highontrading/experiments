// Wall Paint: the line is brush-painted as a mural across the gallery wall, over the frames, with dry-brush edges and drips.
VFX.style({
  id: "plr-wall-paint", name: "Wall Paint", bg: "living-room", collection: "poster", family: "material",
  fonts: ["Knewave", "Caveat"],
  desc: "Chunky brush lettering is painted straight onto the wall and over the picture frames behind him, stroke by stroke as he speaks, with dry-brush streaks, the wall's shadows showing through and paint drips running down.",
  use: "Manifesto lines, mottos and bold one-liners that should feel like street art in your own home.",
  needs: ["cut"],
  assets: PLR.A("brush.png", "tooth.png", "grain.jpg"),
  render(c, S) {
    const P = PLR, C = P.C, out = P.out(S);
    const ms = U.layer("plr-measure", 8, 8).c;
    const L = P.memo("wp" + P.segKey(S), () => P.stack(ms, S.words, {
      target: 7, fill: true, maxW: 900, maxH: 820, maxSize: 230, lh: 1.08, gap: 0.22, txt: w => w.w.toUpperCase(),
      font: (s, w) => U.font(s, "Knewave", 400),
    }));
    const lay = U.layer("plr-wp"); const g = lay.c;
    const brush = P.img(S, "brush.png"), tooth = P.img(S, "tooth.png");
    const top = 340, rotAll = -0.05;
    g.save(); g.translate(540, top + L.height / 2); g.rotate(rotAll); g.translate(-540, -(top + L.height / 2));
    let k = 0;
    const SW = ["#c8432a", "#2f4f86", "#3f5a3a", "#c8432a", "#2f4f86"];
    L.lines.forEach((ln, li) => {
      const lx = 540 - ln.width / 2;
      // a brushed paint swath behind the line, rolled on as the words of the line arrive
      const first = ln.items[0].w, lastW = ln.items[ln.items.length - 1].w;
      const sp = U.inv(first.t0 - 0.1, lastW.t0 + 0.25, S.lt);
      if (sp > 0) {
        const sw = ln.width + 70, sh = ln.s * 0.98;
        const scv = P.cache("wps" + P.segKey(S) + li, sw + 40, sh + 40, q => {
          P.tornPath(q, 20, 20, sw, sh, S.seed * 5 + li, { jag: 9, step: 9 });
          q.fillStyle = SW[(li + S.seed) % SW.length]; q.fill();
          if (brush) P.erode(q, brush, 0.6, 1.6, li * 90, 0);
          if (tooth) P.erode(q, tooth, 0.12, 1, 0, li * 50);
        });
        const sx = lx - 55, sy = top + ln.y - ln.s * 0.86 - 20;
        g.save(); g.beginPath(); g.rect(sx, sy, scv.width * U.outCubic(sp), scv.height); g.clip(); g.drawImage(scv, sx, sy); g.restore();
      }
      ln.items.forEach(it => {
        const w = it.w, idx = k++;
        const d = Math.max(0.22, Math.min(0.45, w.t1 - w.t0));
        const p = U.inv(w.t0 - 0.05, w.t0 + d, S.lt); if (p <= 0) return;
        const col = w.emph ? "#f2c14a" : "#f6efe0";
        const key = "wpw" + P.segKey(S) + idx + it.f;
        ms.font = it.f; const m = ms.measureText(it.t); const pad = 40;
        const asc = m.actualBoundingBoxAscent, desc = m.actualBoundingBoxDescent;
        const cv = P.cache(key, m.width + pad * 2, asc + desc + pad * 2 + 120, (q) => {
          q.font = it.f; q.fillStyle = col; q.textBaseline = "alphabetic";
          q.fillText(it.t, pad, pad + asc);
          // drips under a few letters
          const n = it.t.length;
          for (let j = 0; j < n; j++) {
            if (U.hash(idx * 17 + j * 3 + S.seed) > 0.3) continue;
            const dx = pad + m.width * (j + 0.3 + U.hash(j + idx) * 0.4) / n, len = 20 + U.hash(j * 7 + idx) * 90, wd = 5 + U.hash(j * 5) * 6;
            q.beginPath(); q.moveTo(dx - wd, pad + asc - 6); q.lineTo(dx + wd, pad + asc - 6); q.lineTo(dx + wd * 0.6, pad + asc + len); q.arc(dx, pad + asc + len, wd * 0.6 + 1.5, 0, Math.PI); q.closePath(); q.fill();
          }
          if (brush) P.erode(q, brush, 0.45, 1.2, U.hash(idx) * 400, 0, P.j(idx, 4));
          if (tooth) P.erode(q, tooth, 0.12, 1, 0, U.hash(idx) * 300);
        });
        const x = lx + it.x - pad, y = top + ln.y - asc - pad;
        // brush reveal left to right, drips grow afterwards
        const wp = U.outCubic(p);
        g.save(); g.beginPath(); g.rect(x, y, pad + m.width * wp + pad * (wp > 0.98 ? 1 : 0), pad + asc + desc + 4); g.clip();
        g.drawImage(cv, x, y); g.restore();
        const dp = U.inv(w.t0 + d * 0.6, w.t0 + d + 1.2, S.lt);
        if (dp > 0) { g.save(); g.beginPath(); g.rect(x, y + pad + asc + desc + 4, cv.width, (cv.height - (pad + asc + desc + 4)) * U.outCubic(dp)); g.clip(); g.drawImage(cv, x, y); g.restore(); }
      });
    });
    g.restore();
    // let the wall's light and frame edges show through the paint (multiply a grey copy of the room, masked to the paint)
    const F2 = U.layer("plr-wp2"); F2.c.filter = "grayscale(1) contrast(1.5) brightness(1.35)"; F2.c.drawImage(S.footage, 0, 0); F2.c.filter = "none";
    F2.c.globalCompositeOperation = "destination-in"; F2.c.drawImage(lay.cv, 0, 0);
    g.save(); g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.3; g.drawImage(F2.cv, 0, 0); g.restore();
    P.relight(g, S, 0.8);
    c.save(); c.globalAlpha = out; c.drawImage(lay.cv, 0, 0); c.restore();
    S.person(c);
    P.grain(c, S, 0.09);
  },
});
