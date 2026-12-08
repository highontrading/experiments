// Receipt Roll: a curling thermal receipt feeds down the frame beside him, each word printed as a line item.
VFX.style({
  id: "plr-receipt", name: "Receipt Roll", bg: "living-room", collection: "poster", family: "format",
  fonts: ["Space Mono", "Courier Prime"],
  desc: "A long curling thermal receipt is taped to the wall and feeds downward as he speaks, every word printed as a big line item with a little price, ending in a total and a barcode once the line is done.",
  use: "Costs, value, 'what it really takes' breakdowns, prices and honest lists.",
  needs: [],
  assets: PLR.A("paper.jpg", "crumple.jpg", "grain.jpg"),
  render(c, S) {
    const P = PLR, out = P.out(S);
    const RW = 410, RX = 34, TOPY = 240;
    const ms = U.layer("plr-measure", 8, 8).c;
    const N = S.words.length;
    const fs = P.memo("rcf" + P.segKey(S), () => {
      let f = 66; const maxW = RW - 130;
      S.words.forEach(w => { ms.font = U.font(f, "Space Mono", 700); while (ms.measureText(P.bare(w.w).toUpperCase()).width > maxW && f > 26) { f -= 2; ms.font = U.font(f, "Space Mono", 700); } });
      return Math.min(f, Math.max(30, Math.floor(1180 / (N + 5) / 1.25)));
    });
    const lh = fs * 1.25, head = 210;
    const shown = S.words.filter(w => S.lt >= w.t0 - 0.05).length;
    const last = S.words[N - 1], fin = U.outCubic(U.inv(last.t1, last.t1 + 0.5, S.lt));
    const curW = shown ? S.words[shown - 1] : null;
    const feedP = curW ? U.outCubic(U.inv(curW.t0 - 0.05, curW.t0 + 0.2, S.lt)) : 0;
    const len = head + (Math.max(0, shown - 1) + feedP) * lh + fin * 230 + 40;
    const g = U.layer("plr-rc").c;
    const [ox, oy] = S.map(0, 0), z = S.zoom;
    g.setTransform(z, 0, 0, z, ox, oy);
    g.translate(RX + RW / 2, TOPY); g.rotate(-0.025); g.translate(-(RX + RW / 2), -TOPY);
    // paper strip, zig-zag tear at the bottom, slight curl shading
    g.save(); P.shadow(g, 18, 0.45, 8, 4);
    g.beginPath(); g.moveTo(RX, TOPY); g.lineTo(RX + RW, TOPY);
    g.lineTo(RX + RW, TOPY + len);
    for (let x = RX + RW; x >= RX; x -= 14) g.lineTo(x, TOPY + len + ((x / 14) % 2 ? 7 : -2));
    g.closePath(); g.fillStyle = "#f5f2ea"; g.fill(); P.noShadow(g);
    g.clip();
    const pt = P.img(S, "paper.jpg"); if (pt) { g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.4; g.fillStyle = P.pat(g, pt, 0.8); g.fillRect(RX, TOPY, RW, len + 20); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; }
    const cg = g.createLinearGradient(RX, 0, RX + RW, 0); cg.addColorStop(0, "rgba(60,40,20,0.22)"); cg.addColorStop(0.12, "rgba(0,0,0,0)"); cg.addColorStop(0.7, "rgba(255,255,255,0.05)"); cg.addColorStop(1, "rgba(60,40,20,0.25)");
    g.fillStyle = cg; g.fillRect(RX, TOPY, RW, len + 20);
    // header
    const ink = "#24211f";
    g.fillStyle = ink; g.textAlign = "center";
    g.font = U.font(40, "Space Mono", 700); g.fillText("LIVING ROOM", RX + RW / 2, TOPY + 70);
    g.font = U.font(20, "Space Mono", 400); g.fillText("SOFA · ORDER #0712", RX + RW / 2, TOPY + 104);
    g.fillText("- - - - - - - - - - - - - - - - - -", RX + RW / 2, TOPY + 150);
    g.textAlign = "left";
    // items
    let total = 0;
    S.words.forEach((w, i) => {
      if (S.lt < w.t0 - 0.05) return;
      const y = TOPY + head + i * lh;
      const price = (1 + Math.round(U.hash(i * 3.3 + S.seed) * 9) + (w.emph ? 10 : 0)) + Math.round(U.hash(i) * 99) / 100; total += price;
      g.font = U.font(fs, "Space Mono", 700);
      if (w.emph) { g.fillStyle = ink; g.fillRect(RX + 20, y - fs * 0.82, g.measureText(P.bare(w.w).toUpperCase()).width + 24, fs * 1.05); g.fillStyle = "#f5f2ea"; }
      else g.fillStyle = ink;
      g.fillText(P.bare(w.w).toUpperCase(), RX + 32, y);
      g.fillStyle = ink; g.font = U.font(Math.max(18, fs * 0.42), "Space Mono", 400); g.textAlign = "right";
      g.fillText(price.toFixed(2), RX + RW - 22, y); g.textAlign = "left";
    });
    if (fin > 0) {
      const y = TOPY + head + N * lh + 20;
      g.globalAlpha = fin; g.fillStyle = ink; g.font = U.font(20, "Space Mono", 400); g.textAlign = "center";
      g.fillText("- - - - - - - - - - - - - - - - - -", RX + RW / 2, y);
      g.font = U.font(38, "Space Mono", 700); g.textAlign = "left"; g.fillText("TOTAL", RX + 32, y + 56);
      g.textAlign = "right"; g.fillText(total.toFixed(2), RX + RW - 22, y + 56); g.textAlign = "left";
      for (let b = 0; b < 46; b++) { const bw = 2 + Math.floor(U.hash(b * 7.7) * 3) * 2; g.fillRect(RX + 40 + b * 8.6, y + 90, bw * 0.7, 70); }
      g.font = U.font(18, "Space Mono", 400); g.textAlign = "center"; g.fillText("THANK YOU · COME AGAIN", RX + RW / 2, y + 190); g.textAlign = "left";
      g.globalAlpha = 1;
    }
    // thermal fade + crumple
    const cr = P.img(S, "crumple.jpg"); if (cr) { g.globalCompositeOperation = "overlay"; g.globalAlpha = 0.25; g.fillStyle = P.pat(g, cr, 1); g.fillRect(RX, TOPY, RW, len + 20); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; }
    g.restore();
    P.tape(g, RX + RW / 2, TOPY + 4, 170, 46, 0.04, { seed: 2 });
    g.setTransform(1, 0, 0, 1, 0, 0);
    P.relight(g, S, 0.7);
    c.save(); c.globalAlpha = out; c.drawImage(g.canvas, 0, 0); c.restore();
    P.grain(c, S, 0.07);
  },
});
