// Rubber Stamp: each spoken word is thumped onto the wall as an inked rubber-stamp label; the key word lands as a solid seal.
VFX.style({
  id: "plr-rubber-stamp", name: "Rubber Stamp", bg: "living-room", collection: "poster", family: "emphasis",
  fonts: ["Oswald", "Courier Prime"],
  desc: "Every word is thumped onto the shot as a boxed rubber-stamp impression on its own paper label, red, blue or black ink, crooked and unevenly inked, and the key word slams down as a solid seal with knocked-out letters.",
  use: "Verdicts, approvals, rules, 'certified' claims and anything you want to feel official and final.",
  needs: [],
  assets: PLR.A("wear.png", "paper.jpg", "grain.jpg"),
  render(c, S) {
    const P = PLR, C = P.C, out = P.out(S);
    const INKS = ["#c52a22", "#22408f", "#c52a22", "#1d1a1c", "#22408f"];
    const ms = U.layer("plr-measure", 8, 8).c;
    const L = P.memo("rs" + P.segKey(S), () => P.flow(ms, S.words, {
      maxW: 860, maxH: 1000, size: 120, min: 50, lh: 1.62, gap: 0.62, txt: w => P.bare(w.w).toUpperCase(), maxLines: 7,
      font: (s, w) => U.font(w.emph ? s * 1.15 : s, "Oswald", 700), ls: (s) => s * 0.06,
    }));
    const wear = P.img(S, "wear.png");
    let y = 330 + L.s * 1.0, k = 0;
    L.lines.forEach((ln, li) => {
      y = P.skipHead(S, y, L.lh, 690, 990);
      const lx = 540 - ln.width / 2;
      ln.items.forEach(it => {
        const w = it.w, idx = k++;
        const p = U.inv(w.t0 + 0.02, w.t0 + 0.14, S.lt); if (U.inv(w.t0 - 0.1, w.t0, S.lt) <= 0) return;
        const ink = w.emph ? "#c52a22" : INKS[(idx + S.seed) % INKS.length];
        ms.font = it.f; ms.letterSpacing = it.ls + "px"; const m = ms.measureText(it.t); ms.letterSpacing = "0px";
        const asc = m.actualBoundingBoxAscent, desc = m.actualBoundingBoxDescent;
        const pad = L.s * 0.22, bw = m.width + pad * 2, bh = asc + desc + pad * 2;
        const cv = P.cache("rsw" + P.segKey(S) + idx + it.f, bw + 20, bh + 20, q => {
          q.translate(10, 10); q.fillStyle = ink; q.strokeStyle = ink;
          if (w.emph) {
            U.rr(q, 0, 0, bw, bh, 10); q.fill();
            q.globalCompositeOperation = "destination-out"; q.font = it.f; q.letterSpacing = it.ls + "px"; q.textBaseline = "alphabetic"; q.fillText(it.t, pad, pad + asc);
            q.lineWidth = 3; U.rr(q, 7, 7, bw - 14, bh - 14, 6); q.stroke(); q.globalCompositeOperation = "source-over";
          } else {
            q.lineWidth = Math.max(4, L.s * 0.06); U.rr(q, 3, 3, bw - 6, bh - 6, 8); q.stroke();
            q.lineWidth = 2; U.rr(q, 12, 12, bw - 24, bh - 24, 4); q.stroke();
            q.font = it.f; q.letterSpacing = it.ls + "px"; q.textBaseline = "alphabetic"; q.fillText(it.t, pad, pad + asc);
          }
          q.setTransform(1, 0, 0, 1, 0, 0);
          if (wear) P.erode(q, wear, 0.85, 0.9, U.hash(idx) * 300, U.hash(idx + 1) * 300);
          // uneven pressure: one side lighter
          const gr = q.createLinearGradient(0, 0, q.canvas.width, q.canvas.height); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,0.45)");
          q.globalCompositeOperation = "destination-out"; q.fillStyle = gr; if (U.hash(idx + 5) < 0.5) q.fillRect(0, 0, q.canvas.width, q.canvas.height); q.globalCompositeOperation = "source-over";
        });
        const cx = lx + it.x + m.width / 2, cy = y - asc / 2 + desc / 2, rot = P.j(S.seed * 3 + idx * 2.3, w.emph ? 0.1 : 0.06);
        // a paper label slaps on first, then the stamp thumps onto it
        const lp = U.outBack(U.inv(w.t0 - 0.1, w.t0 + 0.08, S.lt), 2);
        c.save(); c.globalAlpha = out; c.translate(cx, cy); c.rotate(rot * 0.6); c.scale(1.1 - 0.1 * lp, 1.1 - 0.1 * lp);
        P.paper(c, -bw / 2 - 18, -bh / 2 - 16, bw + 36, bh + 32, { seed: idx * 7 + S.seed, col: w.emph ? "#f3ead6" : ["#f3ead6", "#ece4d0", "#f6efdc", "#e9dcc0"][idx % 4], tex: P.img(S, "paper.jpg"), sides: idx % 3 === 1 ? "lr" : "", jag: 4, shadow: [10, 0.5, 5, 2] });
        c.restore();
        const e = U.outCubic(p), sc = 1.3 - 0.3 * e;
        c.save(); c.translate(cx, cy); c.rotate(rot); c.scale(sc, sc);
        c.globalAlpha = out * (0.4 + 0.6 * e);
        c.globalCompositeOperation = "multiply"; c.drawImage(cv, -cv.width / 2, -cv.height / 2);
        c.globalCompositeOperation = "source-over"; c.globalAlpha = out * 0.35 * e; c.drawImage(cv, -cv.width / 2, -cv.height / 2);
        c.restore();
      });
      y += L.lh;
    });
    P.grain(c, S, 0.07);
  },
});
