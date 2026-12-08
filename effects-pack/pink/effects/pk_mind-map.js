// Mind Map: a claret orbit rings his head and six branches grow out of it into labelled idea nodes in the side columns.
FX.def("pk_mind-map", {
  name: "Mind Map", cat: "data",
  desc: "A fine claret orbit draws around his head like a halo, six curved branches grow from behind him to cream idea pills in the side columns, sparks of thought travel along the lines and one ember node pulses.",
  use: "Brainstorms, frameworks and 'what goes into it' explainers: whenever one idea splits into several.",
  needs: ["head"],
  params: { left: "TASTE|COLOUR|FORM", right: "LIGHT|MOOD|CRAFT", hot: "MOOD" },
  pre: 0.04, post: 0.12,
  sfx: [["pv-glow", 0.0, -20], ["pv-whoosh", 0.08, -20], ["pv-pop", 0.26, -21, -0.5], ["pv-pop2", 0.3, -21, 0.5], ["pv-pop3", 0.35, -21, -0.4], ["pv-pop", 0.4, -21, 0.4], ["pv-pop2", 0.45, -21, -0.3], ["pv-pop3", 0.5, -21, 0.3], ["pv-shimmer", 0.6, -24], ["pv-reverse", 1.0, -22]],
  setup(L) {
    const P = this.params;
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("width", 1080); svg.setAttribute("height", 1920); svg.style.cssText = "position:absolute;left:0;top:0;overflow:visible";
    L.IB.appendChild(svg);
    svg.innerHTML = `<defs><linearGradient id="mm-g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6E1A31"/><stop offset="1" stop-color="#8E2440"/></linearGradient></defs>`;
    const mk = (tag, attrs) => { const e = document.createElementNS(NS, tag); Object.entries(attrs).forEach(([a, b]) => e.setAttribute(a, b)); svg.appendChild(e); return e; };
    const ring = mk("ellipse", { fill: "none", stroke: "#6E1A31", "stroke-width": 2, "stroke-opacity": .75, pathLength: 1, "stroke-dasharray": "1 1" });
    const ring2 = mk("ellipse", { fill: "none", stroke: "#8E2440", "stroke-width": 1.2, "stroke-opacity": .4, "stroke-dasharray": "3 9" });
    const orb = mk("circle", { r: 6, fill: "#6E1A31" });
    const L3 = P.left.split("|"), R3 = P.right.split("|");
    const nodes = [];
    const YS = [500, 790, 1080];
    L3.forEach((t, i) => nodes.push({ t, side: -1, x: 280 - (i === 1 ? 22 : 0), y: YS[i], i: nodes.length }));
    R3.forEach((t, i) => nodes.push({ t, side: 1, x: 784 + (i === 1 ? 16 : 0), y: YS[i] + (i === 1 ? -30 : 0), i: nodes.length }));
    nodes.forEach(n => {
      n.path = mk("path", { fill: "none", stroke: "url(#mm-g)", "stroke-width": 3, "stroke-linecap": "round", pathLength: 1, "stroke-dasharray": "1 1" });
      n.spark = mk("circle", { r: 5, fill: "#FFF7F0", stroke: "#8E2440", "stroke-width": 2 });
      // a small twig with a dot for organic depth
      n.twig = mk("path", { fill: "none", stroke: "#8E2440", "stroke-width": 1.6, "stroke-opacity": .55, pathLength: 1, "stroke-dasharray": "1 1",
        d: `M${n.x} ${n.y} q ${n.side * 30} ${n.i % 2 ? 46 : -46} ${n.side * 64} ${n.i % 2 ? 70 : -64}` });
      n.tdot = mk("circle", { r: 4.5, fill: "#8E2440", cx: n.x + n.side * 64, cy: n.y + (n.i % 2 ? 70 : -64) });
      n.dot = mk("circle", { r: 9, cx: n.x, cy: n.y, fill: n.t === P.hot ? "#FF5A1F" : "#6E1A31", stroke: "#FFF7F0", "stroke-width": 3 });
      if (n.t === P.hot) n.halo = mk("circle", { r: 9, cx: n.x, cy: n.y, fill: "none", stroke: "#FF5A1F", "stroke-width": 2 });
      const pill = el("div", "abs", L.IF);
      pill.style.cssText = `top:${n.y - 30}px;height:60px;display:flex;align-items:center;padding:0 19px;border-radius:999px;white-space:nowrap;
        background:linear-gradient(180deg,rgba(255,251,247,.94),rgba(251,240,233,.9));border:1px solid rgba(255,255,255,.85);box-shadow:var(--shadow-sm);
        font:600 22px var(--mono);letter-spacing:.13em;color:var(--wine);transform-origin:${n.side < 0 ? "100%" : "0%"} 50%;` +
        (n.side < 0 ? `right:${1080 - n.x + 20}px;` : `left:${n.x + 20}px;`);
      pill.innerHTML = `<span style="font:400 20px var(--mono);color:var(--rose-deep);margin-right:12px">0${n.i + 1}</span>${n.t}`;
      n.pill = pill;
    });
    return { ring, ring2, orb, nodes };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const [hx, ht, hw, chin] = k.head;
    const cy = (ht + chin) / 2 + 10, rx = hw + 36, ry = (chin - ht) / 2 + 26;
    L.cut(true);
    const ex = k.out(0.22, iCubic);
    // orbit
    const rp = oCubic(clamp(lt / 0.28)) * (1 - ex);
    [s.ring, s.ring2].forEach((r, j) => { r.setAttribute("cx", hx); r.setAttribute("cy", cy); r.setAttribute("rx", rx + j * 12); r.setAttribute("ry", ry + j * 12); });
    s.ring.setAttribute("stroke-dashoffset", (1 - rp).toFixed(4));
    s.ring2.setAttribute("opacity", (rp * 0.9).toFixed(3));
    s.ring2.setAttribute("transform", `rotate(${(lt * 40).toFixed(2)} ${hx} ${cy})`);
    const oa = -Math.PI / 2 + lt * 4.2;
    s.orb.setAttribute("cx", (hx + Math.cos(oa) * rx).toFixed(1)); s.orb.setAttribute("cy", (cy + Math.sin(oa) * ry).toFixed(1));
    s.orb.setAttribute("opacity", rp.toFixed(3));
    // branches
    s.nodes.forEach((n, i) => {
      const order = [0, 3, 1, 4, 2, 5].indexOf(i);
      const sx = hx + n.side * (rx - 4), sy = cy + (i % 3 - 1) * 46;
      const c1x = sx + n.side * 140, c2x = n.x - n.side * 120;
      n.path.setAttribute("d", `M${sx.toFixed(1)} ${sy.toFixed(1)} C${c1x.toFixed(1)} ${sy.toFixed(1)} ${c2x.toFixed(1)} ${n.y} ${n.x} ${n.y}`);
      const g = ioCubic(clamp((lt - 0.08 - order * 0.045) / 0.26));
      const back = clamp((ex * 1.3) - (5 - order) * 0.05);
      n.path.setAttribute("stroke-dashoffset", (1 - g * (1 - back)).toFixed(4));
      n.path.setAttribute("opacity", (g > 0 ? 1 : 0));
      // dot + twig + pill
      const d = spring(lt - 0.26 - order * 0.045, 0.5, 20) * (1 - clamp(back * 1.6));
      n.dot.setAttribute("r", Math.max(0, 9 * d).toFixed(2));
      const tw = oCubic(clamp((lt - 0.4 - order * 0.04) / 0.2)) * (1 - back);
      n.twig.setAttribute("stroke-dashoffset", (1 - tw).toFixed(4));
      n.tdot.setAttribute("r", (4.5 * clamp((tw - 0.85) / 0.15)).toFixed(2));
      const pp = spring(lt - 0.29 - order * 0.045, 0.7, 17);
      const pv = clamp((lt - 0.29 - order * 0.045) / 0.06) * (1 - clamp(back * 1.8));
      fx(n.pill, pv, (1 - clamp(pp * 1.4)) * 6, `translateX(${((1 - pp) * n.side * -40).toFixed(1)}px) scale(${(0.7 + 0.3 * pp).toFixed(3)})`);
      // a spark of thought travelling out along the branch during the hold
      const sp = clamp((lt - 0.48 - order * 0.05) / 0.38);
      if (sp > 0 && sp < 1 && ex < 0.01) {
        const len = n.path.getTotalLength(), pt = n.path.getPointAtLength(len * ioSine(sp));
        n.spark.setAttribute("cx", pt.x.toFixed(1)); n.spark.setAttribute("cy", pt.y.toFixed(1));
        n.spark.setAttribute("opacity", Math.sin(sp * Math.PI).toFixed(3));
      } else n.spark.setAttribute("opacity", 0);
      if (n.halo) { const hp = clamp((lt - 0.55) / 0.4);
        n.halo.setAttribute("r", (9 + 26 * oCubic(hp)).toFixed(2)); n.halo.setAttribute("opacity", (hp > 0 ? (1 - hp) * 0.8 * (1 - ex) : 0).toFixed(3)); }
    });
  },
});
