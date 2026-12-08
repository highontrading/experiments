// Gift Tags: kraft gift tags drop on twine from the top of the frame and swing behind him, a few typed words each.
VFX.style({
  id: "plr-gift-tags", name: "Gift Tags", bg: "living-room", collection: "poster", family: "kinetic",
  fonts: ["Courier Prime"],
  desc: "Kraft-paper gift tags on baker's twine drop in from the top of the frame and swing to rest around his head, each carrying the next few words in bold typewriter ink under a reinforced eyelet; the key phrase gets a tomato-red tag.",
  use: "Gifts, gratitude, holidays, small wins and 'a little reminder' lines.",
  needs: ["cut"],
  assets: PLR.A("kraft.jpg", "grain.jpg"),
  render(c, S) {
    const P = PLR, out = P.out(S);
    const groups = P.memo("gtg" + P.segKey(S), () => { const tot = S.words.reduce((q, w) => q + w.w.length + 1, 0); return P.breakLines(S.words, Math.max(6, tot / 6), w => w.w, 6); });
    const SLOTS = [[150, 120], [390, 165], [690, 135], [930, 170], [160, 430], [920, 455]];
    const TW = 222, TH = 184;
    const ms = U.layer("plr-measure", 8, 8).c;
    const g = U.layer("plr-gt").c;
    const kr = P.img(S, "kraft.jpg");
    groups.forEach((grp, i) => {
      const w0 = grp[0], p = U.inv(w0.t0 - 0.12, w0.t0 + 0.2, S.lt); if (p <= 0) return;
      const [sx, len0] = SLOTS[i % SLOTS.length];
      const [ax, ay] = S.map(sx, 190), len = len0 * S.zoom;
      const emph = grp.some(w => w.emph);
      // drop + damped swing about the hook
      const tt = S.lt - (w0.t0 - 0.12);
      const drop = U.outCubic(U.clamp(tt / 0.3));
      const swing = Math.exp(-2.2 * tt) * Math.sin(tt * 6.5) * 0.3 + Math.sin(S.t * 1.1 + i) * 0.015;
      const L2 = len * drop;
      g.save(); g.translate(ax, ay); g.rotate(swing); g.scale(S.zoom, S.zoom);
      g.strokeStyle = "#e2d2b4"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, L2 / S.zoom); g.stroke();
      g.strokeStyle = "rgba(190,60,50,0.85)"; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(1.5, 0); g.lineTo(1.5, L2 / S.zoom); g.stroke(); g.setLineDash([]);
      g.translate(0, L2 / S.zoom); g.rotate(P.j(i + S.seed, 0.05));
      const c2 = 46;
      g.beginPath(); g.moveTo(-TW / 2 + c2, 0); g.lineTo(TW / 2 - c2, 0); g.lineTo(TW / 2, c2); g.lineTo(TW / 2, TH); g.lineTo(-TW / 2, TH); g.lineTo(-TW / 2, c2); g.closePath();
      P.shadow(g, 16, 0.5, 10, 4); g.fillStyle = emph ? "#d9532f" : "#bb8d5d"; g.fill(); P.noShadow(g);
      g.save(); g.clip(); if (kr) { g.globalCompositeOperation = "multiply"; g.fillStyle = P.pat(g, kr, 0.8, i * 60, i * 30); g.fillRect(-TW / 2, 0, TW, TH); g.globalCompositeOperation = "source-over"; }
      const gr = g.createLinearGradient(-TW / 2, 0, TW / 2, TH); gr.addColorStop(0, "rgba(255,240,210,0.15)"); gr.addColorStop(1, "rgba(40,20,5,0.25)"); g.fillStyle = gr; g.fillRect(-TW / 2, 0, TW, TH); g.restore();
      g.beginPath(); g.arc(0, 26, 13, 0, 7); g.fillStyle = "#efe6d0"; g.fill(); g.beginPath(); g.arc(0, 26, 6, 0, 7); g.fillStyle = "rgba(30,20,10,0.75)"; g.fill();
      // words: up to two lines, typed in as spoken
      const lines = grp.length > 1 && grp.map(w => w.w).join(" ").length > 9 ? [grp.slice(0, Math.ceil(grp.length / 2)), grp.slice(Math.ceil(grp.length / 2))] : [grp];
      let fs = 66; lines.forEach(l => { fs = Math.min(fs, U.fit(ms, l.map(w => w.w.toUpperCase()).join(" "), TW - 26, 60, s => U.font(s, "Courier Prime", 700), 18)); });
      g.font = U.font(fs, "Courier Prime", 700); g.textBaseline = "alphabetic"; g.textAlign = "left";
      const lh = fs * 1.05, y0 = 58 + (TH - 58 - lines.length * lh) / 2 + fs * 0.8;
      lines.forEach((l, li) => {
        const txt = l.map(w => w.w.toUpperCase()).join(" "), tw = g.measureText(txt).width; let x = -tw / 2;
        l.forEach(w => {
          const t = w.w.toUpperCase(), ww = g.measureText(t).width;
          if (S.lt >= w.t0 - 0.04) { g.fillStyle = emph ? (w.emph ? "#fff3c4" : "#fbf1dc") : (w.emph ? "#b3261c" : "#211813"); g.globalCompositeOperation = emph ? "source-over" : "multiply"; g.fillText(t, x, y0 + li * lh); g.globalCompositeOperation = "source-over"; }
          x += ww + g.measureText(" ").width;
        });
      });
      g.restore();
    });
    P.relight(g, S, 0.8);
    c.save(); c.globalAlpha = out; c.drawImage(g.canvas, 0, 0); c.restore();
    S.person(c);
    P.grain(c, S, 0.07);
  },
});
