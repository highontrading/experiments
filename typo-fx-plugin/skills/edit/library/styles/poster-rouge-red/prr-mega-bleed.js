// Mega Bleed: wall of justified condensed type, every line edge to edge and bleeding off, him in front.
VFX.style({
  id: "prr-mega-bleed", name: "Mega Bleed", bg: "rouge-red", family: "layout", collection: "poster",
  fonts: ["Anton", "Inter"],
  desc: "The whole line becomes a wall of justified condensed type that bleeds off both edges behind him; each word rises out of its own slot as it is spoken, worn like a screenprinted gig poster.",
  use: "Hooks and one-line statements that should own the entire frame.",
  needs: ["cut"], assets: PRR.ALL,
  render(c, S) {
    const K = PRR.C, lt = S.lt;
    const fontFn = s => U.font(s, "Anton", 400);
    const BW = 1150;
    const st = PRR.stack(c, PRR.up(S.words), BW, 1240, fontFn, { gap: 0.16, lead: 0.07, maxSize: 520, minLines: Math.min(3, S.words.length) });
    const L = U.layer("prr-mega"), g = L.c;
    const top = 860 - st.h / 2;
    st.lines.forEach((ln, li) => {
      g.font = fontFn(ln.size); g.textBaseline = "alphabetic";
      const x0 = (S.W - BW) / 2 + (BW - ln.w) / 2, y = top + ln.y;
      ln.words.forEach(w => {
        if (!PRR.on(w, lt)) return;
        const k = U.outQuint(PRR.k(w, lt, 0.3));
        g.save(); g.beginPath(); g.rect(x0 + w.x - 10, y - ln.asc - 6, w.width + 20, ln.asc + 12); g.clip();
        g.fillStyle = w.emph ? K.ink : K.bone;
        g.fillText(w.w, x0 + w.x, y + (1 - k) * ln.asc * 1.05);
        g.restore();
      });
    });
    PRR.texOn(g, S, "paper.jpg", "multiply", 0.9, 1.2);
    PRR.erode(g, S, 31 + S.seed, 1, 0.7, 0.55);
    PRR.light(g, S, 0.45);
    PRR.personShadow(g, S, 34, 20, 28, 0.55);
    c.save(); c.globalAlpha = PRR.out(S); c.drawImage(L.cv, 0, 0); c.restore();
    S.person(c);
    // the letters he hides continue as outlines over him
    PRR.ghost(c, S, gg => {
      st.lines.forEach(ln => {
        gg.font = fontFn(ln.size); gg.lineJoin = "round";
        const x0 = (S.W - BW) / 2 + (BW - ln.w) / 2, y = top + ln.y;
        ln.words.forEach(w => {
          if (!PRR.on(w, lt)) return;
          const k = U.outQuint(PRR.k(w, lt, 0.3));
          gg.save(); gg.beginPath(); gg.rect(x0 + w.x - 10, y - ln.asc - 6, w.width + 20, ln.asc + 12); gg.clip();
          const yy = y + (1 - k) * ln.asc * 1.05;
          gg.lineWidth = 7; gg.strokeStyle = "rgba(12,6,8,0.85)"; gg.strokeText(w.w, x0 + w.x, yy);
          gg.lineWidth = 2.5; gg.strokeStyle = w.emph ? K.acid : K.bone; gg.strokeText(w.w, x0 + w.x, yy);
          gg.restore();
        });
      });
    }, 0.9 * PRR.out(S), true);
    // tiny meta strip
    c.save(); c.globalAlpha = S.inP * PRR.out(S); c.fillStyle = K.bone; c.font = U.font(20, "Inter", 700); c.letterSpacing = "5px";
    c.fillText("VOL. 07 — LIVE FROM THE RED ROOM", 70, top - 26); c.restore();
    PRR.grain(c, S, 0.28);
  },
});
