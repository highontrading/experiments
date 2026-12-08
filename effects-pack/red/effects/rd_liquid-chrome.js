// Liquid Chrome: a molten mirror pours over him from the crown down; the chrome reflects the crimson room in
// rippling bands, a specular glint travels across it, then the metal melts down off him and skin returns.
FX.def("rd_liquid-chrome", {
  name: "Liquid Chrome", cat: "person",
  desc: "A molten mirror pours over him from the crown down: polished liquid chrome that reflects the crimson room in rippling bands, catches a travelling glint, then melts back down to skin.",
  use: "Product-drop, luxury and 'next level' beats: the moment someone becomes the object of the shot.",
  needs: ["cut", "plate"],
  params: { label: "Nº 01|Liquid metal · Ag 925" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-glass", 0.0, -16], ["pv-shimmer", 0.1, -19], ["pv-glow", 0.34, -22], ["pv-reverse", 0.84, -20]],
  setup(L) {
    const NS = "http://www.w3.org/2000/svg";
    // gradient map: luminance -> chrome bands that mirror the room (ink, oxblood, crimson, ivory)
    const stops = ["#070304", "#140306", "#3A0810", "#6E101B", "#2A060B", "#9E1C2A", "#E2C9C0", "#FBF7EF", "#B98F8A", "#F2EDE3", "#FFFFFF"];
    const hex = (h, i) => (parseInt(h.slice(1 + i * 2, 3 + i * 2), 16) / 255).toFixed(3);
    const tv = (i) => stops.map(h => hex(h, i)).join(" ");
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("width", "0"); svg.setAttribute("height", "0");
    svg.style.position = "absolute";
    svg.innerHTML = `<defs>
      <filter id="rdChromeF" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
        <feTurbulence id="rdChromeTurb" type="fractalNoise" baseFrequency="0.004 0.018" numOctaves="2" seed="7" result="n"/>
        <feDisplacementMap id="rdChromeDisp" in="SourceGraphic" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G" result="d"/>
        <feMorphology in="d" operator="dilate" radius="1.5" result="dd"/>
        <feGaussianBlur in="dd" stdDeviation="4" result="b"/>
        <feColorMatrix in="b" type="matrix" values="0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0 0 0 1 0" result="lum0"/>
        <feComponentTransfer in="lum0" result="lum"><feFuncR type="gamma" exponent="0.85"/><feFuncG type="gamma" exponent="0.85"/><feFuncB type="gamma" exponent="0.85"/></feComponentTransfer>
        <feGaussianBlur in="dd" stdDeviation="12" result="ab0"/>
        <feDiffuseLighting in="ab0" surfaceScale="14" diffuseConstant="1.1" lighting-color="#FFFFFF" result="shade">
          <feDistantLight id="rdChromeSun" azimuth="235" elevation="38"/>
        </feDiffuseLighting>
        <feComposite in="lum" in2="shade" operator="arithmetic" k1="0" k2="0.62" k3="0.62" k4="-0.2" result="mixL"/>
        <feComponentTransfer in="mixL" result="map">
          <feFuncR type="table" tableValues="${tv(0)}"/>
          <feFuncG type="table" tableValues="${tv(1)}"/>
          <feFuncB type="table" tableValues="${tv(2)}"/>
        </feComponentTransfer>
        <feComposite in="map" in2="dd" operator="in" result="chrome"/>
        <feGaussianBlur in="dd" stdDeviation="7" result="ab"/>
        <feSpecularLighting in="ab" surfaceScale="7" specularConstant="1.1" specularExponent="52" lighting-color="#FFF8EE" result="spec">
          <fePointLight id="rdChromeLight" x="200" y="300" z="420"/>
        </feSpecularLighting>
        <feComposite in="spec" in2="dd" operator="in" result="specIn"/>
        <feComposite in="chrome" in2="specIn" operator="arithmetic" k1="0" k2="1" k3="0.6" k4="0"/>
      </filter></defs>`;
    L.IF.appendChild(svg);
    const chrome = el("div", "person", L.IF);
    const cap = el("div", "abs", L.OV);
    const [a, b] = this.params.label.split("|");
    cap.style.cssText = "left:72px;top:1420px;font:500 22px/1.7 var(--mono);letter-spacing:.24em;color:var(--ivory);text-transform:uppercase;white-space:nowrap";
    cap.innerHTML = `<div class="rule" style="width:56px;height:1px;background:var(--ivory);margin-bottom:18px;transform-origin:0 50%"></div>` +
      `<span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--champagne);margin-right:14px;vertical-align:2px"></span>${a}<br><span style="color:var(--muted)">${b}</span>`;
    return { svg, chrome, cap, rule: cap.querySelector(".rule"),
      turb: svg.querySelector("#rdChromeTurb"), disp: svg.querySelector("#rdChromeDisp"), light: svg.querySelector("#rdChromeLight"), sun: svg.querySelector("#rdChromeSun") };
  },
  frame(k, L, s) {
    const [hx, ht, hw, chin] = k.head, [bx0, by0, bx1, by1] = k.body;
    // pour (top -> feet) and melt (top edge slides down to the feet)
    const pour = ioCubic(clamp((k.lt + 0.03) / 0.46));
    const melt = ioCubic(clamp((k.lt - (k.d - 0.4)) / 0.4));
    const top0 = ht - 40, span = 1960 - top0;
    const front = top0 + pour * span;          // lower edge of the poured chrome
    const back = top0 + melt * span;           // upper edge while melting
    // wavy liquid edges (polygon), with a few heavier drips
    const pts = [];
    const N = 36, x0 = bx0 - 40, x1 = bx1 + 40;
    const wave = (x, ph, amp) => amp * (Math.sin(x * 0.021 + ph) * 0.6 + Math.sin(x * 0.047 + ph * 1.7) * 0.4);
    const drip = (x, amt) => amt * (Math.exp(-Math.pow((x - (hx - 120)) / 22, 2)) * 1 + Math.exp(-Math.pow((x - (hx + 70)) / 18, 2)) * 0.7
      + Math.exp(-Math.pow((x - (hx + 190)) / 26, 2)) * 0.85);
    const pd = 1 - Math.abs(pour * 2 - 1);     // drips strongest mid-pour
    const md = 1 - Math.abs(melt * 2 - 1);
    // upper edge (left -> right)
    for (let i = 0; i <= N; i++) { const x = lerp(x0, x1, i / N);
      const y = melt > 0 ? back + wave(x, k.lt * 7, 26 * md) + drip(x, 110 * md) : -10;
      pts.push(`${x.toFixed(1)}px ${y.toFixed(1)}px`); }
    // lower edge (right -> left)
    for (let i = N; i >= 0; i--) { const x = lerp(x0, x1, i / N);
      const y = pour < 1 ? front + wave(x, 2 + k.lt * 9, 30 * pd) + drip(x, 150 * pd) : 1990;
      pts.push(`${x.toFixed(1)}px ${y.toFixed(1)}px`); }
    const live = pour > 0.001 && melt < 0.999;
    vis(s.chrome, live);
    if (live) {
      L.person(s.chrome);
      // ripple: the displacement swells mid-hold
      const rip = Math.sin(clamp(k.lt / k.d) * Math.PI);
      s.disp.setAttribute("scale", (4 + 16 * rip).toFixed(2));
      s.turb.setAttribute("baseFrequency", `${(0.004 + 0.0012 * Math.sin(k.lt * 3.1)).toFixed(5)} ${(0.016 + 0.004 * Math.sin(k.lt * 4.3 + 1)).toFixed(5)}`);
      // glint: the light sweeps from upper left across the body
      const g = ioSine(clamp((k.lt - 0.15) / 0.8));
      s.light.setAttribute("x", lerp(bx0 - 160, bx1 + 160, g).toFixed(1));
      s.sun.setAttribute("azimuth", lerp(200, 300, g).toFixed(2));
      s.light.setAttribute("y", lerp(ht + 80, ht + 760, g).toFixed(1));
      fx(s.chrome, 1, 0, "none");
      s.chrome.style.filter = "url(#rdChromeF)";
      s.chrome.style.clipPath = `polygon(${pts.join(",")})`;
      // the real person, over a clean plate, so the displaced chrome edge never shows a ghost
      L.cut(true);
    }
    // the room dims a touch so the metal pops
    const dim = k.env(0.24, 0.3, oCubic, ioCubic);
    L.video({ filter: `brightness(${(1 - 0.12 * dim).toFixed(3)})` });
    L.cam({ s: 1 + 0.03 * ioSine(clamp(k.lt / k.d)) * (1 - melt) });
    // caption
    const ca = k.env(0.34, 0.2, oExpo);
    fx(s.cap, ca, (1 - ca) * 4, `translateY(${((1 - ca) * 22).toFixed(1)}px)`);
    s.rule.style.transform = `scaleX(${oExpo(clamp((k.lt - 0.08) / 0.5)).toFixed(4)})`;
  },
});
