// Arrows & Circles: hand-drawn marker annotations draw on: an ember loop around the shades, an ivory loop around
// the chain, curved arrows and handwritten notes, then the ink retracts.
FX.def("arrows-circles", {
  name: "Arrows & Circles", cat: "decor",
  desc: "Marker annotations draw themselves on the shot: an ember loop circles their sunglasses, an ivory loop rings the silver chain, and curved arrows lead to handwritten notes before the ink retracts.",
  use: "Pointing out details (product, outfit, a feature on screen): the editor's red-pen 'look here' moment.",
  needs: ["head"],
  params: { note1: "the shades", note2: "real silver" },
  pre: 0.02, post: 0.08,
  sfx: [["pv-swipe", 0.08, -19, 0.1], ["paper", 0.1, -22, 0.1], ["pv-tick", 0.36, -21, 0.4], ["pv-swipe", 0.46, -20, 0.2], ["paper", 0.48, -23, 0.2], ["pv-tick2", 0.72, -21, 0.3], ["pv-reverse", 1.0, -22]],
  setup(L) {
    const P = this.params;
    const R = rng(4242);
    const NS = "http://www.w3.org/2000/svg";
    // rough loop: >1 turn, slight spiral, wobbling radius
    const loop = (cx, cy, rx, ry, a0, turns, seed) => { const r = rng(seed); const ph = [r() * 6, r() * 6, r() * 6];
      const N = 90; let d = "";
      for (let i = 0; i <= N; i++) { const u = i / N, a = a0 + u * turns * Math.PI * 2;
        const k = 1 + 0.045 * Math.sin(a * 2 + ph[0]) + 0.03 * Math.sin(a * 3 + ph[1]) - 0.09 * u;
        const x = cx + Math.cos(a) * rx * k, y = cy + Math.sin(a) * ry * k + Math.sin(a * 1 + ph[2]) * 4;
        d += (i ? " L" : "M") + x.toFixed(1) + " " + y.toFixed(1); }
      return d; };
    // arrow: quadratic shaft + two-stroke head
    const arrow = (x0, y0, cx, cy, x1, y1, len = 34) => { const tx = x1 - cx, ty = y1 - cy, tl = Math.hypot(tx, ty), ux = tx / tl, uy = ty / tl;
      const h = (s) => { const c = Math.cos(s), sn = Math.sin(s); const vx = -(ux * c - uy * sn), vy = -(ux * sn + uy * c); return `M${x1} ${y1} L${(x1 + vx * len).toFixed(1)} ${(y1 + vy * len).toFixed(1)}`; };
      return { shaft: `M${x0} ${y0} Q${cx} ${cy} ${x1} ${y1}`, head: h(0.5) + " " + h(-0.5) }; };
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("width", 1080); svg.setAttribute("height", 1920); svg.setAttribute("viewBox", "0 0 1080 1920");
    svg.style.cssText = "position:absolute;left:0;top:0;overflow:visible;filter:drop-shadow(0 3px 6px rgba(0,0,0,.45));";
    L.OV.appendChild(svg);
    const gHead = document.createElementNS(NS, "g"); svg.appendChild(gHead);
    const gBody = document.createElementNS(NS, "g"); svg.appendChild(gBody);
    const mk = (g, d, col, w) => { const p = document.createElementNS(NS, "path"); p.setAttribute("d", d); p.setAttribute("fill", "none");
      p.setAttribute("stroke", col); p.setAttribute("stroke-width", w); p.setAttribute("stroke-linecap", "round"); p.setAttribute("stroke-linejoin", "round");
      p.setAttribute("pathLength", "1"); p.setAttribute("stroke-dasharray", "1 1.2"); p.setAttribute("stroke-dashoffset", "1"); g.appendChild(p); return p; };
    // reference geometry from frame ~150 (head [553, 356, 83, 566]); the head group follows the track
    const G = [550, 467];
    const c1 = mk(gHead, loop(G[0], G[1], 132, 58, -2.6, 1.13, 11), "#FF5A1F", 7);
    const a1 = arrow(768, 422, 768, 482, 700, 478, 30);
    const s1 = mk(gHead, a1.shaft, "#F2EDE3", 5), h1 = mk(gHead, a1.head, "#F2EDE3", 5);
    const CH = [680, 1282];
    const c2 = mk(gBody, loop(CH[0], CH[1], 92, 100, -1.9, 1.1, 23), "#F2EDE3", 5.5);
    const a2 = arrow(740, 1470, 700, 1440, 700, 1396);
    const s2 = mk(gBody, a2.shaft, "#F2EDE3", 5), h2 = mk(gBody, a2.head, "#F2EDE3", 5);
    // handwritten notes
    const note = (x, y, t, rot) => { const n = el("div", "abs", L.OV);
      n.style.cssText = `left:${x}px;top:${y}px;font:400 76px/1 Hand;color:var(--ivory);white-space:nowrap;transform-origin:0 50%;text-shadow:0 3px 10px rgba(0,0,0,.5);`;
      n.dataset.rot = rot; n.textContent = t; return n; };
    const n1 = note(668, 340, String(P.note1), -5);
    const n2 = note(650, 1474, String(P.note2), -4);
    // longer notes shrink to fit the frame (factor is exactly 1 for the defaults); measured per frame since fonts load after setup
    const cv = document.createElement("canvas").getContext("2d"); cv.font = "400 76px Hand";
    const fit = (n, t, def, maxW) => { const w = cv.measureText(t).width, lim = Math.max(maxW, cv.measureText(def).width);
      n.style.fontSize = w <= lim ? "76px" : (76 * lim / w).toFixed(2) + "px"; };
    const fitAll = () => { cv.font = "400 76px Hand"; fit(n1, String(P.note1), "the shades", 340); fit(n2, String(P.note2), "real silver", 370); };
    return { svg, gHead, gBody, c1, s1, h1, c2, s2, h2, n1, n2, G, fitAll };
  },
  frame(k, L, s) {
    s.fitAll();
    const lt = k.lt, [hx, ht, hw, chin] = k.head;
    // head group follows the head (reference head at frame ~150)
    const dx = hx - 553, dy = ht - 356;
    s.gHead.setAttribute("transform", `translate(${dx.toFixed(1)} ${dy.toFixed(1)})`);
    const ret = k.out(0.18, ioCubic);             // ink retracts at the end
    const draw = (p, t0, d, e = ioCubic) => { const v = e(clamp((lt - t0) / d));
      // draw on: offset 1 -> 0; retract: dash slides off the start
      p.setAttribute("stroke-dashoffset", (ret > 0 ? -ret * 1.1 : (1 - v) * 1.05).toFixed(4));
      p.style.opacity = v > 0 || ret > 0 ? "1" : "0"; };
    draw(s.c1, 0.07, 0.3, oCubic);
    draw(s.s1, 0.3, 0.14); draw(s.h1, 0.42, 0.08, oCubic);
    draw(s.c2, 0.42, 0.28, oCubic);
    draw(s.s2, 0.62, 0.12); draw(s.h2, 0.72, 0.08, oCubic);
    // notes write on left to right
    const wr = (n, t0, d, ox, oy) => { const v = clamp((lt - t0) / d);
      n.style.clipPath = `inset(-20px ${((1 - ioSine(v)) * 100).toFixed(2)}% -20px -20px)`;
      const r = +n.dataset.rot;
      n.style.transform = `translate(${ox.toFixed(1)}px,${oy.toFixed(1)}px) rotate(${r}deg)`;
      n.style.opacity = (v > 0 ? 1 - ret : 0).toFixed(3);
      n.style.filter = ret > 0 ? `blur(${(ret * 6).toFixed(2)}px)` : "none"; };
    wr(s.n1, 0.2, 0.3, dx, dy);
    wr(s.n2, 0.56, 0.3, 0, 0);
  },
});
