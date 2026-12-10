// Kinetic Type: a four-word line hits on the beat around him, each word with its own size, face and motion,
// layered in depth (some words behind him, the last one in front), then the whole lock-up wipes out upward.
FX.def("kinetic-type", {
  name: "Kinetic Type", cat: "text",
  desc: "A short line lands word by word on the beat, in mixed serif, heavy sans and mono, composed tightly around the speaker with some words tucked behind them and a camera kick on every hit.",
  use: "Punchlines, manifestos and slogans: any short sentence you want to feel designed rather than captioned.",
  needs: ["cut", "head"],
  // exactly four words, one per slot: big serif italic (behind him), vertical heavy sans, small mono label, big serif + ember dot
  params: { words: ["Less", "NOISE.", "more", "presence"] },
  pre: 0.02, post: 0.1,
  sfx: [["pv-thump", 0.04, -14], ["pv-pop", 0.26, -17, 0.4], ["pv-tick2", 0.44, -18, -0.4], ["pv-thump", 0.6, -12], ["pv-whip", 1.0, -18]],
  setup(L) {
    const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const W4 = this.params.words || [];
    const mk = (parent, x, y, html, css, pad = 40) => {
      const m = el("div", "abs", parent);
      m.style.cssText = `left:${x - pad}px;top:${y}px;overflow:hidden;padding:0 ${pad}px;white-space:nowrap;`;
      const i = el("div", "", m, html);
      i.style.cssText = css + ";transform-origin:50% 80%;will-change:transform;";
      return { m, i };
    };
    const w0 = mk(L.IB, 62, 420, `<i>${esc(W4[0])}</i>`, "font:400 250px/1.08 var(--serif);color:var(--ivory);letter-spacing:-.03em;");
    const w1 = mk(L.IB, 866, 590, esc(W4[1]), "font:800 140px/1.02 var(--sans);color:var(--ivory);letter-spacing:-.02em;", 0);
    w1.m.style.writingMode = "vertical-rl"; w1.m.style.padding = "0";
    const w2 = mk(L.IF, 96, 1170, "", "font:500 40px/1.3 var(--mono);color:var(--bone);letter-spacing:.42em;text-transform:uppercase;");
    w2.i.innerHTML = `<span style='color:var(--faint)'>—</span>&nbsp;${esc(String(W4[2] ?? "").toUpperCase())}`;
    const w3 = mk(L.IF, 70, 1240, "<span>presence</span><span style='color:var(--ember)'>.</span>", "font:400 236px/1.12 var(--serif);color:var(--ivory);letter-spacing:-.035em;");
    const w3c = splitChars(w3.i.firstChild, String(W4[3] ?? ""));
    const rule = el("div", "abs", L.IF);
    rule.style.cssText = "left:96px;top:1225px;width:300px;height:2px;background:var(--hair);transform-origin:0 50%;";
    return { w: [w0, w1, w2, w3], w3c, rule };
  },
  frame(k, L, s) {
    if (!s.fit) {  // longer words: shrink each slot's font to fit its space (the defaults are all smaller: unchanged)
      s.fit = 1;
      [[0, 250, 900], [1, 140, 560], [2, 40, 880], [3, 236, 920]].forEach(([i, fs, max]) => {   // word 1 runs vertically
        const e = s.w[i].i, v = i === 1 ? s.w[i].m.offsetHeight : e.offsetWidth;
        if (v > max) e.style.fontSize = (fs * max / v).toFixed(2) + "px";
      });
    }
    L.cut(true);
    const lt = k.lt, beats = [0.04, 0.26, 0.44, 0.6];
    // exit: every mask wipes its word upward, staggered
    const exs = [0, 1, 2, 3].map(i => iCubic(clamp((lt - (k.d - 0.24) - i * 0.03) / 0.17)));
    const [w0, w1, w2, w3] = s.w;
    // 0: serif italic drops in from its mask
    let a = clamp((lt - beats[0]) / 0.3);
    fx(w0.i, lt < beats[0] ? 0 : 1, 0, `translateY(${((1 - oExpo(a)) * 105 - exs[0] * 110).toFixed(2)}%) rotate(${((1 - oExpo(a)) * -4).toFixed(2)}deg)`);
    // 1: heavy sans slams in (scale + blur)
    a = clamp((lt - beats[1]) / 0.22);
    const sl = oExpo(a);
    fx(w1.i, lt < beats[1] ? 0 : clamp(a * 4), (1 - sl) * 14, `translateY(${(-exs[1] * 110).toFixed(2)}%) scale(${(1.7 - 0.7 * sl).toFixed(4)})`);
    w1.m.style.overflow = a < 1 ? "visible" : "hidden";
    // 2: mono label tracks in
    a = clamp((lt - beats[2]) / 0.3);
    fx(w2.i, lt < beats[2] ? 0 : oCubic(clamp(a * 2)), 0, `translateY(${(-exs[2] * 110).toFixed(2)}%)`);
    w2.i.style.letterSpacing = (0.9 - 0.48 * oExpo(a)).toFixed(3) + "em";
    s.rule.style.transform = `scaleX(${(oExpo(a) * (1 - exs[2])).toFixed(4)})`;
    // 3: big serif rises letter by letter
    s.w3c.forEach((c, i) => {
      const p = oExpo(clamp((lt - beats[3] - i * 0.018) / 0.32));
      c.style.transform = `translateY(${((1 - p) * 110).toFixed(2)}%)`;
    });
    const dotp = spring(lt - beats[3] - 0.18, 0.5, 20);
    w3.i.lastChild.style.display = "inline-block";
    w3.i.lastChild.style.transform = `scale(${clamp(dotp, 0, 2).toFixed(3)})`;
    w3.i.style.transform = `translateY(${(-exs[3] * 110).toFixed(2)}%)`;
    w3.i.style.opacity = lt < beats[3] ? "0" : "1";
    // camera kick on each hit, then a slow push; back to rest by t1
    let ks = 0;
    beats.forEach((b, i) => { const q = lt - b; if (q > 0) ks += (i === 3 ? 0.022 : 0.012) * Math.exp(-q * 9) * Math.sin(Math.min(q * 30, Math.PI / 2)); });
    const push = 0.03 * ioSine(clamp(lt / 0.9)) * (1 - ioCubic(clamp((lt - (k.d - 0.3)) / 0.3)));
    L.cam({ s: 1 + ks + push });
  },
});
