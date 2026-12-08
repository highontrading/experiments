// Telegram: vintage telegram tape strips print out and paste onto a cream form one line at a time, ending in STOP.
FX.def("ls_telegram", {
  name: "Telegram", cat: "text",
  desc: "A cream telegram form lands over his knee and strips of ticker tape print out letter by letter, sliding in and pasting onto the form one line at a time until the last strip stamps STOP in lamp-amber ink.",
  use: "Announcements, urgent news, short messages or a punchy two-line statement, especially anything that ends with a full stop for emphasis.",
  needs: [],
  params: { lines: ["MEET ME IN THE LOUNGE", "BRING YOUR BEST IDEA"], to: "THE VIEWER", no: "Nº 0412" },
  pre: 0.02, post: 0.1,
  sfx: [["paper", 0.0, -17], ["pv-thump", 0.08, -22], ["pv-typing", 0.16, -18], ["paper", 0.36, -22, 0.2], ["pv-typing", 0.4, -18], ["paper", 0.6, -22, -0.2], ["pv-thump", 0.7, -15], ["pv-swipe", 1.0, -20]],
  setup(L) {
    const P = this.params;
    const w = el("div", "abs", L.OV);
    w.style.cssText = "left:110px;top:1104px;width:850px;height:390px;transform-origin:50% 50%;";
    w.innerHTML = `
      <div style="position:absolute;inset:0;border-radius:4px;background:linear-gradient(170deg,#F7EFDD,#EADBBE);box-shadow:0 34px 70px rgba(20,10,3,.55),0 8px 18px rgba(20,10,3,.35);overflow:hidden">
        <div style="position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(120,90,60,.03) 0 1px,transparent 1px 4px)"></div>
        <div style="position:absolute;left:18px;top:18px;right:18px;bottom:18px;border:1.5px solid rgba(91,58,38,.45)"></div>
        <div style="position:absolute;left:22px;top:22px;right:22px;bottom:22px;border:.8px solid rgba(91,58,38,.3)"></div>
      </div>
      <div style="position:absolute;left:48px;top:40px;font:400 54px/1 var(--serif);letter-spacing:.14em;color:#5B3A26">TELEGRAM</div>
      <div style="position:absolute;right:48px;top:44px;text-align:right;font:500 16px/1.5 var(--mono);letter-spacing:.18em;color:rgba(91,58,38,.8)">LOUNGE TELEGRAPH CO.<br>${P.no} · 21:04</div>
      <div style="position:absolute;left:48px;right:48px;top:110px;height:1.5px;background:rgba(91,58,38,.45)"></div>
      <div style="position:absolute;left:48px;top:124px;font:500 16px var(--mono);letter-spacing:.2em;color:rgba(91,58,38,.75)">TO: <b style="color:#2B2219">${P.to}</b></div>
      ${[0, 1, 2].map(i => `<div style="position:absolute;left:48px;right:48px;top:${206 + i * 62}px;height:1px;background:rgba(91,58,38,.22)"></div>`).join("")}
      <div class="strips"></div>`;
    const host = w.querySelector(".strips");
    const all = [...P.lines, "STOP"];
    const strips = all.map((t, i) => {
      const stop = i === all.length - 1;
      const s = el("div", "abs", host);
      s.style.cssText = `left:${stop ? 560 : 44}px;top:${152 + i * 62}px;height:46px;padding:0 18px;display:flex;align-items:center;white-space:pre;
        background:linear-gradient(180deg,#F9EBC4,#EFDDAE);border-radius:1px;box-shadow:0 2px 3px rgba(60,30,10,.25);
        font:700 28px/1 SpaceMono;letter-spacing:.06em;color:${stop ? "#E07F26" : "#2B2219"};transform-origin:0 50%;`;
      s.innerHTML = `<span class="tx">${t}</span>`;
      if (stop) { s.style.border = "2px solid rgba(224,127,38,.7)"; s.style.letterSpacing = ".3em"; }
      return { s, n: t.length, stop };
    });
    return { w, strips };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const ex = clamp((lt - (d - 0.2)) / 0.2), exE = iCubic(ex);
    const fin = spring(lt, 0.7, 14);
    fx(s.w, clamp(fin * 1.6) * (1 - exE), exE * 6, `translateY(${((1 - fin) * 140 - exE * 40).toFixed(1)}px) rotate(${(-1.2 + (1 - fin) * 4 + exE * 3).toFixed(2)}deg)`);
    s.strips.forEach((st, i) => {
      const t0 = st.stop ? 0.68 : 0.14 + i * 0.24, u = lt - t0;
      if (u < 0) { st.s.style.opacity = "0"; return; }
      // print: the tape feeds in from the right while its letters reveal; then it presses down onto the form
      const feed = st.stop ? 1 : oCubic(clamp(u / 0.18));
      const slide = st.stop ? 0 : (1 - oQuint(clamp(u / 0.2))) * 220;
      const press = st.stop ? spring(u, 0.45, 22) : clamp((u - 0.18) / 0.08);
      const sc = st.stop ? 1.6 - 0.6 * press : 1.03 - 0.03 * press;
      st.s.style.opacity = (st.stop ? clamp(u / 0.04) : clamp(u / 0.05)).toFixed(3);
      st.s.style.clipPath = `inset(0 ${((1 - feed) * 100).toFixed(1)}% 0 0)`;
      st.s.style.transform = `translateX(${slide.toFixed(1)}px) rotate(${(st.stop ? -4 : (i % 2 ? 0.5 : -0.4)).toFixed(2)}deg) scale(${sc.toFixed(3)})`;
      st.s.style.boxShadow = `0 ${(2 + (1 - press) * 10).toFixed(1)}px ${(3 + (1 - press) * 14).toFixed(1)}px rgba(60,30,10,${(0.25 + (1 - press) * 0.1).toFixed(2)})`;
    });
  },
});
