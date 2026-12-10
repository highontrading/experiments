// Ink Line Art: a soft brush line travels down the frame and turns the shot into a bordeaux ink drawing on cream paper.
FX.def("pk_ink-line-art", {
  name: "Ink Line Art", cat: "person",
  desc: "A soft ink wash travels down the frame and redraws the speaker as a fine bordeaux pen-and-ink drawing on cream cotton paper, with a hand-ruled floor line, a pencilled plate number and the colour bleeding back in at the end.",
  use: "Openers, 'the sketch / the blueprint / the idea' beats, or any moment that should feel hand-made and editorial.",
  needs: ["cut"],
  params: { plate: "PLATE I — INK ON COTTON", sign: "vibe, dec ’26" },
  pre: 0, post: 0.12,
  sfx: [["paper", 0.0, -16], ["pv-shimmer", 0.06, -22], ["pv-swipe", 0.1, -20, -0.2], ["pv-tick2", 0.58, -22, -0.5], ["pv-reverse", 0.98, -21]],
  setup(L) {
    const P = this.params;
    // SVG filters: XDoG-style line extraction + soft ink wash, tinted bordeaux.
    const defs = $(`<svg width="0" height="0" style="position:absolute">
      <filter id="pkInkLines" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
        <feFlood flood-color="#FFFFFF" result="w"/>
        <feComposite in="SourceGraphic" in2="w" operator="over" result="flat"/>
        <feColorMatrix in="flat" type="matrix" values=".3 .59 .11 0 0  .3 .59 .11 0 0  .3 .59 .11 0 0  0 0 0 1 0" result="lum"/>
        <feGaussianBlur in="lum" stdDeviation="1.5" result="b1"/>
        <feGaussianBlur in="lum" stdDeviation="3.4" result="b2"/>
        <feBlend in="b2" in2="b1" mode="difference" result="dog"/>
        <feColorMatrix in="dog" type="matrix" values="0 0 0 0 .165  0 0 0 0 .043  0 0 0 0 .078  26 0 0 0 -.95" result="ink"/>
        <feMorphology in="SourceAlpha" operator="dilate" radius="1.6" result="dil"/>
        <feComposite in="dil" in2="SourceAlpha" operator="out" result="ring"/>
        <feGaussianBlur in="ring" stdDeviation=".5" result="ringb"/>
        <feFlood flood-color="#2A0B14" result="inkc"/>
        <feComposite in="inkc" in2="ringb" operator="in" result="outline"/>
        <feColorMatrix in="lum" type="matrix" values="0 0 0 0 .55  0 0 0 0 .14  0 0 0 0 .25  -1.1 0 0 0 .62" result="wash0"/>
        <feComposite in="wash0" in2="SourceAlpha" operator="in" result="wash1"/>
        <feGaussianBlur in="wash1" stdDeviation="1.4" result="wash"/>
        <feComponentTransfer in="wash" result="washa"><feFuncA type="linear" slope=".3"/></feComponentTransfer>
        <feFlood flood-color="#FCF2EA" result="pp"/><feComposite in="pp" in2="SourceAlpha" operator="in" result="base"/>
        <feMerge><feMergeNode in="base"/><feMergeNode in="washa"/><feMergeNode in="ink"/></feMerge>
      </filter>
    </svg>`);
    L.TOP.appendChild(defs);
    const root = el("div", "abs", L.IF);
    root.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    // cream cotton paper
    const paper = el("div", "abs", root);
    paper.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:radial-gradient(120% 80% at 50% 38%, #FFF9F3 0%, #FBEFE6 70%, #F3E1D7 100%);";
    paper.innerHTML = `<svg width="1080" height="1920" style="position:absolute;inset:0;mix-blend-mode:multiply;opacity:.55">
      <filter id="pkInkFib"><feTurbulence type="fractalNoise" baseFrequency=".9 .55" numOctaves="3" seed="11"/>
      <feColorMatrix values="0 0 0 0 .62  0 0 0 0 .42  0 0 0 0 .44  0 0 0 .32 0"/></filter>
      <rect width="100%" height="100%" filter="url(#pkInkFib)"/></svg>`;
    // ruled floor line + soft hatched contact shadow, drawn in ink
    const deco = el("div", "abs", root);
    deco.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    let hatch = "";
    const r = rng(77);
    for (let i = 0; i < 26; i++) { const x = 330 + i * 18 + r() * 6, y = 1812 + r() * 10;
      hatch += `<path d="M${x.toFixed(1)} ${y.toFixed(1)} l${(26 + r() * 14).toFixed(1)} ${(-16 - r() * 6).toFixed(1)}" />`; }
    deco.innerHTML = `<svg width="1080" height="1920" style="position:absolute;inset:0;overflow:visible">
      <path class="fl" d="M60 1500 C 300 1497, 640 1503, 1020 1499" fill="none" stroke="#2A0B14" stroke-width="2.2" stroke-linecap="round" pathLength="1"/>
      <path class="fl2" d="M80 1512 C 340 1510, 700 1514, 1000 1511" fill="none" stroke="#6E1A31" stroke-opacity=".35" stroke-width="1.2" stroke-linecap="round" pathLength="1"/>
      <g class="ht" stroke="#6E1A31" stroke-opacity=".42" stroke-width="1.6" stroke-linecap="round">${hatch}</g>
    </svg>`;
    // the drawing (live cut-out run through the ink filter)
    const fig = el("div", "person", root);
    fig.style.filter = "url(#pkInkLines)";
    // plate label + pencilled signature
    const lab = el("div", "abs", root);
    lab.style.cssText = "left:72px;top:1532px;font:500 22px/1.7 var(--mono);letter-spacing:.22em;color:var(--wine);white-space:nowrap;";
    const [l1, l2] = P.plate.split(" — ");
    lab.innerHTML = `<div style="color:var(--ink);font-weight:700"><span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--ember);margin-right:14px;vertical-align:2px"></span>${l1}</div><div style="padding-left:23px">${l2}</div>`;
    const sig = el("div", "abs", root);
    sig.style.cssText = "left:752px;top:1546px;font:400 42px/1 Hand;color:#6E1A31;opacity:.85;transform:rotate(-4deg);white-space:nowrap;overflow:hidden;";
    sig.innerHTML = `<span style="display:inline-block">${P.sign}</span>`;
    const tick = el("div", "abs", root);
    tick.style.cssText = "left:72px;top:400px;width:46px;height:46px;border-left:2px solid var(--ink);border-top:2px solid var(--ink);opacity:.5";
    const tick2 = el("div", "abs", root);
    tick2.style.cssText = "right:132px;top:400px;width:46px;height:46px;border-right:2px solid var(--ink);border-top:2px solid var(--ink);opacity:.5";
    // the travelling wash edge (a wet brush band)
    const edge = el("div", "abs", L.IF);
    edge.style.cssText = "left:0;width:1080px;top:0;height:120px;background:linear-gradient(180deg, rgba(255,247,240,0) 0%, rgba(201,112,127,.16) 55%, rgba(110,26,49,.16) 78%, rgba(255,247,240,0) 100%);mix-blend-mode:multiply;";
    return { root, paper, fig, deco, fl: deco.querySelector(".fl"), fl2: deco.querySelector(".fl2"), ht: deco.querySelector(".ht"), lab, sig, sw: sig.firstChild, edge, tick, tick2 };
  },
  frame(k, L, s) {
    const lt = k.lt;
    L.hud("min");
    // the wash sweeps down from the top: above the edge is paper + ink, below is still the photograph
    const sw = oCubic(clamp(lt / 0.5));
    const ex = k.out(0.2, iCubic);
    const edgeY = -140 + sw * 2200;
    const feather = 140;
    const m = `linear-gradient(180deg, #000 0px, #000 ${(edgeY - feather).toFixed(0)}px, transparent ${edgeY.toFixed(0)}px)`;
    s.root.style.webkitMaskImage = m; s.root.style.maskImage = m;
    s.root.style.opacity = (1 - ex).toFixed(3);
    s.root.style.filter = ex > 0.01 ? `blur(${(ex * 6).toFixed(2)}px)` : "none";
    fx(s.edge, sw > 0 && sw < 1 ? 1 - ex : 0, 10, `translateY(${(edgeY - 100).toFixed(1)}px)`);
    L.person(s.fig);
    // camera breathes in during the hold, back to rest by t1
    const hold = ioSine(clamp(lt / k.d));
    L.cam({ s: 1 + 0.035 * Math.sin(hold * Math.PI) });
    // ink details draw in after the wash
    const fp = oCubic(clamp((lt - 0.42) / 0.4));
    s.fl.setAttribute("stroke-dasharray", `${fp.toFixed(4)} 1`);
    s.fl2.setAttribute("stroke-dasharray", `${oCubic(clamp((lt - 0.5) / 0.4)).toFixed(4)} 1`);
    s.ht.style.opacity = oCubic(clamp((lt - 0.55) / 0.25)).toFixed(3);
    const lp = oExpo(clamp((lt - 0.5) / 0.35));
    fx(s.lab, lp, (1 - lp) * 4, `translateX(${((1 - lp) * -24).toFixed(1)}px)`);
    const wp = ioSine(clamp((lt - 0.6) / 0.38));
    s.sig.style.width = `${(wp * 214).toFixed(1)}px`;
    const tp = oCubic(clamp((lt - 0.35) / 0.3));
    s.tick.style.opacity = s.tick2.style.opacity = (0.5 * tp).toFixed(3);
  },
});
