// Ink Bleed Type: ink drops land on the backdrop and spread into a big serif word with fibrous, wet, bleeding edges and
// a soft halo, then the ink "dries": edges tighten into crisp type; on exit it dissolves back into the paper.
FX.def("sc_ink-bleed-type", {
  name: "Ink Bleed Type", cat: "text",
  desc: "Ink drops land on the backdrop and bleed outward like wet ink on paper, spreading into a big serif word with fibrous edges and a soft wet halo, before the ink dries and tightens into crisp, sharp type, then dissolves away.",
  use: "Poetic or emotional keywords, brand words, chapter titles; anything that should feel handmade and analogue.",
  needs: [],
  params: { word: "Timeless" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop3", 0.0, -20, -0.3], ["pv-glow", 0.06, -19], ["pv-shimmer", 0.2, -22, 0.2], ["pv-glass", 0.56, -21], ["pv-reverse", 0.94, -21]],
  setup(L) {
    const P = this.params, id = "sc_inkb";
    const NS = "http://www.w3.org/2000/svg";
    const wrap = el("div", "abs", L.OV);
    wrap.style.cssText = "left:0;top:0;width:1080px;height:700px;";
    wrap.innerHTML = `<svg xmlns="${NS}" width="1080" height="700" style="position:absolute;left:0;top:0;overflow:visible">
      <defs>
        <filter id="${id}f" x="-20%" y="-40%" width="140%" height="180%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035 0.05" numOctaves="3" seed="11" result="n"/>
          <feDisplacementMap class="dm" in="SourceGraphic" in2="n" scale="20" xChannelSelector="R" yChannelSelector="G" result="d"/>
          <feGaussianBlur class="gb" in="d" stdDeviation="8" result="h"/>
          <feComponentTransfer in="h" result="h2"><feFuncA class="ha" type="linear" slope=".45"/></feComponentTransfer>
          <feMerge><feMergeNode in="h2"/><feMergeNode in="d"/></feMerge>
        </filter>
        <filter id="${id}m" x="-30%" y="-30%" width="160%" height="160%">
          <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="4" result="n"/>
          <feDisplacementMap in="SourceGraphic" in2="n" scale="70" xChannelSelector="R" yChannelSelector="G"/>
        </filter>
        <radialGradient id="${id}g"><stop offset="0.7" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
        <mask id="${id}k" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="700"><g class="drops" filter="url(#${id}m)"></g></mask>
      </defs>
      <g class="ink" filter="url(#${id}f)">
        <g mask="url(#${id}k)">
          <text x="74" y="500" text-anchor="start" font-family="Serif" font-style="italic" font-size="168" letter-spacing="-2" fill="#121820">${P.word}<tspan fill="#B8703F">.</tspan></text>
        </g>
      </g>
    </svg>`;
    const drops = wrap.querySelector(".drops");
    const r = rng(303), D = [];
    for (let i = 0; i < 9; i++) { const c = document.createElementNS(NS, "circle"); c.setAttribute("cx", (90 + i * 70 + (r() - .5) * 40).toFixed(0)); c.setAttribute("cy", (450 + (r() - .5) * 60).toFixed(0));
      c.setAttribute("fill", `url(#${id}g)`); c.setAttribute("r", 0); drops.appendChild(c); D.push({ c, t: 0.02 + r() * 0.22, s: 0.8 + r() * 0.5 }); }
    const sub = el("div", "abs", L.OV);
    sub.style.cssText = "left:84px;top:528px;white-space:nowrap;font:500 22px var(--mono);letter-spacing:.3em;color:rgba(18,24,32,.7)";
    sub.textContent = "INDIA INK · ON PAPER";
    return { wrap, D, dm: wrap.querySelector(".dm"), gb: wrap.querySelector(".gb"), ha: wrap.querySelector(".ha"), ink: wrap.querySelector(".ink"), sub };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    // drops spread
    s.D.forEach(o => { const p = clamp((lt - o.t) / 0.5); s.D && o.c.setAttribute("r", (230 * o.s * oCubic(p)).toFixed(1)); });
    // drying: displacement + halo shrink to crisp
    const dry = ioCubic(clamp((lt - 0.3) / 0.42));
    const ex = clamp((lt - (d - 0.2)) / 0.2), exE = iCubic(ex);
    const disp = lerp(26, 0.0, dry) + exE * 30;
    s.dm.setAttribute("scale", disp.toFixed(2));
    s.gb.setAttribute("stdDeviation", (lerp(10, 0.01, dry) + exE * 14).toFixed(2));
    s.ha.setAttribute("slope", (lerp(0.55, 0, dry) + exE * 0.4).toFixed(3));
    s.ink.style.opacity = (1 - exE).toFixed(3);
    const sa = oCubic(clamp((lt - 0.62) / 0.2)) * (1 - exE);
    fx(s.sub, sa, 0, `translateY(${((1 - sa) * 10).toFixed(1)}px)`);
  },
});
