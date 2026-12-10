// Strike and Replace: an ivory serif word is struck through with a hand-inked line, dims, and the right word
// writes itself in above it in champagne italic, like an editor's correction on a proof.
FX.def("rd_strike-replace", {
  name: "Strike and Replace", cat: "text",
  desc: "A big ivory serif word is struck through with a hand-drawn ink line and fades back, while the right word writes itself in above it in champagne italic, like an editor's correction on a proof.",
  use: "Myth-busting and reframing lines ('not X, but Y'), before/after statements and any word you want to correct on screen.",
  needs: [],
  params: { old: "Trend", word: "Timeless", label: "Revision Nº 01" },
  pre: 0.0, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -19], ["pv-swipe", 0.24, -15, 0.2], ["pv-shimmer", 0.46, -20, -0.1], ["pv-tick2", 0.84, -24], ["pv-reverse", 1.04, -24]],
  setup(L) {
    const P = this.params;
    const root = el("div", "abs", L.IF);
    root.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    // soft warm shade behind the type block so it reads over the trousers and the wall alike
    const shade = el("div", "abs", root);
    shade.style.cssText = "left:40px;width:1000px;top:1000px;height:640px;background:radial-gradient(50% 50% at 50% 52%, rgba(20,0,4,.42), rgba(20,0,4,0) 100%);";
    const lab = el("div", "abs", root);
    lab.style.cssText = "left:0;width:1080px;top:1548px;text-align:center;font:500 22px/1 var(--mono);letter-spacing:.32em;text-transform:uppercase;color:var(--ivory);white-space:nowrap;";
    lab.innerHTML = `<span style="display:inline-block;width:44px;height:1px;background:var(--faint);vertical-align:7px;margin-right:22px"></span>${P.label}<span style="display:inline-block;width:44px;height:1px;background:var(--faint);vertical-align:7px;margin-left:22px"></span>`;
    // the new word (champagne italic), written in with a soft wipe
    const nw = el("div", "abs", root);
    nw.style.cssText = "left:0;width:1080px;top:1104px;text-align:center;white-space:nowrap;font:italic 400 200px/1 var(--serif);letter-spacing:-.01em;color:var(--champagne);text-shadow:0 18px 50px rgba(20,0,4,.45);";
    const nch = splitChars(nw, P.word);
    // the old word (ivory roman) + its ink strike
    const ow = el("div", "abs", root);
    ow.style.cssText = "left:0;width:1080px;top:1320px;text-align:center;white-space:nowrap;";
    const owt = el("span", "", ow);
    owt.style.cssText = "display:inline-block;position:relative;font:400 200px/1 var(--serif);letter-spacing:-.005em;color:var(--ivory);text-shadow:0 18px 50px rgba(20,0,4,.45);";
    const och = splitChars(owt, P.old);
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 1000 100"); svg.setAttribute("preserveAspectRatio", "none");
    svg.style.cssText = "position:absolute;left:-46px;right:-46px;top:72px;height:64px;width:calc(100% + 92px);overflow:visible;";
    owt.appendChild(svg);
    // hand-inked strike: a main stroke with a slight belly plus a thinner return flick for texture
    const mk = (d, w, op) => { const p = document.createElementNS(NS, "path"); p.setAttribute("d", d);
      p.setAttribute("fill", "none"); p.setAttribute("stroke", "#0B0708"); p.setAttribute("stroke-width", w);
      p.setAttribute("stroke-linecap", "round"); p.setAttribute("vector-effect", "non-scaling-stroke");
      p.setAttribute("opacity", op); p.setAttribute("pathLength", "1"); svg.appendChild(p); return p; };
    const s1 = mk("M 0 62 C 180 50, 360 44, 520 47 S 860 52, 1000 40", 22, 1);
    const s2 = mk("M 30 72 C 260 60, 520 56, 760 60 S 930 58, 990 52", 7, 0.9);
    return { root, shade, lab, nw, nch, ow, owt, och, s1, s2 };
  },
  frame(k, L, s) {
    const lt = k.lt, ex = k.out(0.18, iCubic);
    const exY = -ex * 46, exB = ex * 10;
    // shade + label
    const sa = k.env(0.3, 0.2);
    fx(s.shade, sa * 0.95, 0);
    const la = k.inn(0.32, oExpo);
    fx(s.lab, Math.min(la, 1 - ex), exB, `translateY(${((1 - la) * 18 + exY).toFixed(1)}px)`);
    const rec = oCubic(clamp((lt - 0.42) / 0.3));
    // old word: letters rise in with a stagger
    s.och.forEach((c, i) => {
      const a = spring(lt - i * 0.028, 0.78, 17);
      c.style.transform = `translateY(${((1 - a) * 70).toFixed(1)}px)`;
      c.style.opacity = (clamp(a * 1.6) * (1 - 0.45 * rec)).toFixed(3);
      const b = (1 - clamp(a * 1.3)) * 10;
      c.style.filter = b > 0.05 ? `blur(${b.toFixed(2)}px)` : "none";
    });
    // strike: draws left to right, then the word recedes
    const st = ioCubic(clamp((lt - 0.22) / 0.24));
    const st2 = ioCubic(clamp((lt - 0.3) / 0.22));
    s.s1.setAttribute("stroke-dasharray", `${st.toFixed(4)} 2`);
    s.s2.setAttribute("stroke-dasharray", `${st2.toFixed(4)} 2`);
    s.s1.style.visibility = st > 0.001 ? "visible" : "hidden";
    s.s2.style.visibility = st2 > 0.001 ? "visible" : "hidden";
    fx(s.ow, 1 - ex, exB, `translateY(${(rec * 14 + exY * 0.6).toFixed(1)}px) scale(${(1 - 0.06 * rec).toFixed(4)})`);
    // new word writes in, letter by letter, behind a moving soft edge
    const n = s.nch.length;
    const wp = clamp((lt - 0.42) / 0.42);
    s.nch.forEach((c, i) => {
      const li = clamp((wp * (n + 2.2) - i) / 2.2);       // 0..1 per letter
      const e = oCubic(li);
      c.style.opacity = e.toFixed(3);
      c.style.transform = `translate(${((1 - e) * -14).toFixed(1)}px, ${((1 - e) * 22).toFixed(1)}px) skewX(${((1 - e) * -8).toFixed(2)}deg)`;
      const b = (1 - e) * 9;
      c.style.filter = b > 0.05 ? `blur(${b.toFixed(2)}px)` : "none";
    });
    const drift = ioSine(clamp((lt - 0.6) / 0.6));
    fx(s.nw, 1 - ex, exB, `translateY(${(exY - drift * 6).toFixed(1)}px) scale(${(1 + 0.015 * drift).toFixed(4)})`);
  },
});
