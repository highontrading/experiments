// Spotlight: the studio goes dark; one soft pool stays on the speaker while a gold beam finds each word as it is said.
VFX.style({
  id: "rr-spotlight", name: "Spotlight", bg: "rouge-red", family: "reveal",
  fonts: ["Cinzel", "Inter"],
  desc: "The house lights drop to a single pool on the speaker; the line waits almost invisible in the dark and a warm spotlight glides across, lighting each word as it is spoken.",
  use: "Award, announcement and 'and the winner is' moments; dramatic reveals in a single line.",
  needs: [],
  render(c, S) {
    const K = RR.C, lt = S.lt, a = RR.out(S);
    const dim = U.outCubic(U.inv(0, 0.4, lt)) * a;
    // darkness with a pool on the person
    const g = c.createRadialGradient(S.head.cx, S.body.y0 + S.body.h * 0.32, 80, S.head.cx, S.body.y0 + S.body.h * 0.32, 760);
    g.addColorStop(0, "rgba(6,0,2,0)"); g.addColorStop(0.55, `rgba(6,0,2,${0.55 * dim})`); g.addColorStop(1, `rgba(6,0,2,${0.86 * dim})`);
    c.fillStyle = g; c.fillRect(0, 0, S.W, S.H);
    const pages = U.pages(S.words, { max: 4, chars: 20 });
    const pg = U.pageAt(pages, lt); if (!pg) return;
    const fontFn = s => U.font(s, "Cinzel", 700);
    c.letterSpacing = "6px";
    const fit = RR.fitLines(c, RR.up(pg.words), 880, 2, 100, fontFn, 50, 0.36);
    c.font = fontFn(fit.size);
    const cap = RR.cap(c), lh = cap * 1.9;
    const yTop = 1300 - (fit.lines.length - 1) * lh / 2 + cap / 2;
    const pos = [];
    fit.lines.forEach((ln, li) => { const x0 = S.W / 2 - ln.width / 2; ln.words.forEach(w => pos.push({ w, x: x0 + w.x, y: yTop + li * lh, wd: w.width })); });
    // beam centre: glide between word centres
    let bi = -1; pos.forEach((p, k) => { if (lt >= p.w.t0 - 0.05) bi = k; });
    let bx = pos[0].x + pos[0].wd / 2, by = pos[0].y - cap / 2, br = 0;
    if (bi >= 0) {
      const cur = pos[bi], prv = pos[Math.max(0, bi - 1)];
      const m = bi === 0 ? 1 : U.inOut(U.inv(cur.w.t0 - 0.08, cur.w.t0 + 0.12, lt));
      bx = U.lerp(prv.x + prv.wd / 2, cur.x + cur.wd / 2, m); by = U.lerp(prv.y, cur.y, m) - cap / 2;
      br = U.lerp(prv.wd, cur.wd, m) * 0.62 + 90;
      br *= U.outCubic(U.inv(pos[0].w.t0 - 0.1, pos[0].w.t0 + 0.15, lt));
    }
    if (br > 0) {
      c.save(); c.globalCompositeOperation = "screen";
      const sg = c.createRadialGradient(bx, by, 0, bx, by, br);
      sg.addColorStop(0, `rgba(255,214,150,${0.42 * a})`); sg.addColorStop(0.6, `rgba(220,140,80,${0.16 * a})`); sg.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = sg; c.beginPath(); c.ellipse(bx, by, br * 1.15, br * 0.8, 0, 0, Math.PI * 2); c.fill(); c.restore();
    }
    c.textBaseline = "alphabetic";
    pos.forEach(p => {
      if (!RR.on(p.w, lt, 0.05)) return;
      const lit = U.clamp(1 - Math.abs((p.x + p.wd / 2) - bx) / (p.wd / 2 + br * 0.9)) * (br > 0 ? 1 : 0);
      const e = U.inv(p.w.t0 - 0.05, p.w.t0 + 0.15, lt);
      c.globalAlpha = a * e;
      c.fillStyle = `rgba(248,236,224,${0.5 + 0.5 * lit})`;
      if (lit > 0.3) { c.shadowColor = `rgba(255,190,110,${0.7 * lit})`; c.shadowBlur = 30; }
      c.fillText(p.w.w, p.x, p.y); c.shadowBlur = 0;
    });
    c.letterSpacing = "0px";
  },
});
