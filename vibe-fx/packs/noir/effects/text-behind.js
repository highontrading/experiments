// Text Behind: a magazine-cover masthead rises up behind the speaker's head; he stays in front and casts a soft shadow on it.
FX.def("text-behind", {
  name: "Text Behind", cat: "person",
  desc: "A giant serif masthead rises letter by letter from behind the speaker's shoulders and locks in behind their head like a fashion-magazine cover, with their soft shadow falling across the type.",
  use: "Titles, names and one-word themes: the classic cover look whenever the word should feel like it belongs to the shot.",
  needs: ["cut", "head"],
  params: { word: "MUSE", left: "Nº 06|THE QUIET ISSUE", right: "SS / 27|PARIS" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -17], ["pv-shimmer", 0.08, -21], ["pv-thump", 0.2, -15], ["pv-tick2", 0.34, -22, -0.6], ["pv-tick2", 0.4, -22, 0.6], ["pv-reverse", 0.9, -22]],
  setup(L) {
    const P = this.params;
    const wrap = el("div", "abs", L.IB);
    wrap.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const row = el("div", "abs", wrap);
    row.style.cssText = "left:-40px;width:1160px;top:186px;text-align:center;white-space:nowrap;font:400 400px/1 var(--serif);letter-spacing:-.005em;color:var(--ivory);";
    const letters = [...P.word].map(c => { const s = el("span", "", row, c);
      s.style.cssText = "display:inline-block;transform-origin:50% 100%;background:linear-gradient(180deg,#F7F3EA 0%,#E9E2D4 60%,#CFC6B6 100%);-webkit-background-clip:text;background-clip:text;color:transparent;"; return s; });
    // the speaker's own shadow, falling on the type
    const shadow = el("div", "person", wrap);
    // cover lines, in front
    const mk = (txt, side) => { const d = el("div", "abs", L.OV); const [a, b] = txt.split("|");
      d.style.cssText = `top:584px;${side === "l" ? "left:72px;text-align:left" : "right:122px;text-align:right"};font:500 22px/1.6 var(--mono);letter-spacing:.2em;color:var(--muted);white-space:nowrap;`;
      d.innerHTML = side === "l" ? `<div style="color:var(--ivory);font-weight:700"><span class="dot" style="width:9px;height:9px;margin-right:12px;vertical-align:2px;box-shadow:none"></span>${a}</div><div>${b}</div>`
        : `<div style="color:var(--ivory);font-weight:700">${a}</div><div>${b}</div>`;
      return d; };
    const cl = mk(P.left, "l"), cr = mk(P.right, "r");
    const rule = el("div", "abs", L.OV);
    rule.style.cssText = "left:72px;width:300px;top:566px;height:1px;background:var(--faint);transform-origin:0 50%;";
    const rule2 = el("div", "abs", L.OV);
    rule2.style.cssText = "left:658px;width:300px;top:566px;height:1px;background:var(--faint);transform-origin:100% 50%;";
    return { wrap, row, letters, shadow, cl, cr, rule, rule2 };
  },
  frame(k, L, s) {
    L.cut(true);
    L.hud("min");
    const n = s.letters.length, ex = k.out(0.2, iCubic);
    s.letters.forEach((c, i) => {
      const ci = Math.abs(i - (n - 1) / 2);                      // outer letters lead, inner follow
      const a = spring(k.lt - 0.02 - (1.5 - ci) * 0.05, 0.74, 15);
      const o = clamp((k.out(0.24, iCubic) * 1.3) - ci * 0.12);  // exit: sink back down behind him
      const y = (1 - a) * 380 + o * 330;
      const bl = Math.max(0, (1 - clamp(a * 1.25)) * 16) + o * 12;
      c.style.transform = `translateY(${y.toFixed(1)}px) scaleY(${(1 + (1 - a) * 0.12).toFixed(3)})`;
      c.style.opacity = (clamp(a * 2.2) * (1 - clamp(o * 1.4))).toFixed(3);
      c.style.filter = bl > 0.05 ? `blur(${bl.toFixed(2)}px)` : "none";
    });
    // slow drift during the hold: the masthead breathes wider, the camera eases in
    const hold = ioSine(clamp(k.lt / k.d));
    s.row.style.transform = `scale(${(1 + 0.025 * hold).toFixed(4)})`;
    s.row.style.letterSpacing = `${(-0.005 + 0.012 * hold).toFixed(4)}em`;
    L.cam({ s: 1 + 0.03 * hold * (1 - k.out(0.24, ioCubic)) });
    // contact shadow of the speaker on the type
    L.person(s.shadow);
    const sa = k.env(0.3, 0.2);
    s.shadow.style.filter = "brightness(0) blur(16px)";
    s.shadow.style.opacity = (0.55 * sa).toFixed(3);
    s.shadow.style.transform = "translate(16px, 12px)";
    // cover lines + rule
    const ca = k.env(0.3, 0.18, oExpo);
    const cdel = clamp((k.lt - 0.22) / 0.3);
    fx(s.cl, oCubic(cdel) * (1 - ex), (1 - oCubic(cdel)) * 6, `translateX(${((1 - oExpo(cdel)) * -30).toFixed(1)}px)`);
    fx(s.cr, oCubic(cdel) * (1 - ex), (1 - oCubic(cdel)) * 6, `translateX(${((1 - oExpo(cdel)) * 30).toFixed(1)}px)`);
    s.rule.style.transform = `scaleX(${oExpo(clamp((k.lt - 0.16) / 0.45)).toFixed(4)})`;
    s.rule.style.opacity = ((1 - ex) * ca).toFixed(3);
    s.rule2.style.transform = s.rule.style.transform; s.rule2.style.opacity = s.rule.style.opacity;
  },
});
