// Pyrography: a walnut-framed wood panel slides in and his line portrait is burned into it by a glowing ember tip,
// smoke curling off the burn, before the panel slides away.
FX.def("ls_pyrography", {
  name: "Pyrography", cat: "person",
  desc: "A walnut-framed wood panel slides onto the wall and a glowing ember tip sweeps across it, burning his live line portrait into the grain row by row while smoke curls off the burn; a burnt signature lands and the panel slides away.",
  use: "Craft, 'made by hand', personal-brand or origin-story moments, and any intro that should feel artisanal and permanent.",
  needs: ["cut", "head"],
  params: { signature: "ideabro '26" },
  pre: 0.0, post: 0.1,
  sfx: [["pv-swipe", 0.0, -18, -0.4], ["pv-thump", 0.16, -20, -0.4], ["pv-riser", 0.18, -24, -0.3], ["pv-typing", 0.2, -24, -0.3], ["pv-glow", 0.8, -22, -0.3], ["pv-whip", 1.02, -19, -0.5]],
  PX: 66, PY: 384, PW: 392, PH: 528, IN: 30,
  setup(L) {
    const { PX, PY, PW, PH, IN } = this;
    const iw = PW - IN * 2, ih = PH - IN * 2;
    const svgDefs = `<svg width="0" height="0" style="position:absolute"><defs>
      <filter id="ls_py_edge" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
        <feFlood flood-color="#ffffff" result="w"/>
        <feComposite in="SourceGraphic" in2="w" operator="over" result="s"/>
        <feColorMatrix in="s" type="matrix" values="0.3 0.55 0.15 0 0  0.3 0.55 0.15 0 0  0.3 0.55 0.15 0 0  0 0 0 0 1" result="g"/>
        <feGaussianBlur in="g" stdDeviation="1.1" result="b"/>
        <feConvolveMatrix in="b" order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" divisor="1" bias="0" preserveAlpha="true" result="e"/>
        <feComponentTransfer in="e" result="l"><feFuncR type="linear" slope="-7" intercept="1"/><feFuncG type="linear" slope="-7" intercept="1"/><feFuncB type="linear" slope="-7" intercept="1"/></feComponentTransfer>
        <feColorMatrix in="l" type="matrix" values="0.8 0 0 0 0.2  0 0.9 0 0 0.1  0 0 0.96 0 0.04  0 0 0 0 1"/>
      </filter>
      <filter id="ls_py_grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.11" numOctaves="3" seed="7"/>
        <feColorMatrix type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.26  0 0 0 0 0.12  0 0 0 -1.1 0.95"/></filter></defs></svg>`;
    const wrap = el("div", "abs", L.OV);
    wrap.style.cssText = `left:${PX}px;top:${PY}px;width:${PW}px;height:${PH}px;transform-origin:50% 100%;`;
    wrap.innerHTML = svgDefs + `
      <div style="position:absolute;inset:0;border-radius:10px;background:linear-gradient(135deg,#5A3824,#3A2416 50%,#24160D);
        box-shadow:18px 26px 40px rgba(20,10,3,.55),4px 6px 10px rgba(20,10,3,.4),inset 0 1px 0 rgba(255,220,180,.25),inset 0 0 0 1px rgba(0,0,0,.4)"></div>
      <div class="face" style="position:absolute;left:${IN}px;top:${IN}px;width:${iw}px;height:${ih}px;overflow:hidden;border-radius:3px;
        background:linear-gradient(170deg,#E2BE90,#D4A877 55%,#C79A69);box-shadow:inset 0 0 0 1px rgba(60,30,10,.35),inset 0 3px 8px rgba(60,30,10,.3)">
        <svg width="${iw}" height="${ih}" style="position:absolute;left:0;top:0;mix-blend-mode:multiply;opacity:.55"><rect width="100%" height="100%" filter="url(#ls_py_grain)"/></svg>
        <div class="burn" style="position:absolute;left:0;top:0;width:${iw}px;height:${ih}px;mix-blend-mode:multiply;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;">
          <div class="crop" style="position:absolute;left:0;top:0;width:${iw}px;height:${ih}px;overflow:hidden">
            <div class="tone person" style="filter:grayscale(1) contrast(1.6) brightness(1.25) sepia(.6);opacity:.35;mix-blend-mode:multiply"></div>
            <div class="line person" style="filter:url(#ls_py_edge)"></div>
          </div>
        </div>
        <div class="sig" style="position:absolute;right:16px;bottom:10px;font:400 34px/1 Hand;color:rgba(70,34,12,.85);white-space:nowrap">${this.params.signature}</div>
      </div>
      <canvas class="fxc" width="${PW + 120}" height="${PH + 160}" style="position:absolute;left:-60px;top:-140px"></canvas>`;
    const S = iw / 460;   // crop: source x330-790, y690-1340
    [wrap.querySelector(".tone"), wrap.querySelector(".line")].forEach(p => { p.style.transformOrigin = "0 0"; p.style.transform = `translate(${(-330 * S).toFixed(2)}px,${(-690 * S).toFixed(2)}px) scale(${S.toFixed(4)})`; });
    return { wrap, burn: wrap.querySelector(".burn"), tone: wrap.querySelector(".tone"), line: wrap.querySelector(".line"), sig: wrap.querySelector(".sig"),
      cv: wrap.querySelector(".fxc"), iw, ih };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, { IN, PW, PH } = this, iw = s.iw, ih = s.ih;
    L.person(s.tone, k.ft); L.person(s.line, k.ft);
    // panel slides in from the left, out to the left
    const pin = spring(lt, 0.74, 15), ex = clamp((lt - (d - 0.2)) / 0.2), exE = iCubic(ex);
    fx(s.wrap, clamp(pin * 2) * (1 - exE * 0.6), exE * 4, `translateX(${((1 - pin) * -520 - exE * 560).toFixed(1)}px) rotate(${((1 - pin) * -5 - exE * 4).toFixed(2)}deg)`);
    // raster burn: boustrophedon rows top to bottom
    const ROWS = 12, rh = ih / ROWS, t0 = 0.2, t1 = 0.84;
    const bp = clamp((lt - t0) / (t1 - t0)), rf = bp * ROWS, ri = Math.min(ROWS - 1, Math.floor(rf)), fr = bp >= 1 ? 1 : rf - ri;
    const rowTop = ri * rh, cx = (ri % 2 ? 1 - fr : fr) * iw;
    if (bp >= 1) { s.burn.style.webkitMaskImage = s.burn.style.maskImage = "none"; }
    else {
      const m = "linear-gradient(#000,#000), linear-gradient(90deg,#000 calc(100% - 14px),transparent)";
      s.burn.style.webkitMaskImage = s.burn.style.maskImage = m;
      const cw = Math.max(1, fr * iw);
      s.burn.style.webkitMaskSize = s.burn.style.maskSize = `${iw}px ${rowTop.toFixed(1)}px, ${cw.toFixed(1)}px ${rh.toFixed(1)}px`;
      const px = ri % 2 ? iw - cw : 0;
      s.burn.style.webkitMaskPosition = s.burn.style.maskPosition = `0 0, ${px.toFixed(1)}px ${rowTop.toFixed(1)}px`;
    }
    s.burn.style.opacity = lt < t0 ? "0" : "1";
    // signature burns in at the end
    const sg = clamp((lt - 0.84) / 0.14);
    s.sig.style.clipPath = `inset(0 ${((1 - sg) * 100).toFixed(1)}% 0 0)`;
    // ember tip + smoke (canvas around the panel)
    const g = s.cv.getContext("2d"), OX = 60, OY = 140; g.clearRect(0, 0, s.cv.width, s.cv.height);
    const burning = lt >= t0 && lt < t1 + 0.02;
    const tipAt = (tt) => { const b = clamp((tt - t0) / (t1 - t0)), f = b * ROWS, i = Math.min(ROWS - 1, Math.floor(f)), q = b >= 1 ? 1 : f - i;
      return [OX + IN + (i % 2 ? 1 - q : q) * iw, OY + IN + (i + 0.5) * rh]; };
    // smoke: puffs emitted along the tip's path, rising and curling
    for (let te = t0; te < Math.min(lt, t1); te += 0.014) {
      const age = lt - te; if (age > 0.55) continue;
      const [x0, y0] = tipAt(te), r = rng(Math.round(te * 1000) + 5);
      const x = x0 + Math.sin(age * 7 + r() * 6) * 16 * age + (r() - .5) * 10 * age, y = y0 - 150 * age - 30 * age * age;
      const rad = 5 + 34 * age, a = 0.2 * (1 - age / 0.55) * (age < 0.04 ? age / 0.04 : 1);
      const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, `rgba(236,226,210,${a.toFixed(3)})`); gr.addColorStop(1, "rgba(236,226,210,0)");
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill(); }
    if (burning) { const [x, y] = tipAt(lt);
      let gr = g.createRadialGradient(x, y, 0, x, y, 46); gr.addColorStop(0, "rgba(255,154,60,.75)"); gr.addColorStop(.4, "rgba(255,120,30,.25)"); gr.addColorStop(1, "rgba(255,120,30,0)");
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, 46, 0, Math.PI * 2); g.fill();
      gr = g.createRadialGradient(x, y, 0, x, y, 7); gr.addColorStop(0, "#FFF6E0"); gr.addColorStop(.5, "#FFC27A"); gr.addColorStop(1, "rgba(255,154,60,0)");
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, 7, 0, Math.PI * 2); g.fill();
      // sparks
      const r = rng(k.F * 31 + 1); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (r() - .5) * 2.4, dd = 6 + r() * 22;
        g.fillStyle = `rgba(255,${190 + r() * 60 | 0},120,${(0.5 + r() * 0.5).toFixed(2)})`; g.fillRect(x + Math.cos(a) * dd, y + Math.sin(a) * dd, 2, 2); } }
  },
});
