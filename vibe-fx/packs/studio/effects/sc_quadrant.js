// Quadrant: a 2x2 positioning matrix draws out from its centre behind him, axes and quadrant titles set in, the top-right
// quadrant lights up and a copper dot lands on him.
FX.def("sc_quadrant", {
  name: "Quadrant", cat: "data",
  desc: "A 2x2 positioning matrix draws out from its centre across the backdrop behind him, axis labels and italic quadrant titles set in, the top-right quadrant lights up and a copper dot lands on him with a 'You' tag.",
  use: "Positioning, strategy, 'where do you stand' and comparison talks: place the speaker (or the product) in the winning quadrant.",
  needs: ["cut", "head"],
  params: { up: "CALM", down: "LOUD", left: "CLASSIC", right: "MODERN", titles: ["Quiet classics", "Modern calm", "Loud classics", "Loud & new"], tag: "YOU" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -21, 0], ["pv-tick", 0.12, -24, -0.4], ["pv-tick2", 0.2, -24, 0.4], ["pv-shimmer", 0.34, -22, 0.2], ["pv-pop2", 0.48, -15, 0.2], ["pv-reverse", 0.98, -21, 0]],
  setup(L) {
    const P = this.params;
    const CX = 440, CY = 910, X0 = 84, X1 = 996, Y0 = 392, Y1 = 1560;
    const wrap = el("div", "abs", L.IB); wrap.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    const ln = "position:absolute;background:#121820;";
    wrap.innerHTML = `
      <div class="hl" style="position:absolute;left:${CX}px;top:${Y0}px;width:${X1 - CX}px;height:${CY - Y0}px;background:linear-gradient(225deg,rgba(250,251,251,.5),rgba(250,251,251,.12));border-radius:0 26px 0 0"></div>
      <div class="ax ah" style="${ln}left:${X0}px;top:${CY - 1}px;width:${X1 - X0}px;height:2.5px"></div>
      <div class="ax av" style="${ln}left:${CX - 1}px;top:${Y0}px;width:2.5px;height:${Y1 - Y0}px"></div>
      <svg class="ar" width="1080" height="1920" style="position:absolute;left:0;top:0">
        <path d="M${X1 - 16} ${CY - 10} L${X1 + 1} ${CY + .25} L${X1 - 16} ${CY + 10.5}" fill="none" stroke="#121820" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M${CX - 10} ${Y0 + 16} L${CX + .25} ${Y0 - 1} L${CX + 10.5} ${Y0 + 16}" fill="none" stroke="#121820" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="${CX + .25}" cy="${CY + .25}" r="7" fill="#F5F7F6" stroke="#121820" stroke-width="2.5"/></svg>
      <div class="lb" style="position:absolute;left:${CX + 18}px;top:${Y0 + 2}px;font:600 22px var(--mono);letter-spacing:.2em;color:var(--ink)">${P.up}</div>
      <div class="lb" style="position:absolute;left:${CX + 18}px;top:${Y1 - 30}px;font:600 22px var(--mono);letter-spacing:.2em;color:var(--ink)">${P.down}</div>
      <div class="lb" style="position:absolute;left:${X0 + 30}px;top:${CY + 14}px;font:600 22px var(--mono);letter-spacing:.2em;color:var(--ink)">${P.left}</div>
      <div class="lb" style="position:absolute;right:${1080 - X1}px;top:${CY + 16}px;font:600 22px var(--mono);letter-spacing:.2em;color:var(--ink)">${P.right}</div>
      <div class="tt" style="position:absolute;left:${X0 + 30}px;top:${Y0 + 60}px;font:italic 400 54px/1 var(--serif);color:rgba(18,24,32,.62)">${P.titles[0]}</div>
      <div class="tt" style="position:absolute;right:${1080 - X1 + 26}px;top:${Y0 + 60}px;font:italic 400 54px/1 var(--serif);color:var(--ink);text-align:right">${P.titles[1]}</div>
      <div class="tt" style="position:absolute;left:${X0 + 30}px;top:${CY + 112}px;font:italic 400 46px/1 var(--serif);color:rgba(18,24,32,.62)">${P.titles[2]}</div>
      <div class="tt" style="position:absolute;right:${1080 - X1 + 26}px;top:${Y1 - 46}px;font:italic 400 46px/1 var(--serif);color:rgba(18,24,32,.62);text-align:right">${P.titles[3]}</div>`;
    const dot = el("div", "abs", L.IF);
    dot.style.cssText = "left:0;top:0;width:0;height:0";
    dot.innerHTML = `<div class="rg" style="position:absolute;left:-40px;top:-40px;width:80px;height:80px;border-radius:50%;border:2.5px solid #B8703F"></div>
      <div class="dt" style="position:absolute;left:-17px;top:-17px;width:34px;height:34px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#D99266,#B8703F 60%,#8E5228);box-shadow:0 0 0 5px rgba(250,251,251,.85),0 10px 22px rgba(38,56,70,.35)"></div>
      <svg style="position:absolute;left:-150px;top:-140px;overflow:visible" width="10" height="10"><path class="ld" d="M150 140 L 70 22" fill="none" stroke="#121820" stroke-width="2" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1"/></svg>
      <div class="tg" style="position:absolute;left:-174px;top:-172px;transform-origin:100% 50%;padding:10px 18px;border-radius:999px;background:var(--coal);border:1px solid rgba(245,247,246,.18);color:var(--ivory);font:600 20px var(--mono);letter-spacing:.2em;white-space:nowrap;box-shadow:0 10px 24px rgba(38,56,70,.3)">${P.tag}</div>`;
    const q = (c) => [...wrap.querySelectorAll(c)];
    return { CX, CY, X0, X1, Y0, Y1, wrap, hl: q(".hl")[0], ah: q(".ah")[0], av: q(".av")[0], ar: q(".ar")[0], lb: q(".lb"), tt: q(".tt"), dot, rg: dot.querySelector(".rg"), dt: dot.querySelector(".dt"), tg: dot.querySelector(".tg"), ld: dot.querySelector(".ld") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.cut(true);
    const grow = oExpo(clamp(lt / 0.34)), back = ioCubic(clamp((lt - (d - 0.2)) / 0.2));
    const g = grow * (1 - back);
    // axes grow out of the centre point (scale around the crossing)
    s.ah.style.transformOrigin = `${s.CX - s.X0}px 50%`; s.ah.style.transform = `scaleX(${g.toFixed(4)})`;
    s.av.style.transformOrigin = `50% ${s.CY - s.Y0}px`; s.av.style.transform = `scaleY(${g.toFixed(4)})`;
    s.ar.style.opacity = clamp((lt - 0.22) / 0.08) * (1 - back) + "";
    s.lb.forEach((l, i) => { const a = oCubic(clamp((lt - 0.16 - i * 0.03) / 0.2)) * (1 - back); fx(l, a, 0, `translateY(${((1 - a) * 10).toFixed(1)}px)`); });
    s.tt.forEach((l, i) => { const a = oQuint(clamp((lt - 0.22 - i * 0.04) / 0.26)) * (1 - back); fx(l, a, (1 - a) * 6, `translateY(${((1 - a) * 18).toFixed(1)}px)`); });
    // the winning quadrant lights up
    const h = ioCubic(clamp((lt - 0.32) / 0.26)) * (1 - back);
    s.hl.style.opacity = h.toFixed(3);
    s.hl.style.clipPath = `inset(${((1 - h) * 100).toFixed(2)}% 0 0 ${0}%)`;
    // copper dot lands on him
    const [hx, ht, hw, hc] = k.head;
    const px = hx - 6, py = hc + 120;
    const dp = spring(lt - 0.46, 0.5, 18), da = clamp((lt - 0.46) / 0.05) * (1 - clamp((lt - (d - 0.16)) / 0.12));
    s.dot.style.transform = `translate(${px.toFixed(1)}px,${(py - (1 - dp) * 60).toFixed(1)}px)`;
    s.dot.style.opacity = da.toFixed(3);
    s.dt.style.transform = `scale(${(0.4 + 0.6 * dp).toFixed(3)})`;
    const rr = clamp((lt - 0.5) / 0.45);
    s.rg.style.opacity = (rr > 0 && rr < 1 ? 0.9 * (1 - rr) : 0).toFixed(3); s.rg.style.transform = `scale(${(0.5 + 1.4 * oCubic(rr)).toFixed(3)})`;
    const ta = oCubic(clamp((lt - 0.56) / 0.18));
    fx(s.tg, ta, 0, `translateX(${((1 - ta) * 12).toFixed(1)}px)`);
    s.ld.setAttribute("stroke-dashoffset", (1 - oCubic(clamp((lt - 0.5) / 0.14))).toFixed(3));
  },
});
