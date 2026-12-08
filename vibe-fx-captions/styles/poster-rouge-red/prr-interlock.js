// Interlock: huge block lines woven through him; words beside him tuck behind his arms, words across him sit in front.
VFX.style({
  id: "prr-interlock", name: "Interlock", bg: "rouge-red", family: "person", collection: "poster",
  fonts: ["Archivo"],
  desc: "Huge extended block lines are woven through him: the words that cross his body sit in front with a hard black drop, the words at the edges tuck behind his arms, so the lockup wraps around the person.",
  use: "Statements about identity, focus or being 'in it': when the words should wrap around the speaker.",
  needs: ["cut"], assets: PRR.ALL,
  render(c, S) {
    const K = PRR.C, lt = S.lt, out = PRR.out(S);
    const fontFn = s => `normal 900 expanded ${Math.round(s)}px "Archivo"`;
    const words = PRR.up(S.words);
    const yTop = S.head.y1 + 60, yBot = 1460;
    const fb = PRR.fitBox(c, words, 1000, yBot - yTop, fontFn, 200, 1.02, 40, 0.3);
    c.font = fontFn(fb.size);
    const tx0 = S.body.x0 + S.body.w * 0.2, tx1 = S.body.x1 - S.body.w * 0.2;
    const items = [];
    fb.lines.forEach((ln, li) => {
      const x0 = S.W / 2 - ln.width / 2, y = yTop + fb.asc + li * (fb.lh + 10);
      ln.words.forEach(w => { const x = x0 + w.x; items.push({ w, x, y, front: (Math.min(x + w.width, S.body.x1) - Math.max(x, S.body.x0)) > w.width * 0.4 }); });
    });
    const draw = (cc, front) => items.forEach(it => {
      if (it.front !== front || !PRR.on(it.w, lt)) return;
      const k = U.outQuint(PRR.k(it.w, lt, 0.22));
      cc.save(); cc.globalAlpha = out; cc.font = fontFn(fb.size);
      cc.translate((1 - k) * (it.x < S.W / 2 ? -80 : 80), 0);
      cc.fillStyle = K.black; for (let d = 1; d <= 10; d += 1.5) cc.fillText(it.w.w, it.x + d, it.y + d);
      cc.fillStyle = it.w.emph ? K.acid : K.bone; cc.fillText(it.w.w, it.x, it.y);
      cc.restore();
    });
    draw(c, false);
    S.person(c);
    draw(c, true);
    PRR.grain(c, S, 0.22);
  },
});
