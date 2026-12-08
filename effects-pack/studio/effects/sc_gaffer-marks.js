// Gaffer Marks: matte cloth-tape T-marks slap down on the studio floor at the chair legs (behind the legs, in floor
// perspective); a paper tape strip lands last and a marker hand-writes the mark label on it.
FX.def("sc_gaffer-marks", {
  name: "Gaffer Marks", cat: "decor",
  desc: "Matte gaffer-tape T-marks slap down on the studio floor around the chair legs, in true floor perspective and tucked behind the legs, then a strip of paper tape lands in front and a marker hand-writes the mark on it.",
  use: "Behind-the-scenes, 'hit your mark', set-up or production-process moments, or to make a sit-down feel like a real shoot.",
  needs: ["cut"],
  params: { label: "MARK 1" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-thump", 0.04, -16, 0], ["pv-thump", 0.12, -18, 0.2], ["pv-thump", 0.2, -18, 0.3], ["paper", 0.34, -16, 0.4], ["pv-typing", 0.46, -22, 0.4], ["pv-swipe", 1.0, -20, 0.2]],
  setup(L) {
    const P = this.params;
    const jag = (n, a) => { const L0 = [], R0 = []; for (let i = 0; i <= n; i++) { const y = i / n * 100;
        L0.push(`${(i % 2 ? a : 0).toFixed(1)}% ${y.toFixed(1)}%`); R0.unshift(`${(100 - (i % 2 ? 0 : a)).toFixed(1)}% ${y.toFixed(1)}%`); }
      return `polygon(${L0.concat(R0).join(",")})`; };
    const tape = (w, h, col, hi) => { const t = el("div", "abs", null);
      t.style.cssText = `left:${-w / 2}px;top:${-h / 2}px;width:${w}px;height:${h}px;clip-path:${jag(6, 3.2)};
        background:repeating-linear-gradient(90deg,rgba(255,255,255,${hi}) 0 1px,transparent 1px 4px),repeating-linear-gradient(0deg,rgba(0,0,0,.06) 0 1px,transparent 1px 3px),linear-gradient(180deg,${col[0]},${col[1]});`;
      return t; };
    // floor points of the chair feet (world px): back-left, front-right, back-right
    const marks = [
      { x: 566, y: 1470, a: -4, col: ["#2E3943", "#222B33"], hi: .05 },
      { x: 640, y: 1576, a: 3, col: ["#C9824F", "#A9622F"], hi: .12 },
      { x: 828, y: 1506, a: -2, col: ["#2E3943", "#222B33"], hi: .05 },
    ];
    const els = marks.map((m) => {
      const w = el("div", "abs", L.IB); w.style.cssText = `left:${m.x}px;top:${m.y}px;width:0;height:0;`;
      const sh = el("div", "abs", w); sh.style.cssText = "left:-120px;top:-30px;width:240px;height:60px;border-radius:50%;background:radial-gradient(closest-side,rgba(38,56,70,.28),rgba(38,56,70,0));";
      const fl = el("div", "abs", w);   // flattened floor group
      const bar = tape(210, 46, m.col, m.hi); bar.style.top = "-10px"; fl.appendChild(bar);
      const stem = tape(46, 120, m.col, m.hi); stem.style.left = "-23px"; stem.style.top = "-122px"; stem.style.clipPath = jag(5, 0); fl.appendChild(stem);
      return { m, w, sh, fl };
    });
    // paper tape label strip (in front of the legs: L.IF)
    const lab = el("div", "abs", L.IF);
    lab.style.cssText = `left:752px;top:1530px;width:196px;height:62px;transform-origin:0 50%;`;
    lab.innerHTML = `<div class="st" style="position:absolute;inset:0;clip-path:${jag(8, 2.4)};background:repeating-linear-gradient(90deg,rgba(255,255,255,.4) 0 1px,transparent 1px 5px),linear-gradient(180deg,#F7F6F0,#E6E4DC);box-shadow:0 2px 0 rgba(38,56,70,.12)"></div>
      <div class="tx" style="position:absolute;left:24px;top:2px;font:400 52px/60px Hand;color:#121820;white-space:nowrap;letter-spacing:.02em;clip-path:inset(0 100% 0 0)">${P.label}</div>`;
    return { els, lab, tx: lab.querySelector(".tx") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.cut(true);
    const out = clamp((lt - (d - 0.18)) / 0.18);
    s.els.forEach((e, i) => {
      const t0 = 0.03 + i * 0.08, p = clamp((lt - t0) / 0.13);
      const land = oExpo(p), squash = p >= 1 ? Math.exp(-(lt - t0 - 0.13) * 18) * Math.sin((lt - t0 - 0.13) * 40) * 0.06 : 0;
      const lift = (1 - land) * 60, sc = 1.35 - 0.35 * land + squash;
      const o = iCubic(out);
      fx(e.w, clamp(p * 3) * (1 - o), 0, `translateY(${(-lift).toFixed(1)}px)`);
      e.fl.style.transform = `scale(${(sc * (1 - 0.2 * o)).toFixed(4)},${(sc * 0.36 * (1 - 0.2 * o)).toFixed(4)}) rotate(${(e.m.a + (1 - land) * 12).toFixed(2)}deg)`;
      e.sh.style.transform = `translateY(${lift.toFixed(1)}px) scale(${(1.4 - 0.4 * land).toFixed(3)})`;
      e.sh.style.opacity = (0.4 + 0.6 * land).toFixed(3);
    });
    // label strip
    const lp = clamp((lt - 0.3) / 0.14), ll = oExpo(lp);
    const lo = iCubic(clamp((lt - (d - 0.16)) / 0.16));
    fx(s.lab, clamp(lp * 3) * (1 - lo), 0, `translateY(${((1 - ll) * -50 + lo * 10).toFixed(1)}px) rotate(${(-3 + (1 - ll) * 8).toFixed(2)}deg) scale(${(1.25 - 0.25 * ll).toFixed(3)},${((1.25 - 0.25 * ll) * 0.8).toFixed(3)})`);
    const wp = clamp((lt - 0.46) / 0.36);
    s.tx.style.clipPath = `inset(0 ${((1 - ioSine(wp)) * 100).toFixed(2)}% 0 0)`;
  },
});
