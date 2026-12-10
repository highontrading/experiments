// Side Table: a small mid-century walnut side table draws itself in line by line just behind the chair, fills with walnut,
// a bone ceramic cup (copper band) lands on it and soft steam curls up from the cup.
FX.def("sc_side-table", {
  name: "Side Table", cat: "decor",
  desc: "A small mid-century walnut side table sketches itself in behind his chair, fills with real walnut tones, then a ceramic cup lands on it and soft steam curls up into the light.",
  use: "Coffee, morning routines, slow living, cosy interiors or any calm beat that needs a little lived-in detail.",
  needs: ["cut"],
  params: {},
  pre: 0.02, post: 0.1,
  sfx: [["pv-typing", 0.0, -24, 0.6], ["pv-glow", 0.24, -22, 0.6], ["pv-pop", 0.46, -18, 0.6], ["pv-tick", 0.5, -22, 0.6], ["pv-shimmer", 0.6, -24, 0.6], ["pv-reverse", 0.96, -21, 0.5]],
  setup(L) {
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("width", "1080"); svg.setAttribute("height", "1920"); svg.setAttribute("viewBox", "0 0 1080 1920");
    svg.style.cssText = "position:absolute;left:0;top:0;overflow:visible;";
    const CX = 884, TY = 1150;
    svg.innerHTML = `<defs>
        <linearGradient id="scStTop" x1="0" x2="1"><stop offset="0" stop-color="#9A6640"/><stop offset=".5" stop-color="#7E4D2C"/><stop offset="1" stop-color="#5A341F"/></linearGradient>
        <linearGradient id="scStEdge" x1="0" x2="1"><stop offset="0" stop-color="#7A4A2B"/><stop offset=".6" stop-color="#55311C"/><stop offset="1" stop-color="#3C2214"/></linearGradient>
        <linearGradient id="scStLeg" x1="0" x2="1"><stop offset="0" stop-color="#8A5734"/><stop offset="1" stop-color="#4A2A18"/></linearGradient>
        <linearGradient id="scStCup" x1="0" x2="1"><stop offset="0" stop-color="#FBFAF6"/><stop offset=".55" stop-color="#E7E6E0"/><stop offset="1" stop-color="#BFC4C2"/></linearGradient>
        <filter id="scStBlur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter></defs>
      <ellipse class="sh" cx="${CX + 14}" cy="1454" rx="96" ry="14" fill="rgba(38,56,70,.4)" filter="url(#scStBlur)"/>
      <g class="fill">
        <path d="M ${CX - 46} ${TY + 18} L ${CX - 72} 1452 L ${CX - 62} 1452 L ${CX - 34} ${TY + 18} Z" fill="url(#scStLeg)"/>
        <path d="M ${CX + 2} ${TY + 18} L ${CX + 6} 1430 L ${CX + 14} 1430 L ${CX + 14} ${TY + 18} Z" fill="#4A2A18"/>
        <path d="M ${CX + 40} ${TY + 18} L ${CX + 70} 1454 L ${CX + 80} 1454 L ${CX + 52} ${TY + 18} Z" fill="url(#scStLeg)"/>
        <path d="M ${CX - 86} ${TY} L ${CX - 86} ${TY + 14} A 86 17 0 0 0 ${CX + 86} ${TY + 14} L ${CX + 86} ${TY} Z" fill="url(#scStEdge)"/>
        <ellipse cx="${CX}" cy="${TY}" rx="86" ry="17" fill="url(#scStTop)"/>
        <ellipse cx="${CX - 10}" cy="${TY - 3}" rx="60" ry="9" fill="rgba(255,220,186,.14)"/>
      </g>
      <g class="ln" fill="none" stroke="var(--ink)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <path class="s" d="M ${CX - 86} ${TY} A 86 17 0 1 1 ${CX + 86} ${TY} A 86 17 0 1 1 ${CX - 86} ${TY}"/>
        <path class="s" d="M ${CX - 86} ${TY} L ${CX - 86} ${TY + 14} A 86 17 0 0 0 ${CX + 86} ${TY + 14} L ${CX + 86} ${TY}"/>
        <path class="s" d="M ${CX - 40} ${TY + 30} L ${CX - 67} 1452"/>
        <path class="s" d="M ${CX + 46} ${TY + 30} L ${CX + 75} 1454"/>
        <path class="s" d="M ${CX + 8} ${TY + 31} L ${CX + 10} 1430"/>
      </g>
      <g class="cup">
        <ellipse cx="${CX + 4}" cy="${TY - 4}" rx="38" ry="7" fill="#D9DCD8"/>
        <path d="M ${CX - 18} ${TY - 52} L ${CX + 26} ${TY - 52} L ${CX + 22} ${TY - 10} Q ${CX + 4} ${TY - 2} ${CX - 14} ${TY - 10} Z" fill="url(#scStCup)"/>
        <path d="M ${CX + 24} ${TY - 44} q 18 2 14 16 q -3 9 -16 8" fill="none" stroke="#D2D5D1" stroke-width="5"/>
        <path d="M ${CX - 17} ${TY - 40} L ${CX + 25} ${TY - 40}" stroke="var(--copper)" stroke-width="4"/>
        <ellipse cx="${CX + 4}" cy="${TY - 52}" rx="22" ry="4.5" fill="#4A2E1D"/>
      </g>`;
    L.IB.appendChild(svg);
    const strokes = [...svg.querySelectorAll(".s")];
    strokes.forEach(p => { const l = p.getTotalLength(); p.dataset.len = l; p.style.strokeDasharray = `${l} ${l}`; });
    return { svg, strokes, fill: svg.querySelector(".fill"), ln: svg.querySelector(".ln"), cup: svg.querySelector(".cup"), sh: svg.querySelector(".sh"), CX, TY };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.cut(true);
    const ex = ioCubic(clamp((lt - (d - 0.2)) / 0.2));
    s.svg.style.opacity = (1 - ex).toFixed(3);
    s.svg.style.transform = `translateY(${(ex * 30).toFixed(1)}px)`;
    s.strokes.forEach((p, i) => { const e = ioCubic(clamp((lt - i * 0.05) / 0.28)); p.style.strokeDashoffset = (+p.dataset.len * (1 - e)).toFixed(1); });
    const fp = oCubic(clamp((lt - 0.22) / 0.26));
    s.fill.style.opacity = fp.toFixed(3);
    s.ln.style.opacity = (1 - 0.85 * fp).toFixed(3);
    s.sh.style.opacity = fp.toFixed(3);
    const cp = spring(lt - 0.44, 0.45, 20);
    s.cup.style.opacity = clamp((lt - 0.44) / 0.05).toFixed(3);
    s.cup.style.transform = `translateY(${((1 - cp) * -110).toFixed(1)}px)`;
    // steam: soft curling wisps rising from the cup
    const st = clamp((lt - 0.56) / 0.2) * (1 - ex);
    if (st > 0) {
      const g = L.cb; g.save(); g.filter = "blur(5px)"; g.lineCap = "round";
      for (let w = 0; w < 3; w++) {
        g.beginPath();
        const x0 = s.CX + 4 + (w - 1) * 9, y0 = s.TY - 58, ph = lt * 5 + w * 2.1;
        for (let j = 0; j <= 24; j++) { const u = j / 24, y = y0 - u * 210 * (0.6 + 0.4 * st), x = x0 + Math.sin(u * 5 + ph) * (6 + u * 22) + u * 10;
          j ? g.lineTo(x, y) : g.moveTo(x, y); }
        const gr = g.createLinearGradient(0, y0, 0, y0 - 220);
        gr.addColorStop(0, `rgba(255,255,255,${(0.75 * st).toFixed(3)})`); gr.addColorStop(1, "rgba(255,255,255,0)");
        g.strokeStyle = gr; g.lineWidth = 9 - w * 2; g.stroke();
      }
      g.restore(); g.filter = "none";
    }
  },
});
