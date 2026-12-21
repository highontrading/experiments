// Ring Metric: a hairline progress ring draws around a number that counts up and settles, a small label sets
// beneath it; restrained, precise, like a health or analytics app.
FX.def("ring-metric", {
  name: "Ring Metric", cat: "data",
  desc: "A hairline progress ring draws itself around a number that counts up with a soft tick and settles, a quiet track ring behind it, and a small label sets beneath; restrained and precise, like a health or analytics app.",
  use: "One percentage or one figure that matters ('92% client retention', '4.2h saved every day').",
  needs: [],
  params: { value: "92", unit: "%", pct: 0.92, label: "client retention", accent: "8FB4FF", theme: "dark", y: null, r: 190 },
  pre: 0.02, post: 0.1, dur: 2.8,
  sfx: [["mfxu-tap", 0.0, -19, 0], ["mfxu-count", 0.2, -20, 0], ["mfxu-settle", 1.05, -15, 0], ["mfxu-chime-4", 1.08, -18, 0], ["mfxu-tick", 2.5, -24, 0]],
  setup(L) {
    const p = this.params, A = "#" + p.accent, ink = p.theme === "light" ? "#0D0E11" : "#F4F5F7", NS = "http://www.w3.org/2000/svg";
    const root = el("div", "abs", L.IF); root.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    const svg = MK.svg(root);
    const mk = (w, c, o) => { const e = document.createElementNS(NS, "circle"); e.setAttribute("fill", "none"); e.setAttribute("stroke", c); e.setAttribute("stroke-width", w);
      e.setAttribute("stroke-opacity", o); e.setAttribute("stroke-linecap", "round"); svg.appendChild(e); return e; };
    const track = mk(6, ink, .14), arc = mk(8, A, 1);
    const num = el("div", "abs", root); num.style.cssText = `width:1080px;left:0;text-align:center;white-space:pre;font-family:var(--sans);font-weight:600;font-size:150px;letter-spacing:-.05em;line-height:1;color:${ink}`;
    const lab = el("div", "abs", root, p.label); lab.style.cssText = `width:1080px;left:0;text-align:center;white-space:pre;font-family:var(--mono);font-weight:500;font-size:24px;letter-spacing:.22em;text-transform:uppercase;color:${ink};opacity:.85`;
    return { root, track, arc, num, lab, ink };
  },
  frame(k, L, s) {
    const p = this.params, t = k.lt; if (p.theme === "light") MK.light();
    const cy = p.y ?? Math.max(270, k.head[1] - 250), R = p.r || 190, out = seg(k.t, k.t1 - 0.4, k.t1), eo = iCubic(out);
    const C = 2 * Math.PI * R, tr = oExpo(seg(t, 0, 0.5)) * (1 - eo), pr = ioCubic(seg(t, 0.2, 1.05)) * p.pct * (1 - eo);
    [s.track, s.arc].forEach(e => { e.setAttribute("cx", 540); e.setAttribute("cy", cy); e.setAttribute("r", R); e.setAttribute("transform", `rotate(-90 540 ${cy})`); });
    s.track.setAttribute("stroke-dasharray", `${(C * tr).toFixed(1)} ${C}`);
    s.arc.setAttribute("stroke-dasharray", `${(C * pr).toFixed(1)} ${C}`);
    const v = parseFloat(p.value), dec = (String(p.value).split(".")[1] || "").length;
    const cur = v * oCubic(seg(t, 0.2, 1.05));
    s.num.innerHTML = `${cur.toFixed(dec)}<span style="font-size:70px;font-weight:500;margin-left:6px;opacity:.7">${p.unit}</span>`;
    const na = oQuint(seg(t, 0.1, 0.55)), settle = Math.exp(-Math.max(0, t - 1.05) * 9) * (t > 1.05 ? 1 : 0);
    s.num.style.top = `${(cy - 78 * R / 190).toFixed(1)}px`; s.num.style.fontSize = `${(150 * R / 190).toFixed(0)}px`; s.num.style.opacity = (na * (1 - eo)).toFixed(3);
    s.num.style.filter = `blur(${((1 - na) * 10 + eo * 10).toFixed(2)}px)`; s.num.style.transform = `scale(${(1 + 0.03 * settle).toFixed(4)})`;
    const la = oCubic(seg(t, 0.9, 1.3)); s.lab.style.top = `${(cy + R + 40).toFixed(1)}px`; s.lab.style.opacity = (0.85 * la * (1 - eo)).toFixed(3);
  },
});
