// Clone Row: the speaker splits into a row of five, each a few frames apart in time, then folds back into one.
FX.def("clone-row", {
  name: "Clone Row", cat: "person",
  desc: "Four time-offset clones of the speaker slide out on a spring to stand in a row behind them, then fold back in.",
  use: "Lists, 'all of these', scale or team moments: any beat that says 'more than one'.",
  needs: ["cut"],
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -15], ["pv-pop2", 0.1, -19, -0.5], ["pv-pop3", 0.16, -19, 0.5], ["pv-pop", 0.24, -21, -0.8], ["pv-pop2", 0.3, -21, 0.8], ["pv-reverse", 0.82, -18]],
  setup(L) {
    const cl = [-2, -1, 1, 2].map(n => { const d = el("div", "person", L.IB); d.dataset.n = n; return d; });
    // order: outer first so inner clones overlap outer ones
    cl.sort((a, b) => Math.abs(b.dataset.n) - Math.abs(a.dataset.n)).forEach(d => L.IB.appendChild(d));
    const lab = el("div", "abs label", L.OV); lab.style.cssText += ";left:72px;top:1460px;";
    return { cl, lab };
  },
  frame(k, L, s) {
    L.cut(true);
    const [hx] = k.head;
    const out = k.out(0.24, iCubic);
    for (const d of s.cl) {
      const n = +d.dataset.n, a = Math.abs(n);
      const sp = spring(k.lt - 0.06 * (a - 1) - 0.04, 0.62, 15) * (1 - out);
      const dx = n * 232 * sp;
      const sc = 1 - 0.09 * a * sp;
      // scale around the clone's own feet (bottom centre) so they recede in depth
      d.style.transformOrigin = `${hx}px 1920px`;
      d.style.transform = `translateX(${dx.toFixed(1)}px) scale(${sc.toFixed(4)})`;
      d.style.opacity = clamp(sp * 1.6).toFixed(3);
      d.style.filter = `brightness(${(1 - 0.16 * a).toFixed(2)}) contrast(1.02) blur(${(a === 2 ? 0.6 : 0.2) + (1 - clamp(sp * 1.4)) * 6}px)`;
      L.person(d, Math.max(0, k.ft - 5 * a * (n < 0 ? 1 : 2)));
    }
    const lp = k.env(0.3, 0.2);
    s.lab.innerHTML = `<span class="ember">×5</span>&nbsp;&nbsp;CLONES · TIME-OFFSET ${5}F`;
    fx(s.lab, lp * 0.9, 0, `translateY(${((1 - lp) * 16).toFixed(1)}px)`);
  },
});
