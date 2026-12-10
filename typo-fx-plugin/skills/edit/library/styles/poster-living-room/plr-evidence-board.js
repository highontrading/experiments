// Evidence Board: a cork board behind him fills with pinned index cards, one word each, linked in spoken order by red string.
VFX.style({
  id: "plr-evidence-board", name: "Evidence Board", bg: "living-room", collection: "poster", family: "layout",
  fonts: ["Special Elite", "Kalam"],
  desc: "A framed cork board hangs behind him and fills with pinned index cards, one typed word each, while a red string runs pin to pin in the order he speaks; the key word gets a red marker ring.",
  use: "Connecting the dots, theories, research, case studies and 'here's how it all links up' lines.",
  needs: ["cut"],
  assets: PLR.A("cork.jpg", "wood.jpg", "paper.jpg", "grain.jpg"),
  render(c, S) {
    const P = PLR, out = P.out(S);
    const N = S.words.length;
    const BX = 60, BY = 250, BW = 960, BH = 880;
    const lay = P.memo("eb" + N + "|" + S.seed, () => {
      const cols = N > 12 ? 4 : 3, cw = cols === 4 ? 210 : 268, ch = cw * 0.62;
      const pos = [];
      const gx = (BW - 80) / cols;
      for (let r = 0; r < 3; r++) for (let q = 0; q < cols; q++) pos.push([BX + 40 + gx * (q + 0.5) + P.j(r * 9 + q + S.seed, 22), BY + 60 + ch / 2 + r * (ch + 46) + P.j(r * 5 + q * 3 + S.seed, 14)]);
      for (let r = 0; pos.length < N + 2; r++) { const y = BY + 60 + ch / 2 + (3 + r) * (ch + 46); pos.push([BX + 40 + gx * 0.5, y]); pos.push([BX + BW - 40 - gx * 0.5, y]); }
      return { pos, cw, ch };
    });
    const [ox, oy] = S.map(0, 0), z = S.zoom;
    const g = U.layer("plr-eb").c;
    g.setTransform(z, 0, 0, z, ox, oy);
    const a = U.outCubic(U.inv(0, 0.3, S.lt));
    g.globalAlpha = a;
    const board = P.cache("ebboard", BW, BH, q => {
      const wd = P.img(S, "wood.jpg"), ck = P.img(S, "cork.jpg");
      q.fillStyle = wd ? P.pat(q, wd, 0.5) : "#8a5a33"; q.fillRect(0, 0, BW, BH);
      q.fillStyle = "rgba(60,30,10,0.25)"; q.fillRect(0, 0, BW, BH);
      q.fillStyle = ck ? P.pat(q, ck, 1) : "#b98a5a"; q.fillRect(24, 24, BW - 48, BH - 48);
      q.strokeStyle = "rgba(0,0,0,0.4)"; q.lineWidth = 5; q.strokeRect(26, 26, BW - 52, BH - 52);
      const gr = q.createRadialGradient(BW / 2, BH / 2, 100, BW / 2, BH / 2, BW * 0.75); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(30,15,5,0.35)"); q.fillStyle = gr; q.fillRect(24, 24, BW - 48, BH - 48);
    });
    g.save(); P.shadow(g, 30, 0.55, 14, 4); g.drawImage(board, BX, BY); g.restore();
    const pins = [];
    const ms = U.layer("plr-measure", 8, 8).c;
    S.words.forEach((w, i) => {
      const p = U.inv(w.t0 - 0.08, w.t0 + 0.14, S.lt); if (p <= 0) return;
      const [x, y] = lay.pos[i], cw = lay.cw, ch = lay.ch, rot = P.j(i * 3.7 + S.seed, 0.07);
      const e = U.outBack(p, 1.8);
      g.save(); g.translate(x, y); g.rotate(rot); g.scale(1.15 - 0.15 * e, 1.15 - 0.15 * e); g.globalAlpha = a * U.clamp(p * 3);
      P.shadow(g, 10, 0.45, 5, 2); g.fillStyle = i % 4 === 3 ? "#f6e7a4" : "#f7f3ea"; g.fillRect(-cw / 2, -ch / 2, cw, ch); P.noShadow(g);
      const pt = P.img(S, "paper.jpg"); if (pt) { g.globalCompositeOperation = "multiply"; g.globalAlpha *= 0.5; g.fillStyle = P.pat(g, pt, 0.7, i * 50); g.fillRect(-cw / 2, -ch / 2, cw, ch); g.globalAlpha = a; g.globalCompositeOperation = "source-over"; }
      g.strokeStyle = "rgba(200,60,50,0.55)"; g.lineWidth = 2; g.beginPath(); g.moveTo(-cw / 2, -ch / 2 + 28); g.lineTo(cw / 2, -ch / 2 + 28); g.stroke();
      g.strokeStyle = "rgba(80,120,200,0.3)"; g.lineWidth = 1.5; for (let r = 1; r < 4; r++) { g.beginPath(); g.moveTo(-cw / 2, -ch / 2 + 28 + r * (ch - 28) / 4); g.lineTo(cw / 2, -ch / 2 + 28 + r * (ch - 28) / 4); g.stroke(); }
      const t = P.bare(w.w).toUpperCase();
      const fs = U.fit(ms, t, cw - 30, ch * 0.5, s => U.font(s, "Special Elite", 400), 16);
      g.font = U.font(fs, "Special Elite", 400); g.fillStyle = "#1e1b1a"; g.textAlign = "center"; g.fillText(t, 0, 16 + fs * 0.3); g.textAlign = "left";
      if (w.emph) { const tw = g.measureText(t).width; P.strokes(g, [P.shLoop(0, 10, tw / 2 + 22, fs * 0.7, i)], U.inv(w.t0 + 0.15, w.t0 + 0.6, S.lt), { col: "#d0251c", w: 5 }); }
      g.restore();
      const px = x + Math.sin(rot) * (ch / 2 - 16), py = y - Math.cos(rot) * (ch / 2 - 16);
      pins.push([px, py, i, p]);
    });
    // red string pin to pin, extending to the newest pin
    g.save(); g.strokeStyle = "#c81e1a"; g.lineWidth = 3.2; g.lineCap = "round"; P.shadow(g, 4, 0.5, 3, 2);
    for (let k = 1; k < pins.length; k++) {
      const [x0, y0] = pins[k - 1], [x1, y1, i, p] = pins[k];
      const sp = U.inv(0.2, 1, p);
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + Math.hypot(x1 - x0, y1 - y0) * 0.08;
      g.beginPath(); g.moveTo(x0, y0);
      const n = 20; for (let s2 = 1; s2 <= n * sp; s2++) { const t = s2 / n, u = 1 - t; g.lineTo(u * u * x0 + 2 * u * t * mx + t * t * x1, u * u * y0 + 2 * u * t * my + t * t * y1); }
      g.stroke();
    }
    g.restore();
    pins.forEach(([x, y, i]) => P.pin(g, x, y, 12, i % 3 === 1 ? "#2f6fd0" : "#d63a28"));
    g.setTransform(1, 0, 0, 1, 0, 0);
    P.relight(g, S, 0.8);
    c.save(); c.globalAlpha = out; c.drawImage(g.canvas, 0, 0); c.restore();
    S.person(c);
    P.grain(c, S, 0.07);
  },
});
