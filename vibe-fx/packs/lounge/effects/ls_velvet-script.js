// Velvet Script: a word is brushed into the nap of the sage velvet back cushion beside him, as if a fingertip drew it
// (darker pushed pile, a lighter lifted rim catching the lamp), then a palm smooths the pile flat again.
FX.def("ls_velvet-script", {
  name: "Velvet Script", cat: "text",
  desc: "A word is drawn into the sofa's sage velvet beside him like a fingertip through the nap: the pushed pile goes dark, the lifted rim catches the lamp light, then a palm sweep smooths it away.",
  use: "A soft, tactile one-word emphasis (a mood, a value, a brand word) that lives in the room instead of on top of it.",
  needs: ["cut"],
  params: { word: "soft" },
  pre: 0.0, post: 0.1,
  sfx: [["pv-swipe", 0.04, -21, -0.6], ["paper", 0.1, -25, -0.6], ["pv-shimmer", 0.5, -24, -0.5], ["pv-whoosh", 0.86, -21, -0.4]],
  setup(L) {
    const P = this.params, NS = "http://www.w3.org/2000/svg";
    const CX = 172, CY = 1300, FS = 158;
    const tf = `rotate(-5 ${CX} ${CY}) translate(${CX} ${CY}) skewX(-4)`;
    const text = (cls, fill, dx = 0, dy = 0) => `<text class="${cls}" x="${dx}" y="${dy}" text-anchor="middle" dominant-baseline="central"
      font-family="Serif" font-style="italic" font-size="${FS}" letter-spacing="-2" fill="${fill}">${P.word}</text>`;
    const defs = (id, seed, freq, disp) => `<filter id="${id}" x="-30%" y="-40%" width="160%" height="180%" color-interpolation-filters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="3" seed="${seed}" result="n"/>
        <feDisplacementMap in="SourceGraphic" in2="n" scale="${disp}" xChannelSelector="R" yChannelSelector="G" result="d"/>
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.9 0 0 0 0.35" result="na"/>
        <feComposite in="d" in2="na" operator="in" result="f"/>
        <feGaussianBlur in="f" stdDeviation="0.9"/></filter>`;
    const mask = (id) => `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="900" width="600" height="800">
        <linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="60" y2="0"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>
        <linearGradient id="${id}h" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="80" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000"/></linearGradient>
        <rect class="rv" x="0" y="900" width="600" height="800" fill="url(#${id}g)"/>
        <rect class="sm" x="0" y="900" width="600" height="800" fill="url(#${id}h)"/></mask>`;
    // pressed pile: darker, multiplied into the velvet
    const mk = (blend, inner) => { const v = document.createElementNS(NS, "svg"); v.setAttribute("width", "1080"); v.setAttribute("height", "1920");
      v.style.cssText = `position:absolute;left:0;top:0;overflow:visible;mix-blend-mode:${blend}`; v.innerHTML = inner; L.IB.appendChild(v); return v; };
    const lite = mk("screen", `<defs>${defs("lsVsF2", 19, "0.03 0.25", 3)}${mask("lsVsM2")}
        <filter id="lsVsF3" x="-30%" y="-40%" width="160%" height="180%"><feGaussianBlur stdDeviation="7"/></filter></defs>
      <g mask="url(#lsVsM2)"><g transform="${tf}">
        <g filter="url(#lsVsF2)">${text("t", "#8E9C78", -3, -4)}</g>
        </g></g>
      <circle class="tip" r="30" fill="url(#lsVsTip)"/>
      <radialGradient id="lsVsTip"><stop offset="0" stop-color="#E9F0D6" stop-opacity=".32"/><stop offset="1" stop-color="#E9F0D6" stop-opacity="0"/></radialGradient>
      <rect class="palm" x="0" y="1050" width="260" height="520" fill="url(#lsVsPalm)" filter="url(#lsVsF3)"/>
      <linearGradient id="lsVsPalm" x1="0" x2="1"><stop offset="0" stop-color="#C9D6AE" stop-opacity="0"/><stop offset=".5" stop-color="#C9D6AE" stop-opacity=".22"/><stop offset="1" stop-color="#C9D6AE" stop-opacity="0"/></linearGradient>`);
    const dark = mk("multiply", `<defs>${defs("lsVsF1", 7, "0.03 0.22", 4)}${mask("lsVsM1")}</defs>
      <filter id="lsVsF4" x="-30%" y="-40%" width="160%" height="180%"><feGaussianBlur stdDeviation="5"/></filter>
      <g mask="url(#lsVsM1)"><g transform="${tf}"><g filter="url(#lsVsF4)" opacity=".55">${text("t", "#4A5A3C", 3, 4)}</g>
        <g filter="url(#lsVsF1)">${text("t", "#56664A")}</g></g></g>`);
    const q = (v, c) => [...v.querySelectorAll(c)];
    return { CX, CY, dark, lite, rv: [...q(dark, ".rv"), ...q(lite, ".rv")], sm: [...q(dark, ".sm"), ...q(lite, ".sm")],
      g1: [...q(dark, "linearGradient"), ...q(lite, "linearGradient")], tip: q(lite, ".tip")[0], palm: q(lite, ".palm")[0] };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.cut(true);
    // the fingertip writes left to right (0.04 .. 0.56), the palm smooths right to left at the end
    const w = ioCubic(clamp((lt - 0.04) / 0.52));
    const x0 = 40, x1 = 310, fx0 = lerp(x0, x1, w);
    const sw = ioCubic(clamp((lt - (d - 0.34)) / 0.3));
    const sx = lerp(330, -60, sw);
    s.dark.querySelectorAll("linearGradient").forEach((g, i) => {
      if (i === 0) { g.setAttribute("x1", (fx0 - 40).toFixed(1)); g.setAttribute("x2", (fx0 + 6).toFixed(1)); }
      else { g.setAttribute("x1", (sx - 90).toFixed(1)); g.setAttribute("x2", sx.toFixed(1)); } });
    s.lite.querySelectorAll("linearGradient").forEach((g, i) => {
      if (i === 0) { g.setAttribute("x1", (fx0 - 40).toFixed(1)); g.setAttribute("x2", (fx0 + 6).toFixed(1)); }
      else if (i === 1) { g.setAttribute("x1", (sx - 90).toFixed(1)); g.setAttribute("x2", sx.toFixed(1)); } });
    // pile depth: presses in quickly behind the tip, fades a touch as the pile relaxes
    const depth = 0.95 * clamp((lt - 0.02) / 0.1) * (1 - 0.12 * clamp((lt - 0.6) / 0.3)) * (sw > 0.98 ? 0 : 1);
    s.dark.style.opacity = depth.toFixed(3);
    s.lite.style.opacity = Math.min(1, depth * 1.05).toFixed(3);
    // fingertip glint rides the writing front along the word's baseline wave
    const tOn = w > 0.001 && w < 0.999;
    s.tip.style.display = tOn ? "inline" : "none";
    if (tOn) { const ty = s.CY + Math.sin(w * Math.PI * 5) * 26 - (fx0 - s.CX) * 0.09;
      s.tip.setAttribute("cx", fx0.toFixed(1)); s.tip.setAttribute("cy", ty.toFixed(1)); s.tip.setAttribute("opacity", Math.sin(Math.PI * w).toFixed(3)); }
    // palm sweep: a broad soft sheen that combs the pile flat
    const pOn = sw > 0.001 && sw < 0.999;
    s.palm.style.display = pOn ? "inline" : "none";
    if (pOn) { s.palm.setAttribute("x", (sx - 150).toFixed(1)); s.palm.setAttribute("opacity", Math.sin(Math.PI * sw).toFixed(3)); }
  },
});
