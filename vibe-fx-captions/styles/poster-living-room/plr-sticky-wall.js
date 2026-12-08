// Sticky Wall: a wall of sticky notes slaps up behind him, one Sharpie word per note.
VFX.style({
  id: "plr-sticky-wall", name: "Sticky Wall", bg: "living-room", collection: "poster", family: "layout",
  fonts: ["Permanent Marker", "Kalam"],
  desc: "Square sticky notes in yellow, pink, mint and orange slap onto the wall behind him in a loose grid, each spoken word written on its note in thick black Sharpie, the key word circled in red.",
  use: "Brainstorms, plans, to-do lists, 'here is my process' and productivity tips.",
  needs: ["cut"],
  assets: PLR.A("paper.jpg", "grain.jpg"),
  render(c, S) {
    const P = PLR, C = P.C, out = P.out(S);
    const N = S.words.length;
    // slots: rows above his head, then the two sides beside it (raw scene coords)
    const slots = P.memo("swslots" + N, () => {
      const cols = N > 12 ? 5 : 4, sz = cols === 5 ? 172 : 206, gap = cols === 5 ? 14 : 18;
      const out = [], x0 = 540 - (cols * sz + (cols - 1) * gap) / 2;
      for (let r = 0; r < 2; r++) for (let q = 0; q < cols; q++) out.push([x0 + q * (sz + gap) + sz / 2, 335 + sz / 2 + r * (sz + gap)]);
      const sy = 335 + 2 * (sz + gap) + sz / 2, rows = Math.max(1, Math.ceil((N - out.length) / 2));
      for (let r = 0; r < rows + 1; r++) { out.push([60 + sz / 2 + 10, sy + r * (sz + gap)]); out.push([1020 - sz / 2 - 10, sy + r * (sz + gap)]); }
      return { pos: out, sz };
    });
    const NOTE = ["#f7e26b", "#f6a8bd", "#a8dcc0", "#f5a65b", "#9fd0ef", "#f7e26b"];
    const paper = P.img(S, "paper.jpg");
    const lay = U.layer("plr-sw"); const g = lay.c;
    const ms = U.layer("plr-measure", 8, 8).c;
    S.words.forEach((w, i) => {
      const p = P.show(w, S.lt, 0.22); if (p <= 0) return;
      const [rx, ry] = slots.pos[i]; const [x, y] = S.map(rx, ry); const sz = slots.sz * S.zoom;
      const e = U.outBack(p, 2), rot = P.j(S.seed * 7 + i * 1.9, 0.07);
      const col = w.emph ? "#f26b4f" : NOTE[(i * 7 + S.seed) % NOTE.length];
      g.save(); g.translate(x, y); g.rotate(rot + (1 - e) * 0.2); const sc = 1.25 - 0.25 * e; g.scale(sc, sc); g.globalAlpha = U.clamp(p * 4);
      const h = sz / 2;
      // curled shadow: bottom lifts away from the wall
      g.save(); P.shadow(g, 16, 0.45, 10 * e + 4, 3);
      g.beginPath(); g.moveTo(-h, -h); g.lineTo(h, -h); g.lineTo(h, h - 4); g.quadraticCurveTo(0, h + 6, -h, h - 4); g.closePath();
      g.fillStyle = col; g.fill(); g.restore();
      g.save(); g.clip();
      if (paper) { g.globalCompositeOperation = "multiply"; g.fillStyle = P.pat(g, paper, 0.7, i * 90, i * 40); g.fillRect(-h, -h, sz, sz); g.globalCompositeOperation = "source-over"; }
      let gr = g.createLinearGradient(0, -h, 0, h);
      gr.addColorStop(0, "rgba(0,0,0,0.10)"); gr.addColorStop(0.16, "rgba(0,0,0,0)"); gr.addColorStop(0.7, "rgba(255,255,255,0.06)"); gr.addColorStop(1, "rgba(60,30,0,0.22)");
      g.fillStyle = gr; g.fillRect(-h, -h, sz, sz);
      gr = g.createLinearGradient(-h, 0, h, 0); gr.addColorStop(0, "rgba(0,0,0,0.06)"); gr.addColorStop(0.5, "rgba(255,255,255,0.05)"); gr.addColorStop(1, "rgba(0,0,0,0.08)");
      g.fillStyle = gr; g.fillRect(-h, -h, sz, sz);
      g.restore();
      // sharpie word
      const t = w.w;
      const fs = U.fit(ms, t, sz - 34, Math.min(sz * 0.36, 80), s => U.font(s, "Permanent Marker", 400), 18);
      g.font = U.font(fs, "Permanent Marker", 400); g.textAlign = "center"; g.textBaseline = "middle";
      g.fillStyle = "rgba(22,18,16,0.93)"; g.fillText(t, 0, 4);
      g.textAlign = "left";
      if (w.emph) {
        const cp = U.inv(0.35, 1, U.inv(w.t0, w.t0 + 0.6, S.lt));
        g.font = U.font(fs, "Permanent Marker", 400); const tw = g.measureText(t).width;
        P.strokes(g, [P.shLoop(0, 4, tw / 2 + 20, fs * 0.75, S.seed + i)], cp, { col: "#c2201a", w: 5 });
      }
      g.restore();
    });
    P.relight(g, S, 0.8);
    c.save(); c.globalAlpha = out; c.drawImage(lay.cv, 0, 0); c.restore();
    S.person(c);
    P.grain(c, S, 0.07);
  },
});
