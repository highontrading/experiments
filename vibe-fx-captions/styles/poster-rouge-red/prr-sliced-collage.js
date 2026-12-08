// Sliced Collage: the photo is cut into bands that slide apart; paper strips with the words are pasted into the gaps.
VFX.style({
  id: "prr-sliced-collage", name: "Sliced Collage", bg: "rouge-red", family: "person", collection: "poster",
  fonts: ["Archivo Black", "Instrument Serif", "Inter"],
  desc: "The frame is sliced into photo bands that slide apart as he speaks, nudged off-axis like a paper collage, and cream strips printed with the words are pasted into the gaps between his head, chest and legs.",
  use: "Breakdowns, step-by-step thoughts and editorial lines that read in chunks.",
  needs: [], assets: PRR.ALL,
  render(c, S) {
    const K = PRR.C, lt = S.lt, out = PRR.out(S);
    const words = PRR.up(S.words);
    const n = Math.min(3, words.length);
    const groups = PRR.split(words, n);
    const cuts = [S.head.y1 + 80, S.head.y1 + 390, S.head.y1 + 700].slice(0, n);
    const fontFn = s => U.font(s, "Archivo Black", 400);
    const gaps = groups.map(gr => { const fb = PRR.fitBox(c, gr, 900, 150, fontFn, 120, 1.05, 34, 0.22); return { fb, h: fb.asc + (fb.lines.length - 1) * fb.lh + 56, k: U.outCubic(U.inv(gr[0].t0 - 0.12, gr[0].t0 + 0.16, lt)) }; });
    // background paper
    c.fillStyle = "#1a1012"; c.fillRect(0, 0, S.W, S.H);
    // photo bands, each pushed down by the gaps above it
    const edges = [0, ...cuts, S.H];
    let push = 0;
    for (let i = 0; i < edges.length - 1; i++) {
      if (i > 0) push += gaps[i - 1].h * gaps[i - 1].k;
      const y0 = edges[i], y1 = edges[i + 1], dx = i ? (i % 2 ? 26 : -22) * (gaps[i - 1].k) : 0, rot = i ? (i % 2 ? -0.012 : 0.01) * gaps[i - 1].k : 0;
      const dy = push;
      c.save(); c.translate(S.W / 2 + dx, (y0 + y1) / 2 + dy); c.rotate(rot); c.translate(-S.W / 2, -(y0 + y1) / 2);
      c.shadowColor = "rgba(0,0,0,0.55)"; c.shadowBlur = 22; c.shadowOffsetY = 8;
      PRR.tornPath(c, -4, y0, S.W + 8, y1 - y0, i * 5 + 2, i ? 3 : 0, 10, [i ? 1 : 0, 0, i < edges.length - 2 ? 1 : 0, 0]);
      c.fillStyle = "#000"; c.fill(); c.shadowColor = "transparent"; c.clip();
      c.drawImage(S.footage, 0, 0); c.restore();
    }
    // word strips in the gaps
    push = 0;
    const totalShift = 0;
    groups.forEach((gr, gi) => {
      const gp = gaps[gi]; if (gp.k <= 0) { return; }
      const yc = cuts[gi] + push - totalShift + gp.h * gp.k / 2 + (gi ? 0 : 0);
      push += gp.h * gp.k;
      c.save(); c.globalAlpha = out; c.translate(S.W / 2, yc); c.rotate((gi % 2 ? 0.018 : -0.014)); c.scale(1, gp.k);
      const sw = 1000, sh = gp.h - 8;
      PRR.sheet(c, S, -sw / 2, -sh / 2, sw, sh, { seed: gi + 11, color: gi === 1 ? K.acid : K.bone, jag: 2, wrinkle: 0.4, shadow: 0.5, sides: [1, 0, 1, 0] });
      c.font = fontFn(gp.fb.size); c.fillStyle = K.ink;
      const bh = gp.fb.asc + (gp.fb.lines.length - 1) * gp.fb.lh;
      gp.fb.lines.forEach((ln, li) => ln.words.forEach(w => { if (!PRR.on(w, lt)) return; c.globalAlpha = out * U.clamp(PRR.k(w, lt, 0.08) * 1.4); c.fillStyle = w.emph ? K.red : K.ink; c.fillText(w.w, -ln.width / 2 + w.x, -bh / 2 + gp.fb.asc + li * gp.fb.lh); }));
      c.globalAlpha = out; c.font = U.font(26, "Instrument Serif", 400, "italic"); c.fillStyle = K.ink; c.fillText(`(${["i", "ii", "iii"][gi]})`, -sw / 2 + 22, -sh / 2 + 30);
      c.restore();
    });
    PRR.grain(c, S, 0.24);
  },
});
