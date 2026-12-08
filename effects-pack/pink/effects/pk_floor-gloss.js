// Floor Gloss: a sheet of lacquer pours across the paper floor; it turns mirror-glossy and reflects the wall and his shoes.
FX.def("pk_floor-gloss", {
  name: "Floor Gloss", cat: "person",
  desc: "A clear lacquer front sweeps across the blush paper floor, leaving a deep mirror gloss that reflects the wall sweep and his feet, with a slow daylight sheen gliding over it.",
  use: "Openers, product-style fit checks and luxe moments: whenever the set should suddenly feel like a polished showroom.",
  needs: ["cut", "plate"],
  params: { label: "High-gloss lacquer", floorY: 1524 },
  pre: 0.02, post: 0.12,
  sfx: [["pv-whoosh", 0.0, -17, -0.4], ["pv-glass", 0.16, -18, 0.3], ["pv-shimmer", 0.42, -22, 0.2], ["pv-reverse", 1.02, -22]],
  setup(L) {
    const P = this.params, FY = P.floorY;
    const lac = el("div", "abs", L.IB);
    lac.style.cssText = `left:0;top:0;width:1080px;height:1920px;`;
    // the wall, mirrored about the sweep line
    const wallR = el("div", "abs", lac);
    wallR.style.cssText = `left:0;top:${FY}px;width:1080px;height:${1920 - FY}px;overflow:hidden;` +
      `-webkit-mask-image:linear-gradient(180deg,rgba(0,0,0,.85) 0%,rgba(0,0,0,.45) 45%,rgba(0,0,0,.12) 100%);`;
    const wallImg = el("div", "abs", wallR);
    wallImg.style.cssText = `left:0;top:${-FY}px;width:1080px;height:1920px;background:url("${L.plateUrl}") 0 0/100% 100%;` +
      `transform-origin:50% ${FY}px;transform:scaleY(-1);filter:saturate(1.15) brightness(.9);`;
    // lacquer depth: deepen the floor toward claret, stronger near the sweep (it reflects the shaded crease)
    const deep = el("div", "abs", lac);
    deep.style.cssText = `left:0;top:${FY}px;width:1080px;height:${1920 - FY}px;mix-blend-mode:multiply;` +
      `background:linear-gradient(180deg,rgba(142,36,64,.42) 0%,rgba(201,112,127,.30) 30%,rgba(230,163,172,.10) 100%);`;
    // his reflection: each foot mirrored about its own sole line
    const mkRef = (axis, clip) => {
      const w = el("div", "abs", lac);
      w.style.cssText = `left:0;top:0;width:1080px;height:1920px;clip-path:${clip};` +
        `-webkit-mask-image:linear-gradient(180deg,transparent 0,transparent ${axis - 2}px,rgba(0,0,0,.95) ${axis + 4}px,rgba(0,0,0,.35) ${axis + 90}px,transparent 1960px);`;
      const p = el("div", "person", w);
      p.style.transformOrigin = `50% ${axis}px`;
      p.style.transform = "scaleY(-1)";
      return p;
    };
    const refL = mkRef(1805, "polygon(0 0, 552px 0, 552px 1920px, 0 1920px)");
    const refR = mkRef(1837, "polygon(552px 0, 1080px 0, 1080px 1920px, 552px 1920px)");
    // daylight glare band + sweeping sheen
    const glare = el("div", "abs", lac);
    glare.style.cssText = `left:-100px;top:${FY + 8}px;width:1280px;height:120px;filter:blur(10px);` +
      `background:radial-gradient(60% 50% at 50% 50%,rgba(255,247,240,.55),rgba(255,247,240,0) 70%);mix-blend-mode:screen;`;
    // two softbox reflections stretched toward camera: the tell of a true mirror finish
    const boxes = [[150, 230], [870, 200]].map(([x, w]) => { const b = el("div", "abs", lac);
      b.style.cssText = `left:${x - w / 2}px;top:${FY + 4}px;width:${w}px;height:380px;mix-blend-mode:screen;` +
        `background:radial-gradient(42% 100% at 50% 0%,rgba(255,247,240,.42) 0%,rgba(255,247,240,.16) 45%,rgba(255,247,240,0) 100%);`; return b; });
    const sheen = el("div", "abs", lac);
    sheen.style.cssText = `left:0;top:${FY}px;width:260px;height:${1920 - FY}px;filter:blur(18px);mix-blend-mode:screen;` +
      `background:linear-gradient(90deg,rgba(255,247,240,0),rgba(255,247,240,.42) 50%,rgba(255,247,240,0));`;
    // the pour front: a bright meniscus line with a soft wet shadow behind it
    const front = el("div", "abs", L.IB);
    front.style.cssText = `left:0;top:${FY}px;width:70px;height:${1920 - FY}px;` +
      `background:linear-gradient(90deg,rgba(142,36,64,0) 0%,rgba(142,36,64,.18) 45%,rgba(255,250,245,.95) 78%,rgba(255,250,245,0) 100%);filter:blur(2px);`;
    // caption
    const tag = el("div", "abs", L.OV);
    tag.style.cssText = "left:72px;top:1352px;white-space:nowrap;";
    tag.innerHTML = `<div style="display:flex;align-items:center;gap:14px"><span style="width:10px;height:10px;border-radius:50%;background:var(--ember);box-shadow:0 0 0 5px rgba(255,90,31,.16)"></span>` +
      `<span class="label" style="color:var(--ink);font-weight:700;letter-spacing:.18em">${P.label.split(" ")[0].toUpperCase()}</span></div>` +
      `<div class="label" style="color:var(--wine);letter-spacing:.18em;margin:8px 0 0 24px">${P.label.split(" ").slice(1).join(" ").toUpperCase()} · 92 GU</div>`;
    const rule = el("div", "abs", L.OV);
    rule.style.cssText = "left:72px;top:1442px;width:290px;height:1px;background:var(--faint);transform-origin:0 50%;";
    return { lac, boxes, refL, refR, glare, sheen, front, tag, rule };
  },
  frame(k, L, s) {
    L.cut(true);
    const lt = k.lt;
    // pour: left to right, fast and eased
    const pour = ioCubic(clamp((lt - 0.02) / 0.5));
    const ex = k.out(0.2, iCubic);
    const fxp = -80 + pour * 1240;
    s.lac.style.clipPath = `inset(0 ${Math.max(0, 1080 - fxp).toFixed(1)}px 0 0)`;
    s.lac.style.opacity = (1 - ex).toFixed(3);
    s.lac.style.filter = ex > 0.01 ? `blur(${(ex * 6).toFixed(2)}px)` : "none";
    const fOn = pour > 0 && pour < 1;
    s.front.style.opacity = (fOn ? Math.min(1, pour * 8, (1 - pour) * 8) : 0).toFixed(3);
    s.front.style.transform = `translateX(${(fxp - 56).toFixed(1)}px)`;
    L.person(s.refL); L.person(s.refR);
    s.refL.style.opacity = s.refR.style.opacity = "0.62";
    // sheen glides across during the hold
    const sh = ioSine(clamp((lt - 0.38) / 0.7));
    s.sheen.style.transform = `translateX(${(-300 + sh * 1500).toFixed(1)}px) skewX(-24deg)`;
    s.sheen.style.opacity = (Math.sin(Math.PI * sh)).toFixed(3);
    s.boxes.forEach((b, i) => { b.style.opacity = (0.75 + 0.25 * Math.sin(Math.PI * clamp((lt - 0.1 * i) / 1.1))).toFixed(3); });
    s.glare.style.opacity = (0.6 + 0.4 * Math.sin(Math.PI * clamp((lt - 0.2) / 0.9))).toFixed(3);
    // a gentle settle of the camera toward the floor
    const cm = k.env(0.5, 0.24, ioCubic, ioCubic);
    L.cam({ s: 1 + 0.025 * cm, ox: 540, oy: 1900 });
    // caption
    const ca = clamp((lt - 0.28) / 0.35);
    fx(s.tag, oCubic(ca) * (1 - ex), (1 - oCubic(ca)) * 5, `translateY(${((1 - oExpo(ca)) * 18).toFixed(1)}px)`);
    s.rule.style.transform = `scaleX(${oExpo(clamp((lt - 0.34) / 0.5)).toFixed(4)})`;
    s.rule.style.opacity = (1 - ex).toFixed(3);
  },
});
