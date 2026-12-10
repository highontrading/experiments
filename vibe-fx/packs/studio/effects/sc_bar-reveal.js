// Bar Reveal: slate bars sweep across the backdrop line by line, leaving a big serif title behind them; on the way
// out the bars sweep back over the words and wipe them away.
FX.def("sc_bar-reveal", {
  name: "Bar Reveal", cat: "text",
  desc: "Solid slate bars sweep across the backdrop line by line and, as they pull away, leave a big editorial serif title behind them; at the end the bars sweep back over the words and wipe them clean.",
  use: "Chapter titles, key statements or a punchy one-liner that should land with editorial weight.",
  needs: [],
  params: { lines: ["Less,", "but", "<i>better</i><span class='copper'>.</span>"], kicker: "CHAPTER 03 · THE EDIT" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -16, -0.4], ["pv-swipe", 0.08, -19, -0.3], ["pv-swipe", 0.16, -19, -0.2], ["pv-thump", 0.3, -17], ["pv-whip", 0.82, -17, -0.3]],
  setup(L) {
    const P = this.params;
    const wrap = el("div", "abs", L.OV);
    wrap.style.cssText = "left:76px;top:400px;";
    const kick = el("div", "", wrap);
    kick.style.cssText = "font:500 22px var(--mono);letter-spacing:.24em;color:var(--slate);margin:0 0 14px 4px;white-space:nowrap;clip-path:inset(0 100% 0 0)";
    kick.textContent = P.kicker;
    const rows = P.lines.map((h, i) => {
      const r = el("div", "", wrap); r.style.cssText = "position:relative;height:150px;";
      const t = el("div", "", r); t.style.cssText = "position:absolute;left:0;top:0;font:400 156px/150px var(--serif);color:var(--ink);letter-spacing:-.025em;white-space:nowrap;padding-right:10px";
      t.innerHTML = h;
      const b = el("div", "", r); b.style.cssText = "position:absolute;left:-10px;top:14px;height:136px;background:#3C4B57;box-shadow:0 10px 30px rgba(38,56,70,.25);";
      return { r, t, b };
    });
    return { wrap, kick, rows };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const EX = d - 0.44;
    s.rows.forEach((row, i) => {
      const w = (row.t.offsetWidth || 400) + 20;
      row.b.style.width = w + "px";
      const t0 = i * 0.08;
      const g1 = oExpo(clamp((lt - t0) / 0.16)), s1 = ioCubic(clamp((lt - t0 - 0.18) / 0.2));
      const e0 = EX + i * 0.04;
      const g2 = oExpo(clamp((lt - e0) / 0.14)), s2 = ioCubic(clamp((lt - e0 - 0.15) / 0.16));
      let x0 = 0, x1 = 0, show = false;
      if (lt < e0) { x1 = g1; x0 = s1; show = g1 >= 1; }
      else { x1 = g2; x0 = s2; show = g2 < 1; }
      // bar spans [x0, x1] of the width
      row.b.style.clipPath = `inset(0 ${((1 - x1) * 100).toFixed(2)}% 0 ${(x0 * 100).toFixed(2)}%)`;
      row.b.style.opacity = x1 > x0 ? 1 : 0;
      row.t.style.visibility = show ? "visible" : "hidden";
      // the text settles in slightly as it is revealed
      const tp = clamp((lt - t0 - 0.18) / 0.3);
      row.t.style.transform = `translateX(${((1 - oCubic(tp)) * -14).toFixed(1)}px)`;
    });
    const kp = oCubic(clamp((lt - 0.2) / 0.3)), ko = clamp((lt - EX) / 0.14);
    s.kick.style.clipPath = `inset(0 ${((1 - kp) * 100).toFixed(2)}% 0 ${(ko * 100).toFixed(2)}%)`;
  },
});
