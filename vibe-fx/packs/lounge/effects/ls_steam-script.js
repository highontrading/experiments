// Steam Script: a curl of steam rises from the little stoneware cup on the book stack, catches the lamp light and writes a
// word in wispy script across the gallery wall; the letters keep drifting upward and dissipate.
FX.def("ls_steam-script", {
  name: "Steam Script", cat: "text",
  desc: "A curl of steam rises from a little cup on the sideboard, catches the warm lamp light and writes a word in wispy script across the wall, the letters drifting, curling and dissolving into air.",
  use: "Calm, sensory or cosy words (unwind, slow, breathe, coffee, ritual): mornings, routines, food and lifestyle moments.",
  needs: ["cut"],
  params: { word: "unwind" },
  pre: 0.0, post: 0.1,
  sfx: [["pv-pad", 0.0, -23, -0.5], ["pv-whoosh", 0.06, -24, -0.5], ["pv-shimmer", 0.2, -22, -0.4], ["pv-reverse", 0.74, -24, -0.4]],
  setup(L) {
    const P = this.params, NS = "http://www.w3.org/2000/svg";
    const CX = 300, CY = 560;
    const v = document.createElementNS(NS, "svg"); v.setAttribute("width", "1080"); v.setAttribute("height", "1920");
    v.style.cssText = "position:absolute;left:0;top:0;overflow:visible;mix-blend-mode:screen";
    v.innerHTML = `<defs>
      <filter id="lsSsF" x="0" y="300" width="800" height="500" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.018 0.03" numOctaves="3" seed="12" result="n0"/>
        <feOffset class="off" in="n0" dx="0" dy="0" result="n"/>
        <feDisplacementMap class="dm" in="SourceGraphic" in2="n" scale="10" xChannelSelector="R" yChannelSelector="G" result="d"/>
        <feGaussianBlur class="bl" in="d" stdDeviation="1.2" result="b"/>
        <feGaussianBlur in="d" stdDeviation="9" result="glow"/>
        <feGaussianBlur in="d" stdDeviation="2.5 14" result="t0"/><feOffset in="t0" dy="-22" result="t1"/>
        <feComponentTransfer in="t1" result="trail"><feFuncA type="linear" slope=".75"/></feComponentTransfer>
        <feMerge><feMergeNode in="glow"/><feMergeNode in="trail"/><feMergeNode in="b"/></feMerge>
      </filter>
      <linearGradient id="lsSsG" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="50" y2="0"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>
      <mask id="lsSsM" maskUnits="userSpaceOnUse" x="0" y="300" width="800" height="500"><rect x="0" y="300" width="800" height="500" fill="url(#lsSsG)"/></mask></defs>
      <g mask="url(#lsSsM)"><g class="wd" filter="url(#lsSsF)">
        <text x="${CX}" y="${CY}" text-anchor="middle" dominant-baseline="central" font-family="Serif" font-style="italic" font-size="138" fill="#FFF1DC" fill-opacity=".62">${P.word}</text>
      </g></g>`;
    L.IB.appendChild(v);
    const cv = el("canvas", "", L.IB); cv.width = 1080; cv.height = 1920; cv.style.mixBlendMode = "screen";
    const r = rng(808), puffs = [];
    for (let i = 0; i < 90; i++) puffs.push({ u: r(), j: (r() - 0.5), sz: 10 + r() * 22, ph: r() * 6.28, sp: 0.6 + r() * 0.8 });
    const q = (c) => v.querySelector(c);
    return { v, CX, CY, cv, g: cv.getContext("2d"), puffs, off: q(".off"), dm: q(".dm"), bl: q(".bl"), gr: q("#lsSsG"), wd: q(".wd") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, g = s.g;
    L.cut(true);
    // writing front sweeps the word left to right
    const w = ioCubic(clamp((lt - 0.16) / 0.5));
    const X0 = 90, X1 = 560, fxp = lerp(X0, X1, w);
    s.gr.setAttribute("x1", (fxp - 46).toFixed(1)); s.gr.setAttribute("x2", (fxp + 4).toFixed(1));
    // the vapour keeps moving up through the letters; at the end it unravels
    const dis = ioCubic(clamp((lt - (d - 0.42)) / 0.4));
    s.off.setAttribute("dy", (-lt * 70).toFixed(1));
    s.dm.setAttribute("scale", (17 + dis * 70 + Math.sin(lt * 4) * 2).toFixed(1));
    s.bl.setAttribute("stdDeviation", (1.1 + dis * 5).toFixed(2));
    s.v.style.opacity = (clamp((lt - 0.12) / 0.1) * (1 - dis)).toFixed(3);
    s.wd.setAttribute("transform", `translate(0 ${(-lt * 18 - dis * 40).toFixed(1)})`);
    // the plume: from the cup, curling up to the writing front
    g.clearRect(0, 0, 1080, 1920);
    const SX = 338, SY = 806;
    const pa = clamp(lt / 0.2) * (1 - clamp((lt - 0.62) / 0.4));
    if (pa > 0.005) {
      g.filter = "blur(4px)";
      const tx = fxp, ty = s.CY + 30 - lt * 18;
      s.puffs.forEach((p) => {
        // position along a curling path cup -> front, flowing upward
        const u = (p.u + lt * p.sp * 0.9) % 1;
        const bx = lerp(SX, tx, u * u), by = lerp(SY, ty, u);
        const curl = Math.sin(u * 7 + lt * 3 + p.ph) * (12 + 40 * u);
        const x = bx + curl + p.j * 30 * u, y = by + p.j * 10;
        const a = pa * Math.sin(Math.PI * u) * 0.3;
        const rr = p.sz * (0.5 + u);
        const gr = g.createRadialGradient(x, y, 0, x, y, rr);
        gr.addColorStop(0, `rgba(255,236,205,${a.toFixed(3)})`); gr.addColorStop(1, "rgba(255,236,205,0)");
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill();
      });
      g.filter = "none";
    }
  },
});
