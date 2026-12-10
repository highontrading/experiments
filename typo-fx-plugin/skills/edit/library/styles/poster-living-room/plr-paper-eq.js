// Paper Equalizer: torn construction-paper bars dance with his voice on the wall behind him, under a cut-paper headline.
VFX.style({
  id: "plr-paper-eq", name: "Paper Equalizer", bg: "living-room", collection: "poster", family: "voice",
  fonts: ["Anton", "Courier Prime"],
  desc: "A row of torn construction-paper strips on the wall behind him jumps like a hand-made equalizer with his voice, under a cut-paper headline whose words drop in as he says them and bounce on the loud beats.",
  use: "Podcasts, music, voice-overs and anything where you want the room to react to the voice.",
  needs: ["cut"],
  assets: PLR.A("paper.jpg", "grain.jpg"),
  render(c, S) {
    const P = PLR, out = P.out(S);
    const amp = S.amp();
    const ms = U.layer("plr-measure", 8, 8).c;
    const L = P.memo("eq" + P.segKey(S), () => P.stack(ms, S.words, {
      target: 7, fill: true, maxW: 930, maxH: 330, maxSize: 160, lh: 1.0, gap: 0.2,
      txt: w => w.w.toUpperCase(), font: (s) => U.font(s, "Anton", 400),
    }));
    const COLS = ["#e0472c", "#f0b43a", "#4d93d6", "#6fa65a", "#ee8fb0", "#f07a2e"];
    const pt = P.img(S, "paper.jpg");
    const g = U.layer("plr-eq").c;
    // bars standing on the sideboard line
    const [, base] = S.map(540, 925), NB = 15, bw = 56, gap = (1000 - NB * bw) / (NB - 1);
    for (let i = 0; i < NB; i++) {
      const f = 0.5 + 0.5 * Math.sin(S.t * (5 + i * 0.7) + i * 1.9);
      const centre = 1 - Math.abs(i - (NB - 1) / 2) / NB;
      const hgt = 40 + (amp * (0.5 + 0.5 * f) * 420 + 30 * f) * (0.5 + 0.7 * centre);
      const x = 40 + i * (bw + gap), y = base - hgt;
      P.paper(g, x, y, bw, hgt, { seed: i * 13 + 5, col: COLS[i % COLS.length], tex: pt, sides: "t", jag: 4, rim: true, shadow: [10, 0.45, 4, 2], light: true });
    }
    // headline words, cut paper, bouncing on loud beats
    const top = 340;
    let k = 0;
    L.lines.forEach(ln => {
      const lx = 540 - ln.width / 2;
      ln.items.forEach(it => {
        const w = it.w, idx = k++;
        const p = U.inv(w.t0 - 0.06, w.t0 + 0.12, S.lt); if (p <= 0) return;
        const e = U.outBack(p, 2.5), active = S.lt >= w.t0 && S.lt <= w.t1 + 0.1;
        const bounce = active ? amp * 0.12 : 0;
        ms.font = it.f; const m = ms.measureText(it.t), asc = m.actualBoundingBoxAscent;
        const cx = lx + it.x + it.width / 2, cy = top + ln.y - asc / 2;
        g.save(); g.translate(cx, cy - (1 - e) * 60); g.rotate(P.j(idx * 3 + S.seed, 0.03)); g.scale(1 + bounce, 1 + bounce); g.globalAlpha = U.clamp(p * 3);
        g.font = it.f; g.lineJoin = "round"; g.strokeStyle = "#f7f2e6"; g.lineWidth = ln.s * 0.09;
        P.shadow(g, 10, 0.5, 6, 3); g.strokeText(it.t, -it.width / 2, asc / 2); P.noShadow(g);
        g.fillStyle = w.emph ? "#e0472c" : "#1c1a1a"; g.fillText(it.t, -it.width / 2, asc / 2);
        g.restore();
      });
    });
    P.relight(g, S, 0.7);
    c.save(); c.globalAlpha = out; c.drawImage(g.canvas, 0, 0); c.restore();
    S.person(c);
    P.grain(c, S, 0.07);
  },
});
