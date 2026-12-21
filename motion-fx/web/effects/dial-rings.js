// Dial: a precision dial turns behind the speaker's head, ticks light up to the value and a readout pill counts with it.
FX.def("dial-rings", {
  name: "Precision Dial", cat: "data", desc: "Two rings of fine ticks draw around the speaker's head and turn against each other, the outer ticks light up one by one to the value with a glowing pointer, and a readout pill counts in step.",
  use: "Time, focus, limits, percentages: a value given a physical, watch-like presence.", needs: ["cut"],
  params: { from: 0, to: 90, unit: "min", label: "deep work", pct: 0.75, theme: "dark", accent: "FF7A2F", r: 400 }, pre: 0.02, post: 0.06, dur: 3.8,
  sfx: [["mfxu-glass", 0, -20, 0], ["mfxu-tick", 0.4, -23, -0.4], ["mfxu-tick", 0.55, -23, -0.2], ["mfxu-tick", 0.7, -23, 0], ["mfxu-tick", 0.85, -23, 0.2], ["mfxu-tick", 1.0, -23, 0.4], ["mfxu-settle", 1.6, -16, 0], ["mfxu-chime-4", 1.62, -20, 0], ["mfxu-tap", 3.4, -23, 0]],
  setup(L) { const p = this.params, back = full(L.IB), sv = MK.svg(back), fr = full(L.IF), ink = INK(p), N = 120, g = SV("g", {}, sv), g2 = SV("g", {}, sv), T1 = [];
    for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2 - Math.PI / 2, m = i % 10 === 0, r0 = p.r - (m ? 62 : 38); T1.push(SV("line", { x1: Math.cos(a) * r0, y1: Math.sin(a) * r0, x2: Math.cos(a) * p.r, y2: Math.sin(a) * p.r, stroke: ink, "stroke-width": m ? 8 : 5, "stroke-linecap": "round" }, g)); }
    for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; SV("line", { x1: Math.cos(a) * (p.r - 118), y1: Math.sin(a) * (p.r - 118), x2: Math.cos(a) * (p.r - 96), y2: Math.sin(a) * (p.r - 96), stroke: ink, "stroke-width": 4, "stroke-opacity": .4, "stroke-linecap": "round" }, g2); }
    const dot = SV("circle", { r: 17, fill: HX(p.accent) }, sv); dot.style.filter = glow(HX(p.accent), .7);
    const pill = box(fr, "display:flex;align-items:baseline;gap:14px;padding:22px 44px 26px;border-radius:80px;white-space:pre", `<b style="font-size:104px;line-height:1;font-variant-numeric:tabular-nums;${FNT.med}"></b>${p.unit === "%" ? `<i style="font-style:normal;margin-left:-10px;font-size:104px;line-height:1;${FNT.med}">%</i>` : ""}<span style="font-size:60px;opacity:.8;${FNT.med}">${p.unit === "%" ? "" : p.unit + "  "}${p.label || ""}</span>`, GLASS(p));
    return { g, g2, T1, dot, pill, n: pill.firstChild, ink }; },
  frame(k, L, s) { const p = this.params, t = k.lt; L.cut(true); const cx = k.head[0], cy = (k.head[1] + k.head[3]) / 2 + 30, b = outro(k, .45), A = HX(p.accent), a = oQuint(seg(t, 0, .9)), v = ioCubic(seg(t, .35, 1.65)) * p.pct;
    s.g.setAttribute("transform", `translate(${cx} ${cy}) scale(${(.8 + .2 * a + .1 * b).toFixed(4)})`); s.g2.setAttribute("transform", `translate(${cx} ${cy}) rotate(${(-26 * t).toFixed(2)})`); s.g2.setAttribute("opacity", (a * (1 - b)).toFixed(3));
    s.T1.forEach((e, i) => { const f = i / 120, on = f <= v && v > 0, ap = clamp(a * 2.2 - f * 1.2) * (1 - b); e.setAttribute("stroke", on ? A : s.ink); e.setAttribute("stroke-opacity", (ap * (on ? 1 : .3)).toFixed(3)); });
    const th = v * Math.PI * 2 - Math.PI / 2; AT(s.dot, { cx: cx + Math.cos(th) * (p.r + 34), cy: cy + Math.sin(th) * (p.r + 34), opacity: a * (1 - b) });
    txt(s.n, String(Math.round(lerp(p.from, p.to, ioCubic(seg(t, .35, 1.65)))))); const w = s.pill.offsetWidth; s.pill.style.left = `${((1080 - w) / 2).toFixed(0)}px`; s.pill.style.top = `${(k.head[3] + 520).toFixed(0)}px`;
    const q = pop(t - .25, .66, 14); setT(s.pill, `translateY(${((1 - q) * 60 + b * 30).toFixed(1)}px) scale(${(.9 + .1 * q).toFixed(4)})`, clamp(t * 6 - 1.5) * (1 - b)); } });
