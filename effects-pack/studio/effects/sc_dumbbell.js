// Dumbbell Chart: a glass card with five before/after rows; each pair of dots starts together and the gap stretches
// open one row at a time (the after-dot springs right, the bar draws between), the biggest gain in copper.
FX.def("sc_dumbbell", {
  name: "Dumbbell Chart", cat: "data",
  desc: "A light glass card of before/after dumbbells: each row's pair of dots starts together and the gap stretches open one row at a time, a graphite bar drawing between steel and ink dots, the biggest jump landing in copper with its delta.",
  use: "Before/after comparisons: results of a change, growth per metric, then vs now, A vs B.",
  needs: [],
  params: { rows: [["Watch time", 34, 61], ["Saves", 22, 48], ["Shares", 18, 39], ["Follows", 12, 74], ["Comments", 28, 44]], hi: 3 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop", 0.0, -18, -0.4], ["pv-swipe", 0.22, -22, -0.4], ["pv-tick", 0.3, -22, -0.4], ["pv-tick", 0.4, -22, -0.4], ["pv-tick", 0.5, -22, -0.4], ["pv-pop2", 0.6, -17, -0.4], ["pv-tick", 0.7, -22, -0.4], ["pv-whip", 1.0, -20, -0.4]],
  setup(L) {
    const P = this.params, X0 = 34, TW = 326, Y0 = 170, RH = 70;
    const w = el("div", "abs glass", L.OV);
    w.style.cssText += "left:56px;top:410px;width:404px;height:590px;border-radius:30px;";
    w.innerHTML = `<div style="position:absolute;left:36px;right:36px;top:34px;display:flex;justify-content:space-between">
        <div class="label" style="color:rgba(18,24,32,.66);font-size:20px">Growth</div>
        <div style="display:flex;gap:16px;align-items:center;font:500 20px var(--mono);letter-spacing:.1em;color:rgba(18,24,32,.66)">
          <span style="width:14px;height:14px;border-radius:50%;background:#F5F7F6;border:3px solid #6F8492;display:inline-block"></span>30D
          <span style="width:14px;height:14px;border-radius:50%;background:var(--ink);display:inline-block"></span>NOW</div></div>
      <div class="serif" style="position:absolute;left:36px;top:70px;font-size:58px;line-height:64px;color:var(--ink)">The <i>lift</i></div>
      ${[0, 25, 50, 75, 100].map(v => `<div style="position:absolute;left:${X0 + TW * v / 100}px;top:${Y0 - 6}px;width:1px;height:${RH * 5 + 4}px;background:rgba(18,24,32,${v === 0 ? .2 : .08})"></div>
        <div style="position:absolute;left:${X0 + TW * v / 100 - 30}px;width:60px;text-align:center;top:${Y0 + RH * 5 + 8}px;font:500 20px var(--mono);color:rgba(18,24,32,.56)">${v}</div>`).join("")}
      ${P.rows.map((r, i) => `<div class="row" style="position:absolute;left:0;top:${Y0 + i * RH}px;width:404px;height:${RH}px">
        <div style="position:absolute;left:${X0}px;top:6px;font:600 21px var(--sans);color:var(--ink);letter-spacing:-.005em">${r[0]}</div>
        <div class="bar" style="position:absolute;left:0;top:45px;height:6px;border-radius:3px;background:${i === P.hi ? "linear-gradient(90deg,#6F8492,#B8703F)" : "linear-gradient(90deg,#6F8492,#27323C)"};transform-origin:0 50%"></div>
        <div class="d0" style="position:absolute;left:0;top:37px;width:22px;height:22px;margin-left:-11px;border-radius:50%;background:#F5F7F6;border:4px solid #6F8492"></div>
        <div class="d1" style="position:absolute;left:0;top:35px;width:26px;height:26px;margin-left:-13px;border-radius:50%;background:${i === P.hi ? "var(--copper)" : "var(--ink)"};box-shadow:0 4px 10px rgba(38,56,70,.3)"></div>
        <div class="dv" style="position:absolute;right:${404 - X0 - TW}px;top:6px;font:500 20px var(--mono);letter-spacing:.04em;color:${i === P.hi ? "var(--walnut)" : "rgba(18,24,32,.7)"};${i === P.hi ? "font-weight:700" : ""}"></div></div>`).join("")}`;
    const rows = [...w.querySelectorAll(".row")].map(r => ({ r, bar: r.querySelector(".bar"), d0: r.querySelector(".d0"), d1: r.querySelector(".d1"), dv: r.querySelector(".dv") }));
    return { w, rows, X0, TW };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, P = this.params;
    const pin = spring(lt, 0.72, 15), pout = iCubic(clamp((lt - (d - 0.18)) / 0.18));
    fx(s.w, clamp(lt / 0.1) * (1 - pout), pout * 8, `translateY(${((1 - pin) * 60 + pout * 40).toFixed(1)}px) scale(${(0.96 + 0.04 * pin).toFixed(4)})`);
    s.rows.forEach((R, i) => {
      const [, a, b] = P.rows[i];
      const xa = s.X0 + s.TW * a / 100, xb = s.X0 + s.TW * b / 100;
      const ap = oBack(clamp((lt - 0.1 - i * 0.03) / 0.18), 2);   // dots pop in together
      const g = spring(lt - 0.26 - i * 0.1, 0.62, 16);            // gap stretches open
      const x1 = lerp(xa, xb, g);
      R.d0.style.left = xa.toFixed(1) + "px"; R.d1.style.left = x1.toFixed(1) + "px";
      R.d0.style.transform = `scale(${Math.max(0, ap).toFixed(3)})`; R.d1.style.transform = `scale(${Math.max(0, ap).toFixed(3)})`;
      R.bar.style.left = xa.toFixed(1) + "px"; R.bar.style.width = Math.max(0, x1 - xa).toFixed(1) + "px";
      const v = clamp((lt - 0.3 - i * 0.1) / 0.2);
      txt(R.dv, `+${Math.round((b - a) * oCubic(v))}`);
      R.dv.style.opacity = v.toFixed(3);
      R.r.style.opacity = clamp((lt - 0.06 - i * 0.03) / 0.12).toFixed(3);
    });
  },
});
