// Watercolour: a pigment bloom spreads out from his chest and repaints him and the chair as a soft watercolour wash
// (flat transparent washes, darker pooled edges, granulation, bleeding halo, paper tooth), with a painted floor shadow;
// then the bloom recedes and the video returns. All an SVG filter chain on the live cut-out.
FX.def("sc_watercolour", {
  name: "Watercolour", cat: "person",
  desc: "A wet bloom spreads from his chest and repaints him and the walnut chair as a soft watercolour: transparent washes, pigment pooling at the edges, granulation, a bleeding halo on cold-press paper and a painted floor shadow, before the bloom recedes to video.",
  use: "Turn the speaker into art for a softer, crafted or nostalgic moment, or as a signature style beat in a creative reel.",
  needs: ["cut", "plate"],
  params: {},
  pre: 0.02, post: 0.1,
  sfx: [["pv-glow", 0.0, -18, 0], ["pv-shimmer", 0.05, -21, 0.2], ["bubble", 0.1, -26, -0.2], ["pv-pad", 0.3, -24, 0], ["pv-reverse", 1.12, -19, 0]],
  setup(L) {
    const NS = "http://www.w3.org/2000/svg";
    const defs = document.createElementNS(NS, "svg");
    defs.setAttribute("width", "0"); defs.setAttribute("height", "0"); defs.style.position = "absolute";
    defs.innerHTML = `<defs>
      <filter id="scWcF" x="-6%" y="-6%" width="112%" height="112%" color-interpolation-filters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="3" seed="7" result="n1"/>
        <feDisplacementMap class="dm" in="SourceGraphic" in2="n1" scale="9" xChannelSelector="R" yChannelSelector="G" result="d"/>
        <feGaussianBlur class="wb1" in="d" stdDeviation="1.6" result="b"/>
        <feMorphology in="b" operator="dilate" radius="3" result="m1"/>
        <feMorphology in="m1" operator="erode" radius="4" result="m2"/>
        <feMorphology in="m2" operator="dilate" radius="1" result="post"/>
        <feGaussianBlur in="post" stdDeviation="6" result="pb"/>
        <feComposite in="post" in2="pb" operator="arithmetic" k1="0" k2="2.6" k3="-1.6" k4="0" result="usm"/>
        <feGaussianBlur in="usm" stdDeviation="1.1" result="soft"/>
        <feColorMatrix in="soft" type="matrix" values="0.66 0.1 0.04 0 0.2  0.06 0.7 0.06 0 0.2  0.04 0.12 0.66 0 0.23  0 0 0 0.92 0" result="wash"/>
        <feTurbulence type="fractalNoise" baseFrequency="0.016" numOctaves="3" seed="21" result="n2"/>
        <feColorMatrix in="n2" type="matrix" values="0.42 0 0 0 0.76  0.42 0 0 0 0.765  0.42 0 0 0 0.77  0 0 0 0 1" result="blot"/>
        <feBlend in="wash" in2="blot" mode="multiply" result="wb0"/>
        <feComposite in="wb0" in2="wash" operator="in" result="wb"/>
        <feGaussianBlur in="d" stdDeviation="4" result="ab"/>
        <feComposite in="d" in2="ab" operator="arithmetic" k1="0" k2="1" k3="-1" k4="0" result="edge0"/>
        <feBlend in="wb" in2="wb" mode="multiply" result="deep"/>
        <feComposite in="deep" in2="edge0" operator="in" result="edge1"/>
        <feColorMatrix in="edge1" type="matrix" values="0.9 0 0 0 0  0 0.92 0 0 0  0 0 0.95 0 0  0 0 0 2.4 0" result="edge"/>
        <feTurbulence type="fractalNoise" baseFrequency="0.32" numOctaves="2" seed="3" result="g"/>
        <feColorMatrix in="g" type="matrix" values="0 0 0 0 0.24  0 0 0 0 0.28  0 0 0 0 0.32  0 0 0 -0.6 0.36" result="gr"/>
        <feComposite in="gr" in2="d" operator="in" result="gran"/>
        <feGaussianBlur in="d" stdDeviation="12" result="halo0"/>
        <feDisplacementMap in="halo0" in2="n1" scale="34" xChannelSelector="G" yChannelSelector="R" result="halo1"/>
        <feColorMatrix in="halo1" type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.54  0 0 0 0 0.6  0 0 0 0.2 0" result="halo"/>
        <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="4" seed="11" result="pt"/>
        <feDiffuseLighting in="pt" lighting-color="#ffffff" surfaceScale="1.8" result="pl"><feDistantLight azimuth="210" elevation="56"/></feDiffuseLighting>
        <feColorMatrix in="pl" type="matrix" values="0.17 0.17 0.17 0 0.49  0.17 0.17 0.17 0 0.49  0.17 0.17 0.17 0 0.49  0 0 0 0 1" result="pt2"/>
        <feMerge result="paint"><feMergeNode in="wb"/><feMergeNode in="edge"/></feMerge>
        <feBlend in="paint" in2="pt2" mode="multiply" result="pp0"/>
        <feComposite in="pp0" in2="paint" operator="in" result="pp"/>
        <feMerge><feMergeNode in="halo"/><feMergeNode in="pp"/></feMerge>
      </filter>
      <filter id="scWcW" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.006" numOctaves="3" seed="44" result="n"/>
        <feDisplacementMap in="SourceGraphic" in2="n" scale="90" xChannelSelector="R" yChannelSelector="G" result="d"/>
        <feGaussianBlur class="wb2" in="d" stdDeviation="14" result="b"/>
        <feGaussianBlur in="b" stdDeviation="9" result="bb"/>
        <feComposite in="b" in2="bb" operator="arithmetic" k1="0" k2="1" k3="-1" k4="0" result="rim0"/>
        <feColorMatrix in="rim0" type="matrix" values="0 0 0 0 0.34  0 0 0 0 0.42  0 0 0 0 0.49  0 0 0 2.2 0" result="rim"/>
        <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" seed="9" result="g"/>
        <feColorMatrix in="g" type="matrix" values="0.3 0 0 0 0.78  0.3 0 0 0 0.8  0.3 0 0 0 0.82  0 0 0 0 1" result="gg"/>
        <feBlend in="b" in2="gg" mode="multiply" result="bm"/><feComposite in="bm" in2="b" operator="in" result="wash"/>
        <feMerge><feMergeNode in="wash"/><feMergeNode in="rim"/></feMerge>
      </filter>
      <filter id="scWcP" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="4" seed="11" result="t"/>
        <feDiffuseLighting in="t" lighting-color="#ffffff" surfaceScale="1.6" result="l"><feDistantLight azimuth="210" elevation="58"/></feDiffuseLighting>
        <feColorMatrix in="l" type="matrix" values="0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0 0 0 0 1"/>
      </filter>
      <filter id="scWcS" x="-30%" y="-200%" width="160%" height="500%"><feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="5" result="n"/>
        <feGaussianBlur in="SourceGraphic" stdDeviation="14" result="b"/><feDisplacementMap in="b" in2="n" scale="30" xChannelSelector="R" yChannelSelector="G"/></filter></defs>`;
    L.IB.appendChild(defs);
    const plate = el("div", "abs", L.IB);
    plate.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:#EFF1EE;";
    plate.innerHTML = `<svg width="1080" height="1920" style="position:absolute;left:0;top:0"><defs>
        <radialGradient id="scWcG" cx="54%" cy="44%" r="60%"><stop offset="0" stop-color="#93A9B7" stop-opacity=".62"/><stop offset=".55" stop-color="#A9BCC8" stop-opacity=".5"/><stop offset="1" stop-color="#C3D0D6" stop-opacity=".34"/></radialGradient></defs>
        <g filter="url(#scWcW)"><path d="M 150 520 C 240 380 760 360 930 520 C 1010 760 990 1180 930 1440 C 760 1560 330 1570 170 1450 C 90 1180 80 760 150 520 Z" fill="url(#scWcG)"/></g>
        <g fill="#EFF1EE" opacity=".5" filter="url(#scWcW)"><circle cx="880" cy="700" r="70"/><circle cx="215" cy="980" r="54"/><circle cx="860" cy="1250" r="46"/></g>
        <rect width="1080" height="1920" filter="url(#scWcP)" style="mix-blend-mode:multiply"/></svg>`;
    const shadow = el("div", "abs", L.IB);
    shadow.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    shadow.innerHTML = `<svg width="1080" height="1920" style="position:absolute;left:0;top:0;overflow:visible"><g filter="url(#scWcS)" fill="rgba(60,75,87,.42)">
      <ellipse cx="635" cy="1578" rx="250" ry="26"/><ellipse cx="300" cy="1606" rx="110" ry="16"/></g></svg>`;
    const p = el("div", "person", L.IB);
    p.style.filter = "url(#scWcF)";
    const paper = el("div", "abs", L.IF);
    paper.style.cssText = "left:0;top:0;width:1080px;height:1920px;mix-blend-mode:multiply;";
    paper.innerHTML = `<svg width="1080" height="1920" style="position:absolute;left:0;top:0"><rect width="1080" height="1920" filter="url(#scWcP)"/></svg>`;
    return { plate, shadow, p, paper, dm: defs.querySelector(".dm"), wb1: defs.querySelector(".wb1"), wb2: defs.querySelector(".wb2") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    // bloom radius: grows from his chest, recedes on exit
    const gin = ioCubic(clamp(lt / 0.46)), gout = ioCubic(clamp((lt - (d - 0.3)) / 0.26));
    const R = 1500 * gin;
    const on = R > 2 && gout < 1;
    [s.plate, s.shadow, s.p].forEach(e => vis(e, on)); vis(s.paper, false);
    if (!on) return;
    const [hx, ht, , chin] = k.head, cx = hx - 60, cy = chin + 220;
    const m = `radial-gradient(circle at ${cx.toFixed(0)}px ${cy.toFixed(0)}px, #000 ${Math.max(0, R - 220).toFixed(0)}px, rgba(0,0,0,.5) ${Math.max(1, R - 110).toFixed(0)}px, transparent ${R.toFixed(0)}px)`;
    [s.plate, s.shadow, s.p, s.paper].forEach(e => { e.style.webkitMaskImage = m; e.style.maskImage = m; });
    L.person(s.p);
    // the wet front displaces more, then the wash settles and breathes slightly
    const wet = 1 - clamp((lt - 0.2) / 0.5);
    s.dm.setAttribute("scale", (8 + 16 * wet + 1.5 * Math.sin(lt * 5)).toFixed(2));
    // the paint dries: soft and wet on arrival, crisper by the end of the hold
    const dry = oCubic(clamp((lt - 0.1) / 0.7));
    s.wb1.setAttribute("stdDeviation", lerp(7, 1.6, dry).toFixed(2));
    s.wb2.setAttribute("stdDeviation", lerp(30, 14, dry).toFixed(2));
    s.paper.style.opacity = (0.0 * gin * (1 - gout)).toFixed(3);
    s.shadow.style.opacity = (gin * (1 - gout)).toFixed(3);
    // rinse: the wash lifts off the paper back to video
    s.plate.style.opacity = s.p.style.opacity = (1 - gout).toFixed(3);
  },
});
