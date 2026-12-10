// Thermal Vision: a scan line wipes the shot into a refined ink-to-ivory heat palette; a reticle reads his temperature.
FX.def("rd_thermal-vision", {
  name: "Thermal Vision", cat: "camera",
  desc: "A hairline scan sweeps down and the shot turns into a refined thermal image: the room falls to cold ink and oxblood while he glows from crimson to ivory heat, with a reticle reading his temperature and a calibrated heat scale.",
  use: "Surveillance, 'who's hot right now', intensity or energy beats: a tech-forward look that still feels like fashion.",
  needs: ["cut", "head"],
  params: { temp: 36.8, tag: "IR-05" },
  pre: 0.0, post: 0.08,
  sfx: [["pv-swipe", 0.0, -15], ["pv-glow", 0.06, -19], ["pv-tick2", 0.3, -21], ["pv-tick", 0.38, -23], ["pv-tick", 0.46, -24], ["pv-reverse", 1.0, -19]],
  setup(L) {
    const P = this.params;
    // palette lookup (luminance -> Rouge Noir heat ramp), built as SVG component-transfer tables
    const ramp = (stops, n = 24) => { const R = [], G = [], B = [];
      for (let i = 0; i < n; i++) { const t = i / (n - 1); let j = 0; while (j < stops.length - 2 && t > stops[j + 1][0]) j++;
        const [t0, c0] = stops[j], [t1, c1] = stops[j + 1], u = clamp((t - t0) / (t1 - t0));
        R.push((lerp(c0[0], c1[0], u) / 255).toFixed(3)); G.push((lerp(c0[1], c1[1], u) / 255).toFixed(3)); B.push((lerp(c0[2], c1[2], u) / 255).toFixed(3)); }
      return [R.join(" "), G.join(" "), B.join(" ")]; };
    const hot = ramp([[0, [62, 8, 16]], [0.3, [128, 18, 32]], [0.5, [178, 40, 52]], [0.66, [222, 140, 132]], [0.8, [232, 204, 160]], [1, [246, 242, 233]]]);
    const cold = ramp([[0, [6, 3, 4]], [0.35, [20, 4, 8]], [0.7, [52, 8, 15]], [1, [92, 14, 26]]]);
    const lum = "0.30 0.59 0.11 0 0  0.30 0.59 0.11 0 0  0.30 0.59 0.11 0 0  0 0 0 1 0";
    const svg = el("div", "abs", L.OV);
    svg.innerHTML = `<svg width="0" height="0" style="position:absolute"><defs>
      <filter id="rdThHot" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${lum}"/>
        <feComponentTransfer><feFuncR type="linear" slope="0.72" intercept="0.32"/><feFuncG type="linear" slope="0.72" intercept="0.32"/><feFuncB type="linear" slope="0.72" intercept="0.32"/></feComponentTransfer>
        <feComponentTransfer><feFuncR type="table" tableValues="${hot[0]}"/><feFuncG type="table" tableValues="${hot[1]}"/><feFuncB type="table" tableValues="${hot[2]}"/></feComponentTransfer></filter>
      <filter id="rdThCold" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${lum}"/>
        <feComponentTransfer><feFuncR type="linear" slope="1.6" intercept="-0.05"/><feFuncG type="linear" slope="1.6" intercept="-0.05"/><feFuncB type="linear" slope="1.6" intercept="-0.05"/></feComponentTransfer>
        <feComponentTransfer><feFuncR type="table" tableValues="${cold[0]}"/><feFuncG type="table" tableValues="${cold[1]}"/><feFuncB type="table" tableValues="${cold[2]}"/></feComponentTransfer></filter>
    </defs></svg>`;
    const wall = el("div", "abs", L.IB); wall.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const bloom = el("div", "person", L.IB);
    const body = el("div", "person", L.IF);
    // scan line
    const scan = el("div", "abs", L.OV);
    scan.style.cssText = "left:0;width:1080px;top:0;height:2px;background:var(--ivory);box-shadow:0 0 18px rgba(242,237,227,.55),0 0 60px rgba(230,207,159,.35);";
    // HUD: corner brackets
    const hud = el("div", "abs", L.OV); hud.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const br = (x, y, sx, sy) => { const d = el("div", "abs", hud);
      d.style.cssText = `left:${x}px;top:${y}px;width:46px;height:46px;border-${sy < 0 ? "top" : "bottom"}:2px solid var(--ivory);border-${sx < 0 ? "left" : "right"}:2px solid var(--ivory);`; return d; };
    const brs = [br(72, 392, -1, -1), br(962, 392, 1, -1), br(72, 1500, -1, 1), br(962, 1500, 1, 1)];
    const tl = el("div", "abs", hud,
      `<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:var(--champagne);margin-right:14px;vertical-align:1px"></span>THERMAL · ${P.tag}`);
    tl.style.cssText = "left:136px;top:1466px;font:500 22px var(--mono);letter-spacing:.22em;color:var(--ivory);white-space:nowrap;";
    const tr = el("div", "abs", hud, "LWIR 8–14 µm");
    tr.style.cssText = "right:136px;top:404px;display:none;font:500 20px var(--mono);letter-spacing:.2em;color:var(--muted);white-space:nowrap;";
    // heat scale
    const scale = el("div", "abs", hud);
    scale.style.cssText = "left:904px;top:700px;width:12px;height:440px;border-radius:2px;border:1px solid var(--hair);" +
      "background:linear-gradient(0deg,#060304 0%,#34080F 22%,#80121F 45%,#B22834 60%,#DE8C84 74%,#E8CCA0 86%,#F6F2E9 100%);transform-origin:50% 100%;";
    const ticks = el("div", "abs", hud);
    ticks.style.cssText = "left:812px;top:688px;width:80px;height:470px;font:500 20px var(--mono);letter-spacing:.06em;color:var(--ivory);text-align:right;";
    ticks.innerHTML = ["38°", "32°", "26°", "20°"].map((t, i) => `<div style="position:absolute;right:0;top:${i * 146}px">${t}</div>`).join("");
    // reticle on the head
    const ret = el("div", "abs", L.OV);
    ret.innerHTML = `<svg width="200" height="200" viewBox="-100 -100 200 200" style="position:absolute;left:-100px;top:-100px;overflow:visible">
      <circle r="78" fill="none" stroke="#F2EDE3" stroke-width="1.6" stroke-dasharray="3 7" opacity=".7"/>
      <path d="M-96 0H-64M64 0H96M0 -96V-64M0 64V96" stroke="#F2EDE3" stroke-width="2"/>
      <circle r="3.5" fill="#E6CF9F"/></svg>`;
    const read = el("div", "abs", L.OV);
    read.style.cssText = "font:500 20px var(--mono);letter-spacing:.18em;color:var(--muted);white-space:nowrap;";
    read.innerHTML = `<div style="width:40px;height:1px;background:var(--ivory);margin-bottom:12px"></div>CORE<div class="v" style="font:400 64px/1 var(--serif);letter-spacing:-.01em;color:var(--ivory);margin-top:6px"></div>`;
    const val = read.querySelector(".v");
    const foot = el("div", "abs", hud);
    foot.style.cssText = "right:136px;top:1468px;text-align:right;font:500 20px var(--mono);letter-spacing:.2em;color:var(--muted);white-space:nowrap;";
    foot.innerHTML = `MAX <span style="color:var(--ivory)">37.4°</span>&nbsp;&nbsp;&nbsp;MIN <span style="color:var(--ivory)">18.2°</span>`;
    return { wall, bloom, body, scan, hud, brs, tl, tr, scale, ticks, ret, read, val, foot };
  },
  frame(k, L, s) {
    const P = this.params;
    // wipe in (top -> down) and out (bottom -> up)
    const wi = ioCubic(clamp((k.lt - 0.0) / 0.26)), wo = ioCubic(clamp((k.t - (k.t1 - 0.24)) / 0.24));
    const edge = wi * 1920 * (1 - wo);                       // thermal covers y < edge
    const clip = `inset(0 0 ${(1920 - edge).toFixed(1)}px 0)`;
    L.frameEl(s.wall);
    [s.bloom, s.body].forEach(e => L.person(e));
    fx(s.wall, 1, 0); s.wall.style.filter = "url(#rdThCold) blur(1.2px)";
    fx(s.body, 1, 0); s.body.style.filter = "url(#rdThHot) blur(0.9px)";
    fx(s.bloom, 0.75, 0, "scale(1.012)"); s.bloom.style.filter = "url(#rdThHot) blur(26px)"; s.bloom.style.transformOrigin = "540px 1100px";
    s.wall.style.clipPath = s.body.style.clipPath = s.bloom.style.clipPath = clip;
    const sv = edge > 2 && edge < 1918;
    vis(s.scan, sv);
    s.scan.style.transform = `translateY(${(edge - 1).toFixed(1)}px)`;
    L.cam({ s: 1 + 0.035 * ioSine(k.p) });
    // HUD
    const h = Math.min(oExpo(clamp(k.lt / 0.3)), 1 - iCubic(clamp((k.t - (k.t1 - 0.3)) / 0.22)));
    const hd = clamp((k.lt - 0.12) / 0.3);
    s.brs.forEach((b, i) => { const sx = i % 2 ? -1 : 1, sy = i < 2 ? 1 : -1, o = (1 - oExpo(hd)) * 40;
      fx(b, h * oCubic(hd), 0, `translate(${(sx * o).toFixed(1)}px,${(sy * o).toFixed(1)}px)`); });
    const la = clamp((k.lt - 0.2) / 0.3);
    fx(s.tl, oCubic(la) * h, 0, `translateX(${((1 - oExpo(la)) * -20).toFixed(1)}px)`);
    fx(s.tr, oCubic(la) * h, 0, `translateX(${((1 - oExpo(la)) * 20).toFixed(1)}px)`);
    fx(s.foot, oCubic(clamp((k.lt - 0.3) / 0.3)) * h, 0);
    const sc = oExpo(clamp((k.lt - 0.18) / 0.45));
    fx(s.scale, h, 0, `scaleY(${sc.toFixed(4)})`);
    fx(s.ticks, h * oCubic(clamp((k.lt - 0.3) / 0.3)), 0);
    // reticle locks onto the head
    const [hx, ht, hw, hc] = k.head, cy = (ht + hc) / 2;
    const ra = clamp((k.lt - 0.22) / 0.32), lock = spring(k.lt - 0.22, 0.62, 16);
    const rs = lerp(2.2, 1, clamp(lock)) * (hw / 75) * (1 + 0.15 * (lock - clamp(lock)));
    fx(s.ret, oCubic(ra) * h, 0, `translate(${hx.toFixed(1)}px,${cy.toFixed(1)}px) rotate(${((1 - oExpo(ra)) * 90).toFixed(2)}deg) scale(${rs.toFixed(4)})`);
    // readout next to the face, on the wall (frame right)
    const rv = clamp((k.lt - 0.34) / 0.4);
    fx(s.read, oCubic(rv) * h, 0, `translate(${(hx + 150).toFixed(1)}px,${(ht + 10 + (1 - oExpo(rv)) * 16).toFixed(1)}px)`);
    const temp = lerp(21.0, P.temp, oCubic(rv));
    txt(s.val, `${temp.toFixed(1)}°`);
  },
});
