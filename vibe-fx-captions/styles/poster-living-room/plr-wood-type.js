// Wood Type: a two-colour letterpress show-print poster pasted on the wall behind him, every line pulled in a different wood typeface.
VFX.style({
  id: "plr-wood-type", name: "Wood Type", bg: "living-room", collection: "poster", family: "emphasis",
  fonts: ["Alfa Slab One", "Bebas Neue", "Rye", "Abril Fatface", "Courier Prime"],
  desc: "An old print-shop show poster is pasted on the wall behind him: each line is pulled in a different wood typeface, tomato and ink black, with wood grain and bite showing through the ink, and the key word gets the biggest line on the sheet.",
  use: "Events, announcements, launches and big claims that should feel like a gig poster.",
  needs: ["cut"],
  assets: PLR.A("paper.jpg", "wood.jpg", "wear.png", "crumple.jpg", "grain.jpg"),
  render(c, S) {
    const P = PLR, out = P.out(S);
    const ms = U.layer("plr-measure", 8, 8).c;
    const FN = [s => U.font(s, "Alfa Slab One", 400), s => U.font(s, "Bebas Neue", 400), s => U.font(s, "Rye", 400), s => U.font(s, "Abril Fatface", 400)];
    const PX = 90, PY = 250, PW = 900, PH = 930;
    const TY0 = PY + 62, TH0 = 690 - TY0;   // type lives above his head; the lower sheet is ornament
    // lines: the key word alone on its own line, others grouped; grow line length until it fits
    const L = P.memo("wt" + P.segKey(S), () => {
      const tot = S.words.reduce((q, w) => q + w.w.length + 1, 0);
      let best = null;
      for (let target = Math.max(6, tot / 7); target < 80; target += 2) {
        const groups = []; let cur = [];
        S.words.forEach(w => { if (w.emph) { if (cur.length) groups.push(cur); groups.push([w]); cur = []; return; } cur.push(w); if (cur.map(q => q.w).join(" ").length >= target) { groups.push(cur); cur = []; } });
        if (cur.length) groups.push(cur);
        const font = (s, w) => w.emph ? FN[2](s) : FN[(groups.findIndex(g2 => g2.includes(w))) % 2 ? 1 : 0](s);
        best = P.stack(ms, S.words, { groups, maxW: PW - 120, maxH: TH0, maxSize: 230, lh: 1.0, gap: 0.22, txt: w => P.bare(w.w).toUpperCase(), font, noScale: true });
        if (best.height <= TH0 || groups.length <= 2) { if (best.height > TH0) best = P.stack(ms, S.words, { groups, maxW: PW - 120, maxH: TH0, maxSize: 230, lh: 1.0, gap: 0.22, txt: w => P.bare(w.w).toUpperCase(), font }); break; }
      }
      return best;
    });
    const g = U.layer("plr-wt").c;
    const a = U.outCubic(U.inv(0, 0.3, S.lt));
    g.globalAlpha = a;
    P.paper(g, PX, PY, PW, PH, { seed: 41, tex: P.img(S, "paper.jpg"), sides: "b", jag: 5, crumple: P.img(S, "crumple.jpg"), crA: 0.45, shadow: [24, 0.5, 10, 3] });
    // border rules
    g.fillStyle = "#1e1916"; g.fillRect(PX + 34, PY + 34, PW - 68, 8); g.fillRect(PX + 34, PY + PH - 92, PW - 68, 8);
    g.font = U.font(22, "Courier Prime", 700); g.letterSpacing = "6px"; g.textAlign = "center"; g.fillText("ONE NIGHT ONLY · THE LIVING ROOM", 540, PY + PH - 52); g.letterSpacing = "0px"; g.textAlign = "left";
    // wood-cut ornaments flanking his head: pointing hands and a star row
    g.fillStyle = "#d23f26";
    [[210, 830], [870, 830]].forEach(([ox, oy], k) => { g.save(); g.translate(ox, oy); g.beginPath(); for (let q = 0; q < 10; q++) { const r = q % 2 ? 34 : 82, an = -Math.PI / 2 + q * Math.PI / 5; g.lineTo(Math.cos(an) * r, Math.sin(an) * r); } g.closePath(); g.globalCompositeOperation = "multiply"; g.fill(); g.restore(); });
    g.fillStyle = "#1e1916"; g.font = U.font(40, "Bebas Neue", 400); g.textAlign = "center"; g.letterSpacing = "4px";
    g.fillText("ADMIT ONE", 210, 960); g.fillText("NO REFUNDS", 870, 960); g.letterSpacing = "0px"; g.textAlign = "left";
    g.fillRect(PX + 34, 714, 230, 5); g.fillRect(PX + PW - 264, 714, 230, 5);
    const wood = P.img(S, "wood.jpg"), wear = P.img(S, "wear.png");
    const top = TY0 + (TH0 - L.height) / 2;
    let k = 0;
    L.lines.forEach((ln, li) => {
      const lx = 540 - ln.width / 2;
      ln.items.forEach(it => {
        const w = it.w, idx = k++;
        const p = U.inv(w.t0 - 0.04, w.t0 + 0.08, S.lt); if (p <= 0) return;
        const col = w.emph ? "#d23f26" : (li % 3 === 1 ? "#2c4f8c" : "#1e1916");
        ms.font = it.f; const m = ms.measureText(it.t), pad = 10, asc = m.actualBoundingBoxAscent, desc = m.actualBoundingBoxDescent;
        const cv = P.cache("wtw" + P.segKey(S) + idx + it.f, m.width + pad * 2, asc + desc + pad * 2, q => {
          q.font = it.f; q.textBaseline = "alphabetic"; q.fillStyle = col; q.fillText(it.t, pad, pad + asc);
          // wood grain shows through the ink: lighten along the grain
          if (wood) { q.globalCompositeOperation = "source-atop"; q.globalAlpha = 0.28; q.fillStyle = P.pat(q, wood, 0.7, idx * 80, 0, 90 * (idx % 2)); q.fillRect(0, 0, q.canvas.width, q.canvas.height); q.globalAlpha = 1; q.globalCompositeOperation = "source-over"; }
          if (wear) P.erode(q, wear, 0.7, 0.8, idx * 90, idx * 30);
        });
        const x = lx + it.x - pad, y = top + ln.y - asc - pad;
        // press: the ink lands with a tiny squash
        const e = U.outCubic(p);
        g.save(); g.globalAlpha = a * (0.5 + 0.5 * e); g.translate(x + cv.width / 2, y + cv.height / 2); g.scale(1 + 0.04 * (1 - e), 1 - 0.04 * (1 - e));
        g.globalCompositeOperation = "multiply"; g.drawImage(cv, -cv.width / 2, -cv.height / 2); g.restore();
      });
    });
    g.globalAlpha = 1;
    P.tape(g, PX + 60, PY + 6, 130, 40, -0.4, { seed: 5 }); P.tape(g, PX + PW - 60, PY + 6, 130, 40, 0.4, { seed: 6 });
    P.relight(g, S, 0.85);
    c.save(); c.globalAlpha = out; c.drawImage(g.canvas, 0, 0); c.restore();
    S.person(c);
    P.grain(c, S, 0.08);
  },
});
