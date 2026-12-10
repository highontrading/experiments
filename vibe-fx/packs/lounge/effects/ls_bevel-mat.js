// Bevel Mat: a cream museum mat with a bevel-cut window closes in to frame him, a thin brass rim draws round it
// and a pencil signature and edition number write themselves on the mat.
FX.def("ls_bevel-mat", {
  name: "Bevel Mat", cat: "frame",
  desc: "A cream museum mat closes in around him with a crisp white bevel-cut window catching the lamp light, a thin brass rim draws around the edge and a pencil edition number, title and signature write themselves on the mat.",
  use: "Hero moments, portfolio pieces, 'this is the one' beats or framing a product or person as a work of art.",
  needs: [],
  params: { edition: "3/50", title: "Evening, seated", signature: "ideabro" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -19], ["pv-thump", 0.16, -16], ["pv-shimmer", 0.24, -22], ["pv-typing", 0.42, -26], ["paper", 0.5, -24], ["pv-reverse", 0.96, -19]],
  WX0: 96, WY0: 262, WX1: 984, WY1: 1420,
  setup(L) {
    const P = this.params, { WX0, WY0, WX1, WY1 } = this, B = 16;
    const w = el("div", "abs", L.OV); w.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    w.innerHTML = `<svg width="1080" height="1920" style="position:absolute;left:0;top:0;overflow:visible">
      <defs>
        <filter id="ls_bm_n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3"/>
          <feColorMatrix type="matrix" values="0 0 0 0 .45  0 0 0 0 .36  0 0 0 0 .25  0 0 0 .09 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
        <linearGradient id="ls_bm_l" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F6EEDF"/><stop offset=".6" stop-color="#EDE2CE"/><stop offset="1" stop-color="#E2D4BB"/></linearGradient>
        <linearGradient id="ls_bm_g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF0D2"/><stop offset=".38" stop-color="#E3C48E"/><stop offset=".7" stop-color="#A87A3E"/><stop offset="1" stop-color="#F3D9A4"/></linearGradient>
        <radialGradient id="ls_bm_v" cx="540" cy="860" r="1250" gradientUnits="userSpaceOnUse"><stop offset=".55" stop-color="#3A2414" stop-opacity="0"/><stop offset="1" stop-color="#3A2414" stop-opacity=".42"/></radialGradient>
        <radialGradient id="ls_bm_lamp" cx="180" cy="900" r="900" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFB46A" stop-opacity=".22"/><stop offset="1" stop-color="#FFB46A" stop-opacity="0"/></radialGradient>
      </defs>
      <g class="mat">
        <path fill-rule="evenodd" fill="url(#ls_bm_l)" d="M-400,-400 H1480 V2320 H-400 Z M${WX0 - B},${WY0 - B} V${WY1 + B} H${WX1 + B} V${WY0 - B} Z"/>
        <path fill-rule="evenodd" fill="#000" filter="url(#ls_bm_n)" d="M-400,-400 H1480 V2320 H-400 Z M${WX0 - B},${WY0 - B} V${WY1 + B} H${WX1 + B} V${WY0 - B} Z"/>
        <path fill-rule="evenodd" fill="url(#ls_bm_lamp)" d="M-400,-400 H1480 V2320 H-400 Z M${WX0 - B},${WY0 - B} V${WY1 + B} H${WX1 + B} V${WY0 - B} Z"/>
        <path fill-rule="evenodd" fill="url(#ls_bm_v)" d="M-400,-400 H1480 V2320 H-400 Z M${WX0 - B},${WY0 - B} V${WY1 + B} H${WX1 + B} V${WY0 - B} Z"/>
        <!-- bevel: white core, lit from the lamps on the left/below -->
        <path d="M${WX0 - B},${WY0 - B} H${WX1 + B} L${WX1},${WY0} H${WX0} Z" fill="#E9E1D2"/>
        <path d="M${WX0 - B},${WY0 - B} L${WX0},${WY0} V${WY1} L${WX0 - B},${WY1 + B} Z" fill="#FFFDF8"/>
        <path d="M${WX0 - B},${WY1 + B} L${WX0},${WY1} H${WX1} L${WX1 + B},${WY1 + B} Z" fill="#FBF7EE"/>
        <path d="M${WX1 + B},${WY0 - B} L${WX1},${WY0} V${WY1} L${WX1 + B},${WY1 + B} Z" fill="#DCD2C0"/>
        <rect x="${WX0}" y="${WY0}" width="${WX1 - WX0}" height="${WY1 - WY0}" fill="none" stroke="rgba(60,40,20,.35)" stroke-width="1.5"/>
        <rect x="${WX0 + 1}" y="${WY0 + 1}" width="${WX1 - WX0 - 2}" height="${WY1 - WY0 - 2}" fill="none" stroke="rgba(20,10,3,.25)" stroke-width="10" style="filter:blur(5px)"/>
      </g>
      <rect class="rim" x="34" y="34" width="1012" height="1852" fill="none" stroke="url(#ls_bm_g)" stroke-width="5" pathLength="1000" stroke-dasharray="1000" stroke-dashoffset="1000"/>
      <rect class="rim2" x="44" y="44" width="992" height="1832" fill="none" stroke="rgba(168,122,62,.5)" stroke-width="1" pathLength="1000" stroke-dasharray="1000" stroke-dashoffset="1000"/>
    </svg>
    <div class="ed" style="position:absolute;left:${WX0}px;top:${WY1 + 44}px;font:400 34px/1 Hand;color:rgba(70,62,54,.78);white-space:nowrap">${P.edition}</div>
    <div class="tl" style="position:absolute;left:0;width:1080px;top:${WY1 + 44}px;text-align:center;font:400 34px/1 Hand;color:rgba(70,62,54,.78);white-space:nowrap">${P.title}</div>
    <div class="sg" style="position:absolute;right:${1080 - WX1}px;top:${WY1 + 30}px;font:400 56px/1 Hand;color:rgba(64,56,48,.85);white-space:nowrap;transform:rotate(-3deg)">${P.signature}</div>`;
    return { w, mat: w.querySelector(".mat"), rim: w.querySelector(".rim"), rim2: w.querySelector(".rim2"), ed: w.querySelector(".ed"), tl: w.querySelector(".tl"), sg: w.querySelector(".sg") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, { WX0, WY0, WX1, WY1 } = this;
    const cin = oExpo(clamp(lt / 0.32)), cout = iCubic(clamp((lt - (d - 0.2)) / 0.2));
    const sc = 1 + 0.55 * (1 - cin) + 0.5 * cout;
    const cx = (WX0 + WX1) / 2, cy = (WY0 + WY1) / 2;
    fx(s.w, clamp(lt / 0.08) * (1 - cout), 0, `translate(${cx}px,${cy}px) scale(${sc.toFixed(4)}) translate(${-cx}px,${-cy}px)`);
    L.hud(lt > 0.06 && lt < d - 0.06 ? false : "min");
    L.cam({ s: 1 + 0.035 * Math.min(ioCubic(clamp(lt / 0.5)), 1 - ioCubic(clamp((lt - (d - 0.3)) / 0.3))) });
    const rp = ioCubic(clamp((lt - 0.2) / 0.45));
    s.rim.setAttribute("stroke-dashoffset", (1000 * (1 - rp)).toFixed(1)); s.rim2.setAttribute("stroke-dashoffset", (1000 * (1 - rp)).toFixed(1));
    const wr = (e, t0, du) => { const p = clamp((lt - t0) / du); e.style.clipPath = `inset(-20px ${((1 - p) * 100).toFixed(1)}% -20px -10px)`; };
    wr(s.ed, 0.36, 0.14); wr(s.tl, 0.42, 0.2); wr(s.sg, 0.5, 0.3);
  },
});
