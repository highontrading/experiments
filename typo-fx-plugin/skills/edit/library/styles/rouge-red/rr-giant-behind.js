// Giant Behind: the spoken word, enormous, set behind the head and shoulders; the line runs small below.
VFX.style({
  id: "rr-giant-behind", name: "Giant Behind", bg: "rouge-red", family: "person",
  fonts: ["Anton", "Inter"],
  desc: "The spoken word fills the width of the frame in giant cream caps behind the person's head and shoulders, while the full line builds in small tracked caps at the bottom.",
  use: "Personal-brand and fashion reels where the speaker should feel embedded in the typography.",
  needs: ["cut"],
  render(c, S) {
    const K = RR.C, lt = S.lt;
    const act = U.activeIdx(S.words, lt + 0.02); if (act < 0) return;
    const w = S.words[act], a = RR.out(S);
    const fontFn = s => U.font(s, "Anton", 400);
    const txt = w.w.toUpperCase().replace(/[,.;:!?]$/, "");
    const size = U.fit(c, txt, 960, 520, fontFn, 120);
    c.font = fontFn(size);
    const cap = RR.cap(c);
    const base = Math.max(345 + cap, S.head.y0 + cap * 0.9);
    const k = U.outQuint(U.inv(w.t0 - 0.03, w.t0 + 0.22, lt));
    c.save(); c.globalAlpha = a; c.textAlign = "center"; c.textBaseline = "alphabetic";
    c.letterSpacing = (1 - k) * 40 + "px";
    c.fillStyle = K.cream;
    c.translate(S.W / 2, base + (1 - k) * 40);
    c.fillText(txt, 0, 0);
    c.restore();
    S.person(c);
    // running line, small, bottom
    const pages = U.pages(S.words, { max: 7, chars: 34 });
    const pg = U.pageAt(pages, lt);
    c.globalAlpha = a; c.font = U.font(34, "Inter", 700); c.textBaseline = "alphabetic";
    const line = pg.words.filter(x => RR.on(x, lt)).map(x => x.w.toUpperCase()).join(" ");
    c.fillStyle = K.cream; c.shadowColor = "rgba(0,0,0,0.6)"; c.shadowBlur = 12;
    U.spaced(c, line, S.W / 2, 1400, 6, "center");
  },
});
