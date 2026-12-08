// Marble Statue: stone creeps up from his feet, he becomes blush-veined Carrara under a raking gallery light, a museum
// placard slides in, then the marble drains away from the head down and he is warm and alive again.
FX.def("pk_marble-statue", {
  name: "Marble Statue", cat: "person",
  desc: "Stone creeps up from his feet and turns him into blush-veined white marble under a slow raking gallery light, a museum placard slides in beside him, then the marble drains away and he warms back to life.",
  use: "Icon, timeless or 'frozen in the moment' beats: when a look or a pose deserves to be treated like a sculpture.",
  needs: ["cut"],
  params: { title: "Figure in Ivory", meta: "Carrara · 2026" },
  pre: 0.0, post: 0.1,
  sfx: [["pv-riser", 0.0, -24], ["pv-glass", 0.05, -19], ["pv-thump", 0.3, -15], ["pv-swipe", 0.28, -21, -0.6], ["pv-shimmer", 0.5, -24], ["pv-reverse", 0.92, -20]],
  setup(L) {
    const P = this.params;
    // the marble shader: luminance stone + turbulence veins (clipped to his alpha) + a moving specular gallery light
    const svg = el("div", "abs", L.IF);
    svg.innerHTML = `<svg width="0" height="0" style="position:absolute">
      <filter id="pkms-f" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" x="180" y="300" width="740" height="1620" color-interpolation-filters="sRGB">
        <feGaussianBlur in="SourceGraphic" stdDeviation="1.3" result="sm"/>
        <feColorMatrix in="sm" type="matrix" values=".17 .33 .06 0 .44  .17 .33 .06 0 .42  .17 .33 .06 0 .415  0 0 0 1 0" result="stone"/>
        <feTurbulence type="fractalNoise" baseFrequency=".0036 .0048" numOctaves="5" seed="29" result="n"/>
        <feComponentTransfer in="n" result="band"><feFuncR type="table" tableValues="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.35 1 0.35 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0"/>
          <feFuncG type="table" tableValues="0 0 0 0 0 0 0 0 0 0 0 0 0 .15 .6 .15 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .15 .6 .15 0 0 0 0 0 0 0 0 0 0 0 0"/></feComponentTransfer>
        <feColorMatrix in="band" type="matrix" values="0 0 0 0 .64  0 0 0 0 .40  0 0 0 0 .46  .62 .4 0 0 0" result="v1"/>
        <feGaussianBlur in="v1" stdDeviation=".5" result="v2"/>
        <feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="3" seed="3" result="cl"/>
        <feColorMatrix in="cl" type="matrix" values="0 0 0 0 .88  0 0 0 0 .80  0 0 0 0 .80  0 0 0 .6 -.2" result="cloud"/>
        <feMerge result="vv"><feMergeNode in="cloud"/><feMergeNode in="v2"/></feMerge>
        <feComposite in="vv" in2="SourceAlpha" operator="in" result="veins"/>
        <feBlend in="veins" in2="stone" mode="multiply" result="marble"/>
        <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .3 .59 .11 0 0" result="hm0"/>
        <feGaussianBlur in="hm0" stdDeviation="3" result="hm"/>
        <feSpecularLighting in="hm" surfaceScale="5" specularConstant=".8" specularExponent="20" lighting-color="#FFF3E6" result="spec">
          <fePointLight class="lt" x="200" y="500" z="420"/></feSpecularLighting>
        <feComposite in="spec" in2="SourceAlpha" operator="in" result="spec2"/>
        <feComposite in="marble" in2="spec2" operator="arithmetic" k1="0" k2="1" k3=".5" k4="0" result="lit"/>
        <feComposite in="lit" in2="SourceAlpha" operator="in"/>
      </filter></svg>`;
    const light = svg.querySelector(".lt");
    const statue = el("div", "person", L.IF);
    statue.style.filter = "url(#pkms-f)";
    // warm "life" bloom when he comes back
    const warm = el("div", "person", L.IF);
    // frontier glint: a thin band of champagne light where the stone meets skin
    const glint = el("div", "person", L.IF);
    glint.style.filter = "brightness(0) invert(1) sepia(.5) saturate(2.2) hue-rotate(-12deg) brightness(1.04) blur(1.2px)";
    glint.style.mixBlendMode = "screen";
    // museum placard (left column, on the wall)
    const card = el("div", "abs", L.OV);
    card.style.cssText = "left:72px;top:1088px;width:236px;padding:26px 24px 24px;background:linear-gradient(180deg,#FFFBF6,#F6EAE2);border-radius:4px;box-shadow:0 26px 60px rgba(110,26,49,.24),0 6px 16px rgba(110,26,49,.14),inset 0 0 0 1px rgba(255,255,255,.8);color:var(--ink);";
    card.innerHTML = `
      <div style="font:500 20px var(--mono);letter-spacing:.2em;color:var(--muted)">Nº 01</div>
      <div style="margin-top:14px;font:400 46px/1.0 var(--serif);letter-spacing:-.01em">${P.title.replace(/(\S+)$/, '<i style="color:var(--wine)">$1</i>')}</div>
      <div class="rl" style="margin:18px 0 14px;height:1px;background:linear-gradient(90deg,var(--gold),rgba(184,137,74,.15));transform-origin:0 50%"></div>
      <div style="font:500 20px/1.5 var(--mono);letter-spacing:.14em;text-transform:uppercase;color:var(--wine)">${P.meta}</div>
      <div style="margin-top:6px;font:500 20px/1.5 var(--mono);letter-spacing:.14em;color:var(--muted);display:flex;align-items:center;gap:10px"><span style="width:9px;height:9px;border-radius:50%;background:var(--ember)"></span>ON VIEW</div>`;
    const lbl = el("div", "abs", L.OV);
    lbl.style.cssText = "left:836px;top:1110px;width:170px;font:500 20px/1.6 var(--mono);letter-spacing:.18em;color:var(--wine);text-align:left;";
    lbl.innerHTML = `HALL B<br><span style="color:var(--muted)">DO NOT<br>TOUCH</span>`;
    return { statue, warm, glint, light, card, rl: card.querySelector(".rl"), lbl };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.person(s.statue); L.person(s.glint); L.person(s.warm);
    const [hx, ht] = k.head;
    const top = ht - 40, foot = 1880, span = foot - top;
    // petrify (feet -> head) and thaw (head -> feet)
    const up = ioCubic(clamp(lt / 0.42));
    const thaw = ioCubic(clamp((lt - (d - 0.44)) / 0.4));
    const soft = 140;
    // stone covers [stoneTop, stoneBot]
    const stoneTop = foot - (span + soft) * up;
    const stoneBot = foot + soft;
    const thawEdge = top - soft + (span + soft * 2) * thaw;   // marble drains from the head down
    const a = Math.max(stoneTop, thawEdge);
    const on = up > 0 && thaw < 1;
    vis(s.statue, on); vis(s.glint, on);
    if (on) {
      const m = `linear-gradient(180deg, transparent ${(a - soft / 2).toFixed(0)}px, #000 ${(a + soft / 2).toFixed(0)}px, #000 ${stoneBot.toFixed(0)}px)`;
      s.statue.style.webkitMaskImage = m; s.statue.style.maskImage = m;
      const g = `linear-gradient(180deg, transparent ${(a - 26).toFixed(0)}px, #000 ${a.toFixed(0)}px, transparent ${(a + 34).toFixed(0)}px)`;
      s.glint.style.webkitMaskImage = g; s.glint.style.maskImage = g;
      const moving = (up > 0.02 && up < 0.98) || (thaw > 0.02 && thaw < 0.98);
      s.glint.style.opacity = moving ? "0.75" : "0";
      // raking gallery light travels across him during the hold
      const lp = ioSine(clamp((lt - 0.1) / (d - 0.3)));
      s.light.setAttribute("x", (hx - 420 + 840 * lp).toFixed(1));
      s.light.setAttribute("y", (ht + 120 + 200 * lp).toFixed(1));
    }
    // warm life bloom on thaw (skin tones come back slightly glowing)
    const wb = Math.sin(Math.PI * clamp((lt - (d - 0.4)) / 0.46));
    vis(s.warm, wb > 0.01);
    if (wb > 0.01) { s.warm.style.filter = "sepia(.35) saturate(1.5) brightness(1.08)"; s.warm.style.opacity = (0.4 * wb).toFixed(3); s.warm.style.mixBlendMode = "soft-light"; }
    // gallery: a touch cooler, quieter set while he is stone; camera eases in
    const st = Math.min(up, 1 - thaw);
    L.video({ filter: `saturate(${(1 - 0.12 * st).toFixed(3)}) brightness(${(1 + 0.02 * st).toFixed(3)})` });
    L.cam({ s: 1 + 0.035 * ioSine(clamp(lt / 0.9)) * (1 - k.out(0.3, ioCubic)) });
    // placard
    const ca = spring(lt - 0.2, 0.78, 14), ex = k.out(0.22, iCubic);
    fx(s.card, clamp(ca * 1.8) * (1 - ex), (1 - clamp(ca * 1.3)) * 8 + ex * 8,
      `translate(${((1 - ca) * -60 - ex * 40).toFixed(1)}px, ${((1 - ca) * 18).toFixed(1)}px)`);
    s.rl.style.transform = `scaleX(${oExpo(clamp((lt - 0.36) / 0.4)).toFixed(4)})`;
    const la = oCubic(clamp((lt - 0.34) / 0.3));
    fx(s.lbl, la * (1 - ex) * 0.95, 0, `translateY(${((1 - la) * 14).toFixed(1)}px)`);
  },
});
