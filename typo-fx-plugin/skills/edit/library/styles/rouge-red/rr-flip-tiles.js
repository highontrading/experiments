// Flip Tiles: every word is a tile that flips over on its own word: cream while spoken, then black once said.
VFX.style({
  id: "rr-flip-tiles", name: "Flip Tiles", bg: "rouge-red", family: "inverse",
  fonts: ["Oswald"],
  desc: "Each word arrives on its own card that flips over in 3D: cream face while it is spoken, then it flips again to a black face as the next word lands.",
  use: "Step-by-step tips and quick lists where the rhythm of the line should be visible.",
  needs: [],
  render(c, S) {
    const K = RR.C, lt = S.lt, a = RR.out(S);
    const pages = U.pages(S.words, { max: 6, chars: 24 });
    const pg = U.pageAt(pages, lt); if (!pg) return;
    const fontFn = s => U.font(s, "Oswald", 700);
    const fit = RR.fitLines(c, RR.up(pg.words), 860, 2, 118, fontFn, 54, 0.45);
    c.font = fontFn(fit.size);
    const cap = RR.cap(c), padX = fit.size * 0.18, padY = fit.size * 0.2, th = cap + padY * 2, lh = th + 18;
    const yTop = 1250 - ((fit.lines.length - 1) * lh) / 2 - th / 2;
    c.textBaseline = "alphabetic";
    fit.lines.forEach((ln, li) => {
      const x0 = S.W / 2 - ln.width / 2, y = yTop + li * lh;
      ln.words.forEach(w => {
        if (!RR.on(w, lt, 0.08)) return;
        const nxt = S.words[w.i + 1];
        // flip 1 (in): edge-on -> cream. flip 2 (out, when next word starts): cream -> black
        const f1 = U.inv(w.t0 - 0.08, w.t0 + 0.12, lt);
        const f2 = nxt ? U.inv(nxt.t0 - 0.02, nxt.t0 + 0.18, lt) : 0;
        let sy, face;
        if (f2 > 0) { const ang = U.inOut(f2) * Math.PI; sy = Math.abs(Math.cos(ang)); face = ang < Math.PI / 2 ? "cream" : "black"; }
        else { sy = U.outBack(f1, 2); face = "cream"; }
        const cx = x0 + w.x + w.width / 2, cy = y + th / 2;
        c.save(); c.globalAlpha = a; c.translate(cx, cy); c.scale(1, Math.max(0.02, sy));
        const tw = w.width + padX * 2;
        c.shadowColor = "rgba(10,0,2,0.45)"; c.shadowBlur = 20; c.shadowOffsetY = 8;
        c.fillStyle = face === "cream" ? K.cream : K.ink; U.rr(c, -tw / 2, -th / 2, tw, th, 8); c.fill();
        c.shadowColor = "transparent";
        // fold line
        c.fillStyle = face === "cream" ? "rgba(0,0,0,0.12)" : "rgba(255,255,255,0.08)"; c.fillRect(-tw / 2, -1, tw, 2);
        c.fillStyle = face === "cream" ? K.ox : K.cream;
        c.fillText(w.w, -w.width / 2, cap / 2);
        c.restore();
      });
    });
  },
});
