// Line Chart Behind: a fine-line chart draws itself behind the speaker: hairline grid, a smooth line rising left
// to right with a soft gradient area under it, the end point pulsing with a value chip, so the head sits in front
// of the data like a keynote slide.
FX.def("line-chart-behind", {
  name: "Line Chart Behind", cat: "data",
  desc: "A fine-line chart draws itself behind the speaker: hairline gridlines fade in, a smooth line climbs left to right with a soft gradient area under it, and the end point lands with a pulse and a value chip, the speaker's head sitting in front of the data like a keynote slide.",
  use: "Growth over time ('Revenue, last 12 months, +212%'): understated, credible, premium data.",
  needs: ["cut"],
  params: { label: "REVENUE · LAST 12 MONTHS", value: "+212%", points: [0.1, 0.14, 0.12, 0.2, 0.26, 0.24, 0.36, 0.44, 0.5, 0.62, 0.74, 0.92], accent: "8FB4FF", theme: "dark", behind: true },
  pre: 0.02, post: 0.1, dur: 3.2,
  sfx: [["mfxu-click", 0.0, -20, 0], ["mfxu-glow", 0.15, -22, 0], ["mfxu-count", 0.35, -21, 0], ["mfxu-settle", 1.35, -16, 0.3], ["mfxu-confirm", 1.42, -18, 0.3], ["mfxu-tick", 2.9, -24, 0]],
  setup(L) {
    const p = this.params, A = "#" + p.accent, ink = p.theme === "light" ? "#0D0E11" : "#F4F5F7", NS = "http://www.w3.org/2000/svg";
    const root = el("div", "abs", MK.host(L, this)); root.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    const svg = MK.svg(root);
    svg.innerHTML = `<defs><linearGradient id="lcg${MK_N}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${A}" stop-opacity=".38"/><stop offset="1" stop-color="${A}" stop-opacity="0"/></linearGradient></defs>`;
    const gid = `lcg${MK_N++}`;
    const grid = [0, 1, 2, 3].map(() => { const l = document.createElementNS(NS, "line"); l.setAttribute("stroke", ink); l.setAttribute("stroke-width", "1.5"); l.setAttribute("stroke-dasharray", "2 10"); svg.appendChild(l); return l; });
    const area = document.createElementNS(NS, "path"); area.setAttribute("fill", `url(#${gid})`); svg.appendChild(area);
    const line = document.createElementNS(NS, "path"); line.setAttribute("fill", "none"); line.setAttribute("stroke", A); line.setAttribute("stroke-width", "5"); line.setAttribute("stroke-linecap", "round"); line.setAttribute("stroke-linejoin", "round"); svg.appendChild(line);
    const pulse = document.createElementNS(NS, "circle"); pulse.setAttribute("fill", "none"); pulse.setAttribute("stroke", A); pulse.setAttribute("stroke-width", "2"); svg.appendChild(pulse);
    const dot = document.createElementNS(NS, "circle"); dot.setAttribute("fill", "#fff"); dot.setAttribute("stroke", A); dot.setAttribute("stroke-width", "5"); svg.appendChild(dot);
    const lab = el("div", "abs", root, p.label); lab.style.cssText = `white-space:pre;font-family:var(--mono);font-weight:500;font-size:24px;letter-spacing:.24em;color:${ink};opacity:.7`;
    const val = el("div", "abs", root, p.value); val.style.cssText = `white-space:pre;font-family:var(--sans);font-weight:700;font-size:120px;letter-spacing:-.05em;line-height:1;color:${ink}`;
    const chip = el("div", "abs", root, p.value);
    chip.style.cssText = `white-space:pre;padding:8px 18px;border-radius:20px;background:${A};color:#0A0F1E;font-family:var(--sans);font-weight:700;font-size:30px;letter-spacing:-.01em`;
    return { root, grid, area, line, pulse, dot, lab, val, chip };
  },
  frame(k, L, s) {
    const p = this.params, t = k.lt; MK.behind(L, this); if (p.theme === "light") MK.light();
    // the title block always fits above the chart
    const top = k.head[1], X0 = 110, X1 = 970, Y0 = Math.max(top - 330, 330), Y1 = top + 260, out = seg(k.t, k.t1 - 0.42, k.t1), eo = iCubic(out);
    // smooth (Catmull-Rom) path through the points
    const pts = p.points.map((v, i) => [X0 + (X1 - X0) * i / (p.points.length - 1), Y1 - (Y1 - Y0) * v]);
    const draw = ioCubic(seg(t, 0.25, 1.35)), xEnd = X0 + (X1 - X0) * draw;
    let d = "", lastPt = pts[0];
    const N = 120;
    for (let j = 0; j <= N; j++) { const u = j / N * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(u)), f = u - i;
      const P0 = pts[Math.max(0, i - 1)], P1 = pts[i], P2 = pts[i + 1], P3 = pts[Math.min(pts.length - 1, i + 2)];
      const cr = (a, b, c, e) => 0.5 * ((2 * b) + (-a + c) * f + (2 * a - 5 * b + 4 * c - e) * f * f + (-a + 3 * b - 3 * c + e) * f * f * f);
      const x = cr(P0[0], P1[0], P2[0], P3[0]), y = cr(P0[1], P1[1], P2[1], P3[1]);
      if (x > xEnd) break; d += `${j ? "L" : "M"} ${x.toFixed(1)} ${y.toFixed(1)} `; lastPt = [x, y]; }
    s.line.setAttribute("d", d); s.area.setAttribute("d", d ? `${d} L ${lastPt[0].toFixed(1)} ${Y1} L ${X0} ${Y1} Z` : "");
    [s.line, s.area].forEach(e => e.style.opacity = (1 - eo).toFixed(3));
    s.grid.forEach((g, i) => { const gy = Y0 + (Y1 - Y0) * i / 3, ga = oCubic(seg(t, 0.02 + i * 0.05, 0.4 + i * 0.05));
      g.setAttribute("x1", X0); g.setAttribute("x2", (X0 + (X1 - X0) * ga).toFixed(1)); g.setAttribute("y1", gy); g.setAttribute("y2", gy);
      g.setAttribute("stroke-opacity", (0.22 * (1 - eo)).toFixed(3)); });
    const land = spring(t - 1.35, 0.45, 16);
    s.dot.setAttribute("cx", lastPt[0].toFixed(1)); s.dot.setAttribute("cy", lastPt[1].toFixed(1)); s.dot.setAttribute("r", (11 * Math.max(0, land) * (1 - eo)).toFixed(2));
    const pu = ((t - 1.4) % 1.1) / 1.1;
    s.pulse.setAttribute("cx", lastPt[0].toFixed(1)); s.pulse.setAttribute("cy", lastPt[1].toFixed(1));
    s.pulse.setAttribute("r", t > 1.4 ? (12 + 34 * oCubic(pu)).toFixed(1) : 0); s.pulse.setAttribute("stroke-opacity", t > 1.4 ? ((1 - pu) * 0.7 * (1 - eo)).toFixed(3) : 0);
    const ch = oQuint(seg(t, 1.42, 1.8));
    s.chip.style.left = `${(lastPt[0] - s.chip.offsetWidth - 26).toFixed(1)}px`; s.chip.style.top = `${(lastPt[1] - 24).toFixed(1)}px`;
    s.chip.style.opacity = (ch * (1 - eo)).toFixed(3); s.chip.style.transform = `translateX(${((1 - ch) * 16).toFixed(1)}px)`;
    // title block, top-left
    const la = oCubic(seg(t, 0.05, 0.45)), va = oQuint(seg(t, 0.15, 0.7));
    s.lab.style.left = `${X0}px`; s.lab.style.top = `${(Y0 - 220).toFixed(1)}px`; s.lab.style.opacity = (0.7 * la * (1 - eo)).toFixed(3);
    s.val.style.left = `${X0 - 6}px`; s.val.style.top = `${(Y0 - 180).toFixed(1)}px`;
    s.val.style.opacity = (va * (1 - eo)).toFixed(3); s.val.style.filter = `blur(${((1 - va) * 10 + eo * 10).toFixed(2)}px)`;
    const num = parseFloat(p.value.replace(/[^\d.]/g, "")) || 0, cnt = Math.round(num * oCubic(seg(t, 0.35, 1.35)));
    txt(s.val, p.value.replace(/[\d.]+/, String(cnt)));
  },
});
