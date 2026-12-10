// Oil Pastel: a torn sheet of black paper taped to the wall; each word is smeared on in thick two-tone oil pastel.
VFX.style({
  id: "plr-oil-pastel", name: "Oil Pastel", bg: "living-room", collection: "poster", family: "reveal",
  fonts: ["Chewy", "Caveat"],
  desc: "A torn sheet of black sugar paper is taped to the wall behind him and each spoken word is smeared onto it in thick waxy oil pastel, two colours blended per word, with the paper grain skipping through.",
  use: "Creative, art and colour-loving lines; anything that should feel bold, warm and handmade.",
  needs: ["cut"],
  assets: PLR.A("tooth.png", "kraft.jpg", "crumple.jpg", "grain.jpg"),
  render(c, S) {
    const P = PLR, C = P.C, out = P.out(S);
    const ms = U.layer("plr-measure", 8, 8).c;
    const PX = 70, PY = 310, PW = 940, PH = 820;
    const L = P.memo("op" + P.segKey(S), () => P.stack(ms, S.words, {
      target: 5, fill: true, maxW: PW - 120, maxH: PH - 150, maxSize: 210, lh: 1.0, gap: 0.22,
      txt: w => w.w.toLowerCase(), font: (s) => U.font(s, "Chewy", 400),
    }));
    const PAIRS = [["#f05a3a", "#f7c548"], ["#5fb4ea", "#f49ac1"], ["#f7c548", "#f7f0e0"], ["#7cc47a", "#f7e27a"], ["#f49ac1", "#f7f0e0"], ["#f08a3a", "#f05a3a"]];
    const lay = U.layer("plr-op"); const g = lay.c;
    const a = U.outCubic(U.inv(0, 0.3, S.lt));
    g.globalAlpha = a;
    P.paper(g, PX, PY, PW, PH, { seed: 31, col: "#1e1c1d", tex: P.img(S, "kraft.jpg"), texOp: "overlay", texA: 0.5, sides: "tblr", jag: 7, rimCol: "#e8e2d4", crumple: P.img(S, "crumple.jpg"), crA: 0.5, shadow: [24, 0.55, 12, 4] });
    g.globalAlpha = 1;
    const top = PY + 70 + (PH - 150 - L.height) / 2;
    let k = 0;
    L.lines.forEach((ln, li) => {
      const lx = PX + PW / 2 - ln.width / 2 + P.j(li + S.seed, 20);
      ln.items.forEach(it => {
        const w = it.w, idx = k++;
        const d = Math.max(0.22, Math.min(0.45, w.t1 - w.t0));
        const p = U.inv(w.t0 - 0.05, w.t0 + d, S.lt); if (p <= 0) return;
        const pr = w.emph ? ["#f05a3a", "#f7c548"] : PAIRS[(idx + S.seed) % PAIRS.length];
        ms.font = it.f; const m = ms.measureText(it.t), pad = 30, asc = m.actualBoundingBoxAscent, desc = m.actualBoundingBoxDescent;
        const cv = P.cache("opw" + P.segKey(S) + idx + it.f, m.width + pad * 2, asc + desc + pad * 2, q => {
          const W = q.canvas.width, H = q.canvas.height;
          q.font = it.f; q.textBaseline = "alphabetic"; q.lineJoin = "round";
          q.fillStyle = pr[0]; q.strokeStyle = pr[0]; q.lineWidth = ln.s * 0.05;
          q.fillText(it.t, pad, pad + asc); q.strokeText(it.t, pad, pad + asc);
          // second colour blended over the top half with waxy streaks
          q.globalCompositeOperation = "source-atop";
          const gr = q.createLinearGradient(0, pad, 0, pad + asc + desc); gr.addColorStop(0, pr[1]); gr.addColorStop(0.45, U.rgba(pr[1], 0.6)); gr.addColorStop(0.7, U.rgba(pr[1], 0)); q.fillStyle = gr; q.fillRect(0, 0, W, H);
          q.strokeStyle = "rgba(255,255,255,0.35)"; q.lineWidth = 3; q.lineCap = "round";
          for (let s2 = 0; s2 < 26; s2++) { const yy = pad + U.hash(idx * 9 + s2) * (asc + desc), xx = U.hash(s2 * 3 + idx) * W; q.beginPath(); q.moveTo(xx, yy); q.lineTo(xx + 20 + U.hash(s2) * 50, yy - 6); q.stroke(); }
          q.globalCompositeOperation = "source-over";
          const tt = P.img(S, "tooth.png"); if (tt) P.erode(q, tt, 0.5, 0.6, idx * 50, idx * 20, 8);
        });
        const x = lx + it.x - pad, y = top + ln.y - asc - pad, rot = P.j(idx * 5 + S.seed, 0.04);
        g.save(); g.translate(x + cv.width / 2, y + cv.height / 2); g.rotate(rot);
        g.beginPath(); g.rect(-cv.width / 2, -cv.height / 2, cv.width * U.outCubic(p), cv.height); g.clip();
        g.drawImage(cv, -cv.width / 2, -cv.height / 2); g.restore();
      });
    });
    // little pastel doodles
    const last = S.words[S.words.length - 1], dp = U.inv(last.t0, last.t1 + 0.5, S.lt);
    if (dp > 0) {
      const D = U.layer("plr-op-d").c;
      P.strokes(D, [P.shStar(PX + PW - 90, PY + 90, 34, 3)], dp, { col: "#f7c548", w: 9 });
      P.strokes(D, P.shSpark(PX + 90, PY + PH - 90, 26, 4), dp, { col: "#5fb4ea", w: 8 });
      const tt = P.img(S, "tooth.png"); if (tt) P.erode(D, tt, 0.5, 0.6);
      g.drawImage(D.canvas, 0, 0);
    }
    P.tape(g, PX + PW / 2, PY + 6, 170, 46, 0.03, { seed: 9, col: "rgba(238,226,196,0.85)" });
    P.relight(g, S, 0.8);
    c.save(); c.globalAlpha = out; c.drawImage(lay.cv, 0, 0); c.restore();
    S.person(c);
    P.grain(c, S, 0.08);
  },
});
