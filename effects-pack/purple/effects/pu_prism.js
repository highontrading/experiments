// Prism: a floating glass prism catches a beam of studio light and disperses him into three spectral ghosts beside him.
FX.def("pu_prism", {
  name: "Prism", cat: "camera",
  desc: "A crystal prism floats in beside him, a pearl beam strikes it and fans out into lilac, pearl and saffron bands, and his body refracts into three spectral ghosts that slide out behind him.",
  use: "Ideas splitting into options, 'different sides of me', or any beat about perspective and range.",
  needs: ["cut"],
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -17, -0.4], ["pv-glass", 0.16, -14, -0.4], ["pv-shimmer", 0.3, -17, 0.3], ["pv-reverse", 0.9, -19]],
  setup(L) {
    const NS = "http://www.w3.org/2000/svg";
    const svg = el("div", "abs", L.IB); svg.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    svg.innerHTML = `<svg width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;left:0;top:0;overflow:visible">
      <defs>
        <linearGradient id="prBeam" x1="0" x2="1"><stop offset="0" stop-color="#F5F1FA" stop-opacity="0"/><stop offset=".35" stop-color="#F5F1FA" stop-opacity=".55"/><stop offset="1" stop-color="#FFFFFF" stop-opacity=".95"/></linearGradient>
        <linearGradient id="prB0" x1="0" x2="1"><stop offset="0" stop-color="#B9A8F2" stop-opacity=".9"/><stop offset="1" stop-color="#B9A8F2" stop-opacity="0"/></linearGradient>
        <linearGradient id="prB1" x1="0" x2="1"><stop offset="0" stop-color="#F5F1FA" stop-opacity=".8"/><stop offset="1" stop-color="#F5F1FA" stop-opacity="0"/></linearGradient>
        <linearGradient id="prB2" x1="0" x2="1"><stop offset="0" stop-color="#FFB547" stop-opacity=".95"/><stop offset="1" stop-color="#FFB547" stop-opacity="0"/></linearGradient>
        <linearGradient id="prGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F5F1FA" stop-opacity=".42"/><stop offset=".5" stop-color="#B9A8F2" stop-opacity=".2"/><stop offset="1" stop-color="#F5F1FA" stop-opacity=".32"/></linearGradient>
        <linearGradient id="prFace" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".35"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>
        <filter id="prSoft" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
        <filter id="prGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
      </defs>
      <g class="fan" filter="url(#prSoft)" style="mix-blend-mode:screen">
        <polygon class="b0" fill="url(#prB0)"/><polygon class="b1" fill="url(#prB1)"/><polygon class="b2" fill="url(#prB2)"/>
      </g>
      <g class="beam"><rect class="bm" height="5" fill="url(#prBeam)" filter="url(#prGlow)"/><rect class="bm2" height="2" fill="url(#prBeam)"/></g>
      <g class="prism">
        <ellipse class="pshadow" cx="0" cy="130" rx="80" ry="10" fill="rgba(8,4,28,.22)" filter="url(#prSoft)"/>
        <polygon points="0,-120 104,60 -104,60" fill="url(#prGlass)" stroke="rgba(245,241,250,.9)" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="0,-120 30,60 -104,60" fill="url(#prFace)" opacity=".55"/>
        <line x1="0" y1="-120" x2="30" y2="60" stroke="rgba(245,241,250,.45)" stroke-width="1.4"/>
        <polygon points="0,-120 104,60 30,60" fill="rgba(13,10,28,.18)"/>
        <circle cx="-4" cy="-104" r="3.2" fill="#FFFFFF" filter="url(#prGlow)"/>
      </g>
    </svg>`;
    const q = (c) => svg.querySelector(c);
    const ghosts = [0, 1, 2].map(i => { const d = el("div", "abs", L.IB);
      d.style.cssText = "left:0;top:0;width:1080px;height:1920px;mix-blend-mode:screen;isolation:isolate;";
      d.innerHTML = `<div class="person" style="filter:grayscale(1) contrast(1.25) brightness(1.05)"></div><div class="tn" style="position:absolute;inset:0;mix-blend-mode:multiply;-webkit-mask-size:100% 100%;mask-size:100% 100%"></div>`;
      return d; });
    ghosts.reverse().forEach(d => L.IB.appendChild(d)); ghosts.reverse();
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:72px;top:1462px;font:500 22px var(--mono);letter-spacing:.2em;text-transform:uppercase;color:var(--bone);white-space:nowrap;display:flex;gap:22px;align-items:center";
    lab.innerHTML = `<span>Dispersion</span><span style="color:#B9A8F2;text-transform:none">λ 450</span><span style="color:#F5F1FA;text-transform:none">λ 550</span><span style="color:#FFB547;text-transform:none">λ 590</span>`;
    return { svg, prism: q(".prism"), beam: q(".beam"), bm: q(".bm"), bm2: q(".bm2"), fan: q(".fan"), b: [q(".b0"), q(".b1"), q(".b2")], ghosts, lab };
  },
  frame(k, L, s) {
    L.cut(true);
    const ex = k.out(0.2, iCubic);
    // camera: a slow push and drift toward the prism side
    const cp = ioSine(clamp(k.lt / k.d));
    L.cam({ s: 1 + 0.035 * Math.sin(Math.PI * cp), x: 12 * Math.sin(Math.PI * cp) });
    // prism: springs in from above, tilting, then floats
    const px = 190, py0 = 700;
    const sp = spring(k.lt - 0.0, 0.55, 15);
    const rot = (1 - sp) * -38 + 4 * Math.sin(k.lt * 3.4) + ex * 24;
    const py = py0 + (1 - sp) * -260 + 8 * Math.sin(k.lt * 4) + ex * 60;
    const psc = 1.25 * (0.6 + 0.4 * clamp(sp)) * (1 - 0.3 * ex);
    s.prism.setAttribute("transform", `translate(${px},${py.toFixed(1)}) rotate(${rot.toFixed(2)}) scale(${psc.toFixed(3)})`);
    s.prism.style.opacity = (clamp(k.lt / 0.08) * (1 - ex)).toFixed(3);
    s.prism.style.filter = ex > 0.01 ? `blur(${(ex * 8).toFixed(1)}px)` : "none";
    // incoming beam from the left edge to the prism's left face
    const bp = oExpo(clamp((k.lt - 0.12) / 0.2));
    const hitX = px - 65, hitY = py - 4;
    const bw = Math.max(0, hitX * bp);
    [s.bm, s.bm2].forEach((r, i) => { r.setAttribute("x", (hitX - bw).toFixed(1)); r.setAttribute("width", bw.toFixed(1));
      r.setAttribute("y", (hitY - (i ? 1 : 2.5)).toFixed(1)); });
    s.beam.style.opacity = (1 - ex).toFixed(3);
    // dispersed fan: three wedges opening from the right face toward him and beyond
    const fp = oQuint(clamp((k.lt - 0.26) / 0.34)) * (1 - ex);
    const ox = px + 40, oy = py + 6, len = 1000 * fp;
    const tilt = 0.06 * Math.sin(k.lt * 3.4);
    [[-0.09, -0.01], [-0.01, 0.07], [0.07, 0.15]].forEach(([a0, a1], i) => {
      const A0 = a0 * fp + 0.12 + tilt, A1 = a1 * fp + 0.12 + tilt + 0.006;
      const p = [[ox, oy], [ox + Math.cos(A0) * len, oy + Math.sin(A0) * len], [ox + Math.cos(A1) * len, oy + Math.sin(A1) * len]];
      s.b[i].setAttribute("points", p.map(v => v.map(n => n.toFixed(1)).join(",")).join(" "));
    });
    s.fan.style.opacity = (1 * fp).toFixed(3);
    // spectral ghosts of him: masked silhouettes tinted lilac / pearl / saffron, sliding out to the right
    const cu = L.cutUrl(k.ft); L.need(cu);
    const tints = [["#B9A8F2", "#8C78F0"], ["#DCD3F0", "#B9A8F2"], ["#FFB547", "#FF9F2E"]];
    s.ghosts.forEach((g, i) => {
      const gs = spring(k.lt - 0.34 - i * 0.05, 0.62, 13) * (1 - ex);
      const off = (70 + i * 78) * gs;
      L.person(g.firstChild, k.ft);
      const tn = g.lastChild; tn.style.webkitMaskImage = tn.style.maskImage = `url("${cu}")`;
      tn.style.background = `linear-gradient(180deg, ${tints[i][0]} 0%, ${tints[i][1]} 100%)`;
      g.style.transform = `translate(${off.toFixed(1)}px, ${(-off * 0.06).toFixed(1)}px)`;
      g.style.opacity = (clamp(gs * 1.4) * [0.72, 0.5, 0.62][i]).toFixed(3);
      g.style.filter = `blur(${(1.2 + i * 1.4 + (1 - clamp(gs)) * 8).toFixed(1)}px)`;
    });
    const la = k.env(0.3, 0.18);
    fx(s.lab, la, 0, `translateY(${((1 - k.inn(0.4, oExpo)) * 18).toFixed(1)}px)`);
  },
});
