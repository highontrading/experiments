// Pictogram: a glass data card with a 10 x 10 grid of tiny custom figures that fill one by one to show a ratio.
FX.def("pu_pictogram", {
  name: "Pictogram", cat: "data",
  desc: "A violet glass data card rises over his legs; a 10 by 10 grid of tiny drawn figures ripples in as outlines, then 70 of them fill pearl in a wave while a big serif counter runs to 70%.",
  use: "Any 'X in Y people' statistic, survey result or share-of-audience claim; change the ratio and the line.",
  needs: [],
  params: { value: 70, line: "decide on a look in the first <i>three seconds</i>", label: "Audience study · 2026" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -16], ["pv-shimmer", 0.12, -21], ["pv-typing", 0.32, -24], ["pv-tick2", 0.5, -24], ["pv-tick", 0.68, -24], ["pv-pop2", 0.9, -16]],
  setup(L) {
    const P = this.params;
    const card = el("div", "abs", L.OV);
    card.style.cssText = "left:72px;top:1120px;width:936px;height:450px;border-radius:44px;background:linear-gradient(160deg,rgba(40,31,86,.74),rgba(18,13,42,.84));border:1px solid rgba(245,241,250,.16);backdrop-filter:blur(26px) saturate(1.25);-webkit-backdrop-filter:blur(26px) saturate(1.25);box-shadow:0 40px 90px rgba(8,4,28,.55),0 10px 26px rgba(8,4,28,.35),inset 0 1px 0 rgba(255,255,255,.09);overflow:hidden;";
    const cols = 10, rows = 10, cw = 41, ch = 37, gx = 488, gy = 48;
    let figs = "";
    for (let i = 0; i < 100; i++) {
      const c = i % cols, r = Math.floor(i / cols);
      figs += `<g class="fg" transform="translate(${gx + c * cw + cw / 2},${gy + r * ch + ch / 2})"><use href="#pgFig"/></g>`;
    }
    card.innerHTML = `
      <div style="position:absolute;left:-140px;top:-200px;width:620px;height:520px;border-radius:50%;background:radial-gradient(closest-side,rgba(185,168,242,.2),rgba(185,168,242,0))"></div>
      <div style="position:absolute;left:44px;top:42px;font:500 20px var(--mono);letter-spacing:.24em;color:var(--muted);text-transform:uppercase">${P.label}</div>
      <div style="position:absolute;left:38px;top:84px;white-space:nowrap"><span class="num" style="font:400 176px/1 var(--serif);color:var(--ivory);letter-spacing:-.035em">0</span><span style="font:italic 400 96px/1 var(--serif);color:var(--saffron);margin-left:6px">%</span></div>
      <div style="position:absolute;left:44px;top:282px;width:400px;font:500 30px/1.32 var(--sans);color:var(--bone);letter-spacing:-.005em"><b style="color:var(--ivory);font-weight:700">${Math.round(P.value / 10)} in 10</b> ${P.line.replace("<i>", '<i style="font-family:var(--serif);font-size:36px;color:var(--ivory)">')}</div>
      <div style="position:absolute;left:462px;top:44px;width:1px;height:362px;background:rgba(245,241,250,.14)"></div>
      <svg width="936" height="450" viewBox="0 0 936 450" style="position:absolute;left:0;top:0">
        <defs><g id="pgFig"><circle cx="0" cy="-9" r="5.2"/><path d="M-9.5 13 V4 Q-9.5 -2.5 -3 -2.5 H3 Q9.5 -2.5 9.5 4 V13 Z"/></g></defs>
        ${figs}
      </svg>`;
    return { card, num: card.querySelector(".num"), figs: [...card.querySelectorAll(".fg")], cols, rows };
  },
  frame(k, L, s) {
    const P = this.params, lt = k.lt;
    const sp = spring(lt, 0.7, 13), ex = k.out(0.2, iCubic);
    fx(s.card, clamp(lt / 0.07) * (1 - ex), (1 - clamp(sp * 1.3)) * 6 + ex * 8,
      `translateY(${((1 - sp) * 220 + ex * 60).toFixed(1)}px) scale(${(0.96 + 0.04 * Math.min(1, sp)).toFixed(4)})`);
    s.card.style.transformOrigin = "468px 450px";
    // fill: reading order from the top-left, in a soft diagonal wave
    const fp = ioCubic(clamp((lt - 0.32) / 0.6));
    const nFill = P.value * fp;
    txt(s.num, String(Math.round(nFill)));
    s.figs.forEach((g, i) => {
      const c = i % s.cols, r = Math.floor(i / s.cols);
      const ap = spring(lt - 0.08 - (c + r) * 0.012, 0.6, 18);      // outline ripple in
      const filled = i < nFill;
      const fT = 0.32 + 0.6 * (i / P.value);                         // approx moment it fills
      const pop = filled ? spring(lt - fT, 0.45, 22) : 0;
      const scl = 1.2 * clamp(ap * 1.05, 0, 1.2) * (filled ? 0.85 + 0.15 * pop : 1);
      const x = 488 + c * 41 + 20.5, y = 48 + r * 37 + 18.5;
      g.setAttribute("transform", `translate(${x},${(y + (1 - Math.min(1, ap)) * 10).toFixed(1)}) scale(${scl.toFixed(3)})`);
      if (filled) { g.setAttribute("fill", i === Math.ceil(P.value) - 1 && fp > 0.99 ? "#FFFFFF" : "#F5F1FA"); g.setAttribute("stroke", "none"); g.setAttribute("opacity", "1"); }
      else { g.setAttribute("fill", "rgba(185,168,242,.14)"); g.setAttribute("stroke", "rgba(185,168,242,.55)"); g.setAttribute("stroke-width", "1.4"); g.setAttribute("opacity", clamp(ap).toFixed(3)); }
    });
  },
});
