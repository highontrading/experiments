// Velvet Wipe: a swath of crushed sage velvet (the sofa's own fabric) sweeps across the frame as a wipe. The nap is a
// lit height field (turbulence + diffuse and specular lighting) so the light crawls across the pile as it travels,
// with piped edges and a soft shadow cast onto the scene.
FX.def("ls_velvet-wipe", {
  name: "Velvet Wipe", cat: "frame",
  desc: "A swath of crushed sage velvet, the sofa's own fabric, sweeps across the whole frame as a wipe, the lamp light crawling over its nap and a piped seam on each edge, then it slides off to reveal the scene.",
  use: "A soft, luxurious transition between beats, topics or outfits, for interiors, fashion and lifestyle edits.",
  needs: [],
  params: {},
  pre: 0.0, post: 0.04,
  sfx: [["pv-whoosh", 0.0, -15, -0.6], ["paper", 0.12, -26, -0.3], ["pv-pad", 0.3, -24, 0], ["pv-swipe", 0.6, -17, 0.5]],
  setup(L) {
    const SW = 2000, SL = 300;     // sheet width, slant of each edge
    const wrap = el("div", "abs", L.TOP);
    wrap.style.cssText = `left:0;top:0;width:${SW}px;height:1920px;filter:drop-shadow(0 0 46px rgba(18,9,3,.7));`;
    const poly = `${SL},0 ${SW},0 ${SW - SL},1920 0,1920`;
    wrap.innerHTML = `<svg width="${SW}" height="1920" style="position:absolute;left:0;top:0;overflow:visible">
      <defs>
        <filter id="lsVwV" filterUnits="userSpaceOnUse" x="0" y="0" width="${SW}" height="1920" color-interpolation-filters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.0026 0.0062" numOctaves="4" seed="8" result="h"/>
          <feDiffuseLighting in="h" surfaceScale="8" diffuseConstant="1.05" lighting-color="#E6EDD2" result="dif"><feDistantLight class="dl" azimuth="230" elevation="40"/></feDiffuseLighting>
          <feSpecularLighting in="h" surfaceScale="8" specularConstant="0.95" specularExponent="9" lighting-color="#F1F4DE" result="spe"><fePointLight class="pl" x="900" y="400" z="420"/></feSpecularLighting>
          <feFlood flood-color="#7E9163" result="base"/>
          <feBlend in="dif" in2="base" mode="multiply" result="b1"/>
          <feComposite in="spe" in2="b1" operator="arithmetic" k1="0" k2="0.42" k3="1" k4="0" result="b2"/>
          <feTurbulence type="fractalNoise" baseFrequency="0.05 0.9" numOctaves="2" seed="3" result="fine"/>
          <feColorMatrix in="fine" type="matrix" values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 1" result="mid"/>
          <feComposite in="fine" in2="mid" operator="arithmetic" k2=".22" k3=".78" result="fg"/>
          <feBlend in="fg" in2="b2" mode="overlay" result="b3"/>
          <feComposite in="b3" in2="SourceAlpha" operator="in"/>
        </filter>
        <linearGradient id="lsVwShade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#120D09" stop-opacity=".55"/><stop offset=".12" stop-color="#120D09" stop-opacity="0"/>
          <stop offset=".88" stop-color="#120D09" stop-opacity="0"/><stop offset="1" stop-color="#120D09" stop-opacity=".55"/></linearGradient>
        <linearGradient id="lsVwV2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE2B8" stop-opacity=".16"/><stop offset=".5" stop-color="#FFE2B8" stop-opacity="0"/><stop offset="1" stop-color="#120D09" stop-opacity=".35"/></linearGradient>
        <clipPath id="lsVwClip"><polygon points="${poly}"/></clipPath>
        <filter id="lsVwBlur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="40"/></filter>
      </defs>
      <polygon points="${poly}" fill="#000" filter="url(#lsVwV)"/>
      <g clip-path="url(#lsVwClip)" filter="url(#lsVwBlur)" opacity=".9">
        ${[[260, 1, 120], [700, 0, 220], [980, 1, 90], [1380, 0, 260], [1700, 1, 140]].map(([x, l, w]) =>
          `<polygon points="${x},-200 ${x + w},-200 ${x + w - 520},2120 ${x - 520},2120" fill="${l ? "rgba(236,242,214,.16)" : "rgba(18,13,9,.30)"}"/>`).join("")}
      </g>
      <polygon points="${poly}" fill="url(#lsVwShade)"/>
      <polygon points="${poly}" fill="url(#lsVwV2)"/>
      <g fill="none" stroke-linecap="round">
        <line x1="${SL}" y1="-10" x2="0" y2="1930" stroke="#3C4A2F" stroke-width="18"/>
        <line x1="${SL - 2}" y1="-10" x2="-2" y2="1930" stroke="#A9BA8C" stroke-width="3" opacity=".7"/>
        <line x1="${SW}" y1="-10" x2="${SW - SL}" y2="1930" stroke="#3C4A2F" stroke-width="18"/>
        <line x1="${SW - 2}" y1="-10" x2="${SW - SL - 2}" y2="1930" stroke="#A9BA8C" stroke-width="3" opacity=".7"/>
      </g>
    </svg>`;
    return { wrap, SW, SL, pl: wrap.querySelector(".pl"), dl: wrap.querySelector(".dl") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, SW = s.SW, SL = s.SL;
    // travel: rush in, glide while it covers the frame, accelerate out
    const A = -SW - 20, Dd = 1080 + 20, t3 = d - 0.03, u = clamp(lt / t3);
    const x = A + (Dd - A) * (u - 0.74 * Math.sin(2 * Math.PI * u) / (2 * Math.PI));
    const on = lt >= 0 && lt < t3;
    vis(s.wrap, on);
    if (!on) return;
    s.wrap.style.transform = `translateX(${x.toFixed(1)}px)`;
    // the lamp light (in screen space) slides over the moving nap: highlights crawl across the pile
    s.pl.setAttribute("x", (300 - x).toFixed(1)); s.pl.setAttribute("y", (760 + Math.sin(lt * 3) * 120).toFixed(1));
    s.dl.setAttribute("azimuth", (225 + lt * 30).toFixed(2));
    const cover = x + SL <= 0 && x + SW - SL >= 1080;
    L.hud(cover ? false : "full");
  },
});
