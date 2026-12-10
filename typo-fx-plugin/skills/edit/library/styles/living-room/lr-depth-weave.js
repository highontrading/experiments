// Depth Weave: big serif capitals weave through him: some words pass behind his body, the next ones in front.
VFX.style({
  id: "lr-depth-weave", name: "Depth Weave", bg: "living-room", family: "person",
  fonts: ["Gloock"],
  desc: "Large serif capitals stack across his chest and weave through the shot: alternate words slide in behind his body, the others in front of it.",
  use: "Talking-head hooks that need depth and a bit of a 3D feel without leaving the frame.",
  needs: ["cut"],
  render(c, S) {
    const pages = LR.pages(S.words, { max: 5, chars: 22 });
    const pg = LR.pageAt(pages, S.lt); if (!pg) return;
    const out = LR.out(S);
    const F = s => U.font(s, "Gloock", 400);
    const ws = pg.words.map(w => ({ ...w, w: w.w.toUpperCase() }));
    const L = LR.layout(c, ws, 960, 150, F, 3, 70);
    const lh = L.size * 0.98;
    const cy = U.clamp(S.head.y1 + 250, 1050, 1300);
    const y0 = cy - (L.lines.length - 1) * lh / 2 + L.size * 0.36;
    const items = [];
    L.lines.forEach((ln, li) => ln.words.forEach((w, j) => items.push({ w, x: 540 - ln.width / 2 + w.x, y: y0 + li * lh, front: w.i % 2 === 0 || w.emph })));
    const draw = (it) => {
      const k = U.inv(it.w.t0 - 0.06, it.w.t0 + 0.26, S.lt); if (k <= 0) return;
      const e = U.outCubic(k);
      c.save(); c.font = F(L.size); c.globalAlpha = out * U.clamp(k * 2);
      const dx = (1 - e) * (it.front ? -60 : 60);
      if (it.front) LR.shadow(c, 34, 0.65, 10); else LR.shadow(c, 18, 0.45, 3);
      c.fillStyle = it.w.emph ? LR.C.amber : (it.front ? "#fff6e8" : "#e9d3b3");
      c.fillText(it.w.w, it.x + dx, it.y);
      c.restore();
    };
    items.filter(i => !i.front).forEach(draw);
    S.person(c);
    // ghost of the hidden words through him, so the line still reads
    c.save(); c.globalAlpha = 0.42; items.filter(i => !i.front).forEach(it => { const k = U.inv(it.w.t0 - 0.06, it.w.t0 + 0.26, S.lt); if (k <= 0) return; c.font = F(L.size); c.fillStyle = "#fff1dc"; c.fillText(it.w.w, it.x + (1 - U.outCubic(k)) * 60, it.y); }); c.restore();
    items.filter(i => i.front).forEach(draw);
  },
});
