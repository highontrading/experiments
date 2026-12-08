// Liquid Chrome: a molten mirror pours over him from the crown down. The metal is built from his own shape: a height
// field (rounded silhouette + fabric folds) is lit and pushed through a mirror-chrome gradient map (ink blacks, crimson
// room reflections, ivory-silver highlights), so tee and trousers turn to one continuous polished metal while the
// face still reads. A bright meniscus rides the pour front, a specular glint travels across, then it melts off.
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
    // mirror-chrome map: value -> ink / room-crimson reflection / dark horizon / silver / ivory / hot white, with a
    // second dip near the top so broad surfaces band like polished metal instead of washing out
    const stops = ["#030102", "#050203", "#080405", "#120609", "#241012", "#4A3C3A", "#A69890", "#EDE5DA", "#FFFDF8",
      "#C7B9B1", "#4C1A1F", "#160608", "#4A0C15", "#7E1823", "#CDB3AE", "#F4EEE6", "#FFFFFF"];
    const hex = (h, i) => (parseInt(h.slice(1 + i * 2, 3 + i * 2), 16) / 255).toFixed(3);
    const tv = (i) => stops.map(h => hex(h, i)).join(" ");
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("width", "0"); svg.setAttribute("height", "0");
    svg.style.position = "absolute";
    svg.innerHTML = `<defs>
      <filter id="rdChromeF" x="-3%" y="-3%" width="106%" height="106%" color-interpolation-filters="sRGB">
        <feTurbulence id="rdChromeTurb" type="fractalNoise" baseFrequency="0.006 0.016" numOctaves="2" seed="11" result="n"/>
        <feDisplacementMap id="rdChromeDisp" in="SourceGraphic" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G" result="d0"/>
        <feMorphology in="d0" operator="dilate" radius="1.2" result="d"/>
        <!-- form: soft silhouette ramp, so bands follow his outline like a rounded casting -->
        <feGaussianBlur in="d" stdDeviation="13" result="aE0"/>
        <feColorMatrix in="aE0" type="matrix" values="0 0 0 1 0  0 0 0 1 0  0 0 0 1 0  0 0 0 0 1" result="aE"/>
        <!-- detail: luminance high-pass (folds, face, sunglasses) with tee / trouser offset removed -->
        <feFlood flood-color="#808080" result="g"/>
        <feComposite in="d" in2="g" operator="over" result="dg"/>
        <feColorMatrix in="dg" type="matrix" values="0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0 0 0 0 1" result="lum"/>
        <feGaussianBlur in="lum" stdDeviation="3.2" result="lumS"/>
        <feGaussianBlur in="lum" stdDeviation="34" result="lumB"/>
        <feComposite in="lumS" in2="lumB" operator="arithmetic" k1="0" k2="2.6" k3="-2.6" k4="0.5" result="hp"/>
        <!-- environment: vertical streaks of reflected room (reads as polished cylinders) -->
        <feTurbulence id="rdChromeEnv" type="fractalNoise" baseFrequency="0.0065 0.0013" numOctaves="1" seed="3" result="env0"/>
        <feColorMatrix in="env0" type="matrix" values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1" result="env"/>
        <feComposite in="hp" in2="aE" operator="arithmetic" k1="0" k2="0.7" k3="0.55" k4="-0.4" result="V1"/>
        <feComposite in="V1" in2="env" operator="arithmetic" k1="0" k2="1" k3="1.8" k4="-1.0" result="V"/>
        <feComponentTransfer in="V" result="map">
          <feFuncR type="table" tableValues="${tv(0)}"/>
          <feFuncG type="table" tableValues="${tv(1)}"/>
          <feFuncB type="table" tableValues="${tv(2)}"/>
        </feComponentTransfer>
        <feComposite in="map" in2="d" operator="in" result="chrome"/>
        <!-- travelling specular glint -->
        <feGaussianBlur in="d" stdDeviation="9" result="Hs"/>
        <feSpecularLighting in="Hs" surfaceScale="9" specularConstant="0.6" specularExponent="90" lighting-color="#FFF6E8" result="spec0">
          <fePointLight id="rdChromeLight" x="200" y="300" z="700"/>
        </feSpecularLighting>
        <feGaussianBlur in="spec0" stdDeviation="2.5" result="spec"/>
        <feComposite in="spec" in2="d" operator="in" result="specIn"/>
        <feComposite in="chrome" in2="specIn" operator="arithmetic" k1="0" k2="1" k3="0.85" k4="0"/>
      </filter>
      <filter id="rdChromeLipF" x="-3%" y="-3%" width="106%" height="106%" color-interpolation-filters="sRGB">
        <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0.97  0 0 0 0 0.94  0 0 0 0 0.89  0 0 0 1 0" result="iv"/>
        <feGaussianBlur in="iv" stdDeviation="1.6"/>
      </filter></defs>`;
    L.IF.appendChild(svg);
    const chrome = el("div", "person", L.IF);
    const lip = el("div", "person", L.IF);
    const sheen = el("div", "person", L.IF);
    const cap = el("div", "abs", L.OV);
    const [a, b] = this.params.label.split("|");
    cap.style.cssText = "left:72px;top:1420px;font:500 22px/1.7 var(--mono);letter-spacing:.24em;color:var(--ivory);text-transform:uppercase;white-space:nowrap";
    cap.innerHTML = `<div class="rule" style="width:56px;height:1px;background:var(--ivory);margin-bottom:18px;transform-origin:0 50%"></div>` +
      `<span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--champagne);margin-right:14px;vertical-align:2px"></span>${a}<br><span style="color:var(--muted)">${b}</span>`;
    return { svg, chrome, lip, sheen, cap, rule: cap.querySelector(".rule"),
      turb: svg.querySelector("#rdChromeTurb"), disp: svg.querySelector("#rdChromeDisp"), light: svg.querySelector("#rdChromeLight"), env: svg.querySelector("#rdChromeEnv") };
  },
  frame(k, L, s) {
    const [hx, ht] = k.head, [bx0, , bx1] = k.body;
    // pour (crown -> feet) and melt (the upper edge slides down to the feet and off)
    const pour = ioCubic(clamp((k.lt + 0.02) / 0.56));
    const melt = ioCubic(clamp((k.lt - (k.d - 0.42)) / 0.42));
    const top0 = ht - 50, span = 1970 - top0;
    const front = top0 + pour * span;
    const back = top0 + melt * span;
    const N = 96, x0 = bx0 - 50, x1 = bx1 + 50;
    const wave = (x, ph, amp) => amp * (Math.sin(x * 0.019 + ph) * 0.6 + Math.sin(x * 0.043 + ph * 1.7) * 0.4);
    const G = (x, c, w) => Math.exp(-Math.pow((x - c) / w, 2));
    const drip = (x, amt) => amt * (G(x, hx - 135, 38) + G(x, hx + 55, 30) * 0.6 + G(x, hx + 195, 44) * 0.85 + G(x, hx - 20, 26) * 0.35);
    const pd = Math.sin(Math.PI * pour), md = Math.sin(Math.PI * melt);
    const fy = (x) => front + wave(x, 2 + k.lt * 9, 22 * pd) + drip(x, 95 * pd);
    const byy = (x) => back + wave(x, k.lt * 7, 20 * md) + drip(x, 90 * md);
    const xs = []; for (let i = 0; i <= N; i++) xs.push(lerp(x0, x1, i / N));
    const P = (x, y) => `${x.toFixed(1)}px ${y.toFixed(1)}px`;
    const up = xs.map(x => P(x, melt > 0 ? byy(x) : -10));
    const lo = xs.slice().reverse().map(x => P(x, pour < 1 ? fy(x) : 1990));
    const live = pour > 0.001 && melt < 0.999;
    vis(s.chrome, live); vis(s.lip, live); vis(s.sheen, live);
    if (live) {
      L.person(s.chrome); L.person(s.lip); L.person(s.sheen);
      // liquid ripple: always alive, swells while pouring and melting
      const rip = 0.35 + 0.65 * Math.max(pd, md);
      s.disp.setAttribute("scale", (5 + 13 * rip).toFixed(2));
      s.turb.setAttribute("baseFrequency", `${(0.006 + 0.0015 * Math.sin(k.lt * 3.3)).toFixed(5)} ${(0.016 + 0.004 * Math.sin(k.lt * 4.1 + 1)).toFixed(5)}`);
      // the key light swings across: bands slide over the metal, the glint travels shoulder -> hip
      const g = ioSine(clamp((k.lt - 0.1) / 0.95));
      s.env.setAttribute("baseFrequency", `${(0.0065 - 0.0008 * g).toFixed(5)} ${(0.0013 + 0.0002 * g + 0.0003 * Math.sin(k.lt * 5)).toFixed(5)}`);
      s.light.setAttribute("x", lerp(bx0 - 120, bx1 + 120, g).toFixed(1));
      s.light.setAttribute("y", lerp(ht + 60, ht + 900, g).toFixed(1));
      fx(s.chrome, 1, 0, "none");
      s.chrome.style.filter = "url(#rdChromeF)";
      s.chrome.style.clipPath = `polygon(${up.join(",")},${lo.join(",")})`;
      // meniscus: a thin bright lip on the moving liquid edge(s), only on his body
      const band = (f, hw) => xs.map(x => P(x, f(x) - hw)).concat(xs.slice().reverse().map(x => P(x, f(x) + hw)));
      const lipOn = pour < 1 ? 1 : melt > 0 ? 1 : 0;
      fx(s.lip, 0.9 * lipOn, 0, "none");
      s.lip.style.filter = "url(#rdChromeLipF)";
      s.lip.style.clipPath = `polygon(${(pour < 1 ? band(fy, 5) : band(byy, 4)).join(",")})`;
      // sheen: a diagonal ivory sweep crossing the finished metal once
      const sw = clamp((k.lt - 0.46) / 0.42);
      const sx = lerp(bx0 - 420, bx1 + 260, ioCubic(sw)), sk = 520, w1 = 22;
      fx(s.sheen, sw > 0 && sw < 1 ? 0.6 * Math.sin(Math.PI * sw) : 0, 0, "none");
      s.sheen.style.filter = "url(#rdChromeLipF) blur(4px)";
      s.sheen.style.mixBlendMode = "screen";
      s.sheen.style.clipPath = `polygon(${P(sx, 300)},${P(sx + w1, 300)},${P(sx + w1 - sk, 1960)},${P(sx - sk, 1960)})`;
      L.cut(true);
    }
    // the room dims a touch so the metal pops
    const dim = k.env(0.24, 0.3, oCubic, ioCubic);
    L.video({ filter: `brightness(${(1 - 0.14 * dim).toFixed(3)})` });
    L.cam({ s: 1 + 0.03 * ioSine(clamp(k.lt / k.d)) * (1 - melt) });
    const ca = k.env(0.34, 0.2, oExpo);
    fx(s.cap, ca, (1 - ca) * 4, `translateY(${((1 - ca) * 22).toFixed(1)}px)`);
    s.rule.style.transform = `scaleX(${oExpo(clamp((k.lt - 0.08) / 0.5)).toFixed(4)})`;
  },
});
