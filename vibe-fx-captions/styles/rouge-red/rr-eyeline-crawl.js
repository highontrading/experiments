// Eye-Line Crawl: huge caps crawl right-to-left at eye level and pass behind the speaker's head.
VFX.style({
  id: "rr-eyeline-crawl", name: "Eye-Line Crawl", bg: "rouge-red", family: "person",
  fonts: ["Anton"],
  desc: "A single line of giant cream caps crawls right to left at eye level, each new word entering from the edge as it is spoken and sliding behind the speaker's head.",
  use: "Continuous narration and storytelling where the words should flow past like a ticker.",
  needs: ["cut"],
  render(c, S) {
    const K = RR.C, lt = S.lt, a = RR.out(S);
    const fontFn = s => U.font(s, "Anton", 400);
    const size = 200; c.font = fontFn(size);
    const cap = RR.cap(c), gap = size * 0.24;
    const ws = RR.up(S.words);
    let x = 0; const pos = ws.map(w => { const wd = c.measureText(w.w).width; const p = { w, x, wd }; x += wd + gap; return p; });
    // scroll so the latest word's right edge sits at the frame edge when spoken (smoothed)
    const target = t => { let off = pos[0].x + pos[0].wd - 990; pos.forEach((p, i) => { if (!i) return; const k = U.inOut(U.inv(p.w.t0 - 0.1, p.w.t0 + 0.25, t)); off = U.lerp(off, p.x + p.wd - 990, k); }); return off; };
    const drift = lt * 18;
    const off = target(lt) + drift;
    const base = U.clamp(S.head.cy + cap / 2, 330 + cap, 900);
    c.textBaseline = "alphabetic";
    c.save(); c.shadowColor = "rgba(10,0,2,0.5)"; c.shadowBlur = 24;
    pos.forEach(p => {
      if (!RR.on(p.w, lt, 0.1)) return;
      const k = U.outCubic(U.inv(p.w.t0 - 0.1, p.w.t0 + 0.15, lt));
      const px = p.x - off + (1 - k) * 160;
      if (px > S.W || px + p.wd < 0) return;
      c.globalAlpha = a * k;
      c.fillStyle = p.w.emph ? K.champ : K.cream;
      c.fillText(p.w.w, px, base);
    });
    c.restore();
    // blood rule under the crawl
    c.globalAlpha = a; c.fillStyle = K.blood; c.fillRect(0, base + 26, S.W * U.inOut(S.inP), 10);
    S.person(c);
  },
});
