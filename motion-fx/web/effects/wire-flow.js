// Wire Flow: from one glowing node, hairline bezier wires draw out one after another, each ending in an accent
// pill that pops in with a pitched ping; light pulses keep travelling down the wires while it holds.
FX.def("wire-flow", {
  name: "Wire Flow", cat: "ui",
  desc: "A glowing node lights up and three hairline bezier wires draw out from it one after another, each landing in a glowing accent pill that pops open with a rising ping; bright pulses keep flowing down the wires, then everything retracts into the node.",
  use: "Systems and workflows: 'one video turns into a landing page, an email sequence and some automation'. Any one-to-many idea.",
  needs: [],
  params: { labels: ["Landing page", "An email sequence", "Some automation"], accent: "1E8BFF" },
  pre: 0.04, post: 0.12, dur: 3.8,
  sfx: [["mfx-dot", 0.0, -14, -0.4], ["mfx-swish", 0.1, -20, -0.1], ["mfx-pop", 0.36, -15, 0.25], ["mfx-ping-2", 0.38, -14, 0.25],
        ["mfx-swish", 0.3, -20, 0], ["mfx-pop", 0.56, -15, 0.3], ["mfx-ping-3", 0.58, -14, 0.3], ["mfx-swish", 0.5, -20, 0.1],
        ["mfx-pop", 0.76, -15, 0.35], ["mfx-ping-5", 0.78, -13, 0.35], ["mfx-shimmer", 0.9, -22, 0.2], ["mfx-whoosh", 3.4, -21, -0.2]],
  setup(L) {
    const A = "#" + this.params.accent, NS = "http://www.w3.org/2000/svg";
    const root = el("div", "abs", L.IF); root.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    const svg = MK.svg(root);
    svg.innerHTML = `<defs><filter id="wf-g" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter></defs>`;
    const wires = this.params.labels.map((lab, i) => {
      const g = document.createElementNS(NS, "g"); svg.appendChild(g);
      const path = document.createElementNS(NS, "path"); path.setAttribute("fill", "none");
      path.setAttribute("stroke", "rgba(255,255,255,.75)"); path.setAttribute("stroke-width", "3"); path.setAttribute("stroke-linecap", "round"); g.appendChild(path);
      const pulse = document.createElementNS(NS, "path"); pulse.setAttribute("fill", "none"); pulse.setAttribute("stroke", lighten(A, .5));
      pulse.setAttribute("stroke-width", "6"); pulse.setAttribute("stroke-linecap", "round"); g.appendChild(pulse);
      const pg = pulse.cloneNode(); pg.setAttribute("stroke", A); pg.setAttribute("stroke-width", "16"); pg.setAttribute("filter", "url(#wf-g)"); g.appendChild(pg);
      const pill = el("div", "abs mg-pill", root);
      pill.style.cssText += `;height:92px;padding:0 42px;font-family:var(--sans);font-weight:600;font-size:44px;letter-spacing:-.02em;color:#FFFFFF;
        background:linear-gradient(180deg, ${lighten(A, .25)}, ${A});box-shadow:0 0 0 2px ${rgba(lighten(A, .6), .8)}, 0 12px 40px rgba(0,0,0,.4), inset 0 2px 0 rgba(255,255,255,.45)`;
      pill.textContent = lab;
      return { path, pulse, pg, pill };
    });
    const node = el("div", "abs", root);
    node.style.cssText = `width:84px;height:84px;border-radius:50%;background:radial-gradient(circle at 35% 30%, ${lighten(A, .55)}, ${A} 60%, ${darken(A, .3)});box-shadow:0 0 0 6px ${rgba(A, .25)}, 0 0 50px ${rgba(A, .8)}`;
    return { root, wires, node, A, len: null };
  },
  frame(k, L, s) {
    const cy = k.head[3] - 10, out = seg(k.t, k.t1 - 0.36, k.t1);
    const nx = 170, ny = cy;
    const n = s.wires.length;
    // node
    const no = spring(k.lt, 0.45, 16) * (1 - iCubic(seg(out, 0.6, 1)));
    s.node.style.left = `${nx - 42}px`; s.node.style.top = `${ny - 42}px`;
    s.node.style.transform = `scale(${Math.max(0, no).toFixed(4)})`;
    s.wires.forEach((w, i) => {
      const ty = cy + (i - (n - 1) / 2) * 210, tx = 560;
      const d = `M ${nx + 30} ${ny} C ${nx + 230} ${ny}, ${tx - 240} ${ty}, ${tx} ${ty}`;
      if (w.d !== d) { w.path.setAttribute("d", d); w.pulse.setAttribute("d", d); w.pg.setAttribute("d", d); w.d = d; w.len = w.path.getTotalLength(); }
      const t0 = 0.08 + i * 0.2;
      const draw = ioCubic(seg(k.lt, t0, t0 + 0.3)), back = iCubic(seg(k.t, k.t1 - 0.36 + (n - 1 - i) * 0.05, k.t1 - 0.12 + (n - 1 - i) * 0.04));
      // wire draws from the node out, retracts back into it
      const vis_ = draw * (1 - back);
      w.path.setAttribute("stroke-dasharray", `${(w.len * vis_).toFixed(1)} ${w.len + 10}`);
      w.path.setAttribute("stroke-opacity", (0.75 * clamp(vis_ * 4)).toFixed(3));
      // a light pulse rides the wire: the draw head, then every 0.7 s
      const ph = k.lt < t0 + 0.32 ? draw : ((k.lt - t0 - 0.32) / 0.7 + i * 0.3) % 1;
      const pl = 90, at = ph * w.len;
      [w.pulse, w.pg].forEach(p => { p.setAttribute("stroke-dasharray", `${pl} ${w.len * 2}`); p.setAttribute("stroke-dashoffset", (pl - at).toFixed(1));
        p.setAttribute("stroke-opacity", (k.lt < t0 + 0.32 ? draw > 0 ? 1 : 0 : bell(ph) * 0.9) * (1 - back)); });
      // pill pops at the wire end
      const po = spring(k.lt - t0 - 0.28, 0.42, 16), pout = iCubic(seg(k.t, k.t1 - 0.4 + (n - 1 - i) * 0.05, k.t1 - 0.22 + (n - 1 - i) * 0.05));
      w.pill.style.left = `${tx - 8}px`; w.pill.style.top = `${ty - 46}px`;
      w.pill.style.transformOrigin = "0 50%";
      w.pill.style.transform = `scale(${Math.max(0, po * (1 - pout)).toFixed(4)})`;
      const lit = Math.exp(-Math.max(0, k.lt - t0 - 0.3) * 4);
      w.pill.style.filter = glow(s.A, 0.35 + 0.65 * lit);
    });
  },
});
