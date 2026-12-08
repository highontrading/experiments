// Ridgeline: on a light glass card, stacked distribution curves rise one behind another like mountain ridges (paper fills,
// ink outlines); one weekday's ridge rises in copper and a median marker with a value pill lands on it.
FX.def("sc_ridgeline", {
  name: "Ridgeline", cat: "data",
  desc: "A frosted card fills with stacked distribution curves that rise one behind another like layered mountain ridges, inked on paper white, with one ridge in walnut copper and a median marker that lands on it.",
  use: "Comparing distributions over days, groups or time: habits, session lengths, sleep, prices, anything with a 'shape' worth seeing.",
  needs: [],
  params: { title: "Session length", label: "Hours · by weekday", highlight: 5 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17, -0.4], ["pv-tick", 0.14, -23, -0.4], ["pv-tick2", 0.2, -23, -0.4], ["pv-tick", 0.26, -23, -0.4], ["pv-tick2", 0.32, -23, -0.4], ["pv-glow", 0.46, -19, -0.4], ["pv-pop2", 0.66, -18, -0.4], ["pv-whip", 0.97, -19, -0.5]],
  setup(L) {
    const P = this.params;
    const days = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
    const W = 404, X0 = 60, X1 = 396, BASE0 = 120, GAP = 50, AMP = 118;
    const r = rng(311);
    const curves = days.map((dname, i) => {
      const m1 = 0.3 + r() * 0.25 + (i === 5 ? 0.18 : 0), m2 = m1 + 0.18 + r() * 0.2, w1 = 0.07 + r() * 0.05, w2 = 0.06 + r() * 0.05, a2 = 0.3 + r() * 0.5;
      const pts = []; let mx = 0;
      for (let j = 0; j <= 60; j++) { const u = j / 60; const v = Math.exp(-((u - m1) ** 2) / (2 * w1 * w1)) + a2 * Math.exp(-((u - m2) ** 2) / (2 * w2 * w2)); pts.push([u, v]); mx = Math.max(mx, v); }
      const base = BASE0 + i * GAP;
      const amp = AMP * (i === 5 ? 1.15 : 0.75 + r() * 0.3);
      const line = pts.map(([u, v], j) => `${j ? "L" : "M"}${(X0 + u * (X1 - X0)).toFixed(1)} ${(base - v / mx * amp).toFixed(1)}`).join("");
      return { dname, base, line, area: line + `L${X1} ${base}L${X0} ${base}Z`, med: X0 + (m1 * 0.65 + m2 * 0.35) * (X1 - X0), medY: base - amp * 0.92 };
    });
    const H = BASE0 + 6 * GAP + 44;
    const hi = P.highlight;
    const card = el("div", "glass abs", L.OV);
    card.style.cssText += "left:68px;top:396px;width:476px;padding:30px 36px 24px;";
    card.innerHTML = `<div class="label" style="color:rgba(18,24,32,.72)">${P.label}</div>
      <div class="serif" style="font-size:54px;line-height:1;margin-top:10px;color:var(--ink)">Session <i>length</i></div>
      <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="display:block;margin-top:8px;overflow:visible">
        ${curves.map((c, i) => `<g class="rg" data-b="${c.base}">
          <path d="${c.area}" fill="${i === hi ? "#B8703F" : "#F6F8F8"}" fill-opacity="${i === hi ? .92 : .96}"/>
          <path d="${c.line}" fill="none" stroke="${i === hi ? "#6E4126" : "#121820"}" stroke-width="${i === hi ? 2.6 : 2}" stroke-linejoin="round"/>
          <line x1="${X0}" x2="${X1}" y1="${c.base}" y2="${c.base}" stroke="rgba(18,24,32,.25)" stroke-width="1"/></g>
          <text class="dl" x="0" y="${c.base - 4}" style="font:${i === hi ? 700 : 500} 20px var(--mono);letter-spacing:.08em" fill="${i === hi ? "#6E4126" : "rgba(18,24,32,.72)"}">${c.dname}</text>`).join("")}
        <g class="md"><line x1="${curves[hi].med}" x2="${curves[hi].med}" y1="${curves[hi].base}" y2="${curves[hi].medY - 6}" stroke="#121820" stroke-width="2" stroke-dasharray="4 4"/>
          <rect x="${curves[hi].med - 46}" y="${curves[hi].medY - 46}" width="92" height="36" rx="18" fill="#1B232C"/>
          <text x="${curves[hi].med}" y="${curves[hi].medY - 21}" text-anchor="middle" style="font:700 20px var(--mono)" fill="#F5F7F6">2.4 h</text></g>
        ${[0, 1, 2, 3, 4].map(h => `<text class="ax" x="${X0 + h / 4 * (X1 - X0)}" y="${H - 6}" text-anchor="middle" style="font:500 20px var(--mono)" fill="rgba(18,24,32,.66)">${h}h</text>`).join("")}
      </svg>`;
    return { card, rg: [...card.querySelectorAll(".rg")], dl: [...card.querySelectorAll(".dl")], md: card.querySelector(".md"), ax: [...card.querySelectorAll(".ax")] };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const ci = spring(lt, 0.8, 15), ex = ioCubic(clamp((lt - (d - 0.2)) / 0.2));
    fx(s.card, clamp(ci * 2) * (1 - ex), ex * 6, `translateX(${((1 - ci) * -90 - ex * 70).toFixed(1)}px) scale(${(0.96 + 0.04 * ci).toFixed(4)})`);
    s.rg.forEach((g, i) => { const b = +g.dataset.b, p = spring(lt - 0.12 - i * 0.06, 0.55, 15);
      g.setAttribute("transform", `translate(0 ${b}) scale(1 ${Math.max(0.001, p).toFixed(4)}) translate(0 ${-b})`);
      g.style.opacity = clamp((lt - 0.12 - i * 0.06) / 0.05).toFixed(3); });
    s.dl.forEach((t, i) => { t.style.opacity = oCubic(clamp((lt - 0.12 - i * 0.06) / 0.14)).toFixed(3); });
    s.ax.forEach((t, i) => { t.style.opacity = oCubic(clamp((lt - 0.3 - i * 0.03) / 0.14)).toFixed(3); });
    const mp = spring(lt - 0.66, 0.55, 18);
    s.md.style.opacity = clamp(mp * 2).toFixed(3);
    s.md.style.transform = `translateY(${((1 - mp) * -16).toFixed(1)}px)`;
  },
});
