// Jump Box: a cream highlight box springs from word to word underneath the text.
VFX.style({
  id: "rr-jump-box", name: "Jump Box", bg: "rouge-red", family: "emphasis",
  fonts: ["Bebas Neue"],
  desc: "Tall caps appear as spoken while a solid cream box leaps from word to word with a springy overshoot, flipping the active word to oxblood.",
  use: "Fast explainer or listicle reels where the eye should track exactly what is being said.",
  needs: [],
  render(c, S) {
    const K = RR.C, lt = S.lt;
    const pages = U.pages(S.words, { max: 6, chars: 24 });
    const pg = U.pageAt(pages, lt); if (!pg) return;
    const fontFn = s => U.font(s, "Bebas Neue", 400);
    const fit = RR.fitLines(c, RR.up(pg.words), 880, 2, 132, fontFn, 70, 0.3);
    c.font = fontFn(fit.size);
    const cap = RR.cap(c), lh = fit.size * 0.98, padX = fit.size * 0.1, padY = fit.size * 0.15;
    const yTop = 1250 - (fit.lines.length - 1) * lh / 2 + cap / 2;
    const rects = [];
    RR.scrimLines(c, S, fit.lines, S.W / 2, yTop, lh, cap, 0.38, S.words[0].t0);
    fit.lines.forEach((ln, li) => { const x0 = S.W / 2 - ln.width / 2, y = yTop + li * lh; ln.words.forEach(w => rects.push({ w, x: x0 + w.x, y, wd: w.width })); });
    const a = RR.out(S); c.globalAlpha = a;
    // which rect is active, and spring from the previous one
    let ai = -1; rects.forEach((r, k) => { if (lt >= r.w.t0 - 0.02) ai = k; });
    if (ai >= 0) {
      const cur = rects[ai], prev = rects[Math.max(0, ai - 1)];
      const s = ai === 0 ? U.outBack(U.inv(cur.w.t0 - 0.02, cur.w.t0 + 0.16, lt)) : U.spring(lt - cur.w.t0 + 0.02, 22, 0.42);
      const bx = U.lerp(prev.x, cur.x, ai === 0 ? 1 : s), by = U.lerp(prev.y, cur.y, ai === 0 ? 1 : s);
      const bw = U.lerp(prev.wd, cur.wd, ai === 0 ? 1 : s);
      const sc = ai === 0 ? U.clamp(s, 0, 1.2) : 1;
      const stretch = 1 + Math.abs(1 - s) * 0.12;
      c.fillStyle = K.cream;
      c.save(); c.translate(bx + bw / 2, by - cap / 2); c.scale(sc * stretch, sc / stretch);
      c.fillRect(-bw / 2 - padX, -cap / 2 - padY, bw + padX * 2, cap + padY * 2); c.restore();
    }
    c.textBaseline = "alphabetic";
    rects.forEach((r, k) => {
      if (!RR.on(r.w, lt)) return;
      const e = U.outCubic(U.inv(r.w.t0 - 0.04, r.w.t0 + 0.1, lt));
      c.globalAlpha = a * e;
      const inBox = k === ai;
      c.fillStyle = inBox ? K.ox : K.cream;
      if (!inBox) { c.shadowColor = "rgba(20,0,4,0.55)"; c.shadowBlur = 18; c.shadowOffsetY = 4; }
      c.fillText(r.w.w, r.x, r.y + (1 - e) * 10);
      c.shadowColor = "transparent"; c.shadowBlur = 0; c.shadowOffsetY = 0;
    });
  },
});
