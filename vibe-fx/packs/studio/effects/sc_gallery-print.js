// Gallery Print: the live shot pulls back into a mat-mounted, walnut-framed print hanging on a wire against the same
// grey seamless wall, with a museum label beneath; then it pushes back in to fill the frame.
FX.def("sc_gallery-print", {
  name: "Gallery Print", cat: "frame",
  desc: "The whole shot pulls back into a mat-mounted print in a slim walnut frame, hanging on a picture wire against the grey seamless wall under a soft gallery light with a museum label beneath, then pushes back in to full frame.",
  use: "Frame a moment as a finished piece of art: portfolio reveals, 'this is the shot' beats, or a classy transition.",
  needs: ["plate"],
  params: { title: "Seated Figure, <i>Walnut</i>", meta: "Pigment print · 2026", ed: "Ed. 1/10" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -16, 0], ["pv-thump", 0.3, -15, 0], ["pv-glass", 0.34, -24, 0.1], ["pv-tick", 0.56, -22, 0.3], ["pv-reverse", 0.92, -18, 0]],
  setup(L) {
    const P = this.params;
    const wall = el("div", "abs", L.OV);
    wall.style.cssText = `left:0;top:0;width:1080px;height:1920px;background:url("${L.plateUrl}") 0 0/100% 100%;`;
    wall.innerHTML = `<div style="position:absolute;inset:0;background:radial-gradient(46% 30% at 50% 40%,rgba(255,255,255,.22),rgba(255,255,255,0) 70%),radial-gradient(120% 70% at 50% 45%,rgba(0,0,0,0) 50%,rgba(38,56,70,.22) 100%)"></div>`;
    // the wire + nail (drawn in screen space; fades in once the print is small)
    const wire = el("div", "abs", L.OV);
    wire.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    wire.innerHTML = `<svg width="1080" height="1920" style="position:absolute;left:0;top:0"><path class="w" fill="none" stroke="rgba(39,50,60,.75)" stroke-width="1.6"/>
      <circle class="n" r="7" fill="#27323C"/><circle class="n2" r="2.4" fill="rgba(255,255,255,.55)"/></svg>`;
    // the print: a group sized in "full-frame" units so scale 1 = exactly the screen
    const M = 150, FR = 36;
    const g = el("div", "abs", L.OV);
    g.style.cssText = `left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;`;
    g.innerHTML = `<div class="fr" style="position:absolute;left:${-M - FR}px;top:${-M - FR}px;width:${1080 + 2 * (M + FR)}px;height:${1920 + 2 * (M + FR)}px;
        background:linear-gradient(135deg,#7A4B2E,#5A341F 45%,#6E4126 70%,#4C2C1A);border-radius:6px;
        box-shadow:0 120px 200px rgba(38,56,70,.42),0 30px 60px rgba(38,56,70,.3),inset 0 0 0 3px rgba(255,255,255,.08)"></div>
      <div style="position:absolute;left:${-M}px;top:${-M}px;width:${1080 + 2 * M}px;height:${1920 + 2 * M}px;background:linear-gradient(180deg,#FBFBF8,#F1F2EE);
        box-shadow:inset 18px 18px 30px rgba(38,56,70,.22),inset -4px -4px 10px rgba(255,255,255,.6)"></div>
      <div style="position:absolute;left:-10px;top:-10px;width:1100px;height:1940px;box-shadow:inset 0 0 0 10px #E6E6E0"></div>
      <div class="im" style="position:absolute;left:0;top:0;width:1080px;height:1920px;"></div>`;
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:330px;top:0;width:420px;padding:22px 26px;background:#FAFAF7;border-radius:4px;box-shadow:0 14px 30px rgba(38,56,70,.22),0 2px 6px rgba(38,56,70,.14);";
    lab.innerHTML = `<div class="serif" style="font-size:40px;line-height:44px;color:var(--ink)">${P.title}</div>
      <div style="font:500 20px var(--mono);letter-spacing:.1em;color:rgba(18,24,32,.7);margin-top:10px;text-transform:uppercase">${P.meta}</div>
      <div style="display:flex;align-items:center;gap:10px;margin-top:12px"><span class="dot" style="width:9px;height:9px"></span>
      <span style="font:500 20px var(--mono);letter-spacing:.12em;color:rgba(18,24,32,.7);text-transform:uppercase">${P.ed}</span></div>`;
    return { wall, wire, w: wire.querySelector(".w"), n: wire.querySelector(".n"), n2: wire.querySelector(".n2"), g, im: g.querySelector(".im"), lab, M, FR };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.frameEl(s.im);
    // scale path: 1 -> S (pull back), slow drift, then back to 1 exactly by t1
    const S = 0.33, cx = 540, cy = 890;
    const pin = oQuint(clamp(lt / 0.34)), pout = ioCubic(clamp((lt - (d - 0.22)) / 0.22));
    const drift = 1 + 0.03 * clamp((lt - 0.3) / 0.7);
    const sE = pout > 0 ? lerp(S * drift, 1, pout) : lerp(1, S * drift, pin);
    // the print's centre moves from the screen centre to (cx, cy)
    const m = pout > 0 ? 1 - pout : pin;
    const ccx = lerp(540, cx, m), ccy = lerp(960, cy, m);
    // gentle swing on the wire once it lands
    const sw = 1.4 * Math.sin((lt - 0.3) * 9) * Math.exp(-(lt - 0.3) * 3.2) * (lt > 0.3 ? 1 : 0) * (1 - pout);
    const tx = ccx - 540 * sE, ty = ccy - 960 * sE;
    const ox = 540, oy = -s.M - s.FR - 96 / sE;
    s.g.style.transformOrigin = "0 0";
    s.g.style.transform = `translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) scale(${sE.toFixed(5)}) translate(${ox}px,${oy.toFixed(1)}px) rotate(${sw.toFixed(3)}deg) translate(${-ox}px,${(-oy).toFixed(1)}px)`;
    const big = sE > 0.985;
    s.wall.style.opacity = big ? 0 : 1;
    // wire + nail
    const wa = clamp((lt - 0.2) / 0.14) * (1 - clamp((lt - (d - 0.24)) / 0.08));
    const topY = ccy - (960 + s.M + s.FR) * sE, hx = ccx, hy = topY - 96 * sE / S * 0.9;
    const rad = sw * Math.PI / 180, half = (540 + s.M + s.FR) * sE * 0.62;
    const lx = hx - Math.cos(rad) * half, ly = topY + 18 * sE / S - Math.sin(rad) * half, rx = hx + Math.cos(rad) * half, ry = topY + 18 * sE / S + Math.sin(rad) * half;
    s.w.setAttribute("d", `M ${lx.toFixed(1)} ${(ly + 6).toFixed(1)} L ${hx.toFixed(1)} ${hy.toFixed(1)} L ${rx.toFixed(1)} ${(ry + 6).toFixed(1)}`);
    [s.w, s.n, s.n2].forEach(e => e.setAttribute("opacity", wa.toFixed(3)));
    s.n.setAttribute("cx", hx.toFixed(1)); s.n.setAttribute("cy", hy.toFixed(1)); s.n2.setAttribute("cx", (hx - 2).toFixed(1)); s.n2.setAttribute("cy", (hy - 2).toFixed(1));
    // museum label under the print
    const bot = ccy + (960 + s.M + s.FR) * sE;
    const la = oQuint(clamp((lt - 0.4) / 0.3)), lo = iCubic(clamp((lt - (d - 0.3)) / 0.12));
    fx(s.lab, la * (1 - lo), 0, `translateY(${(bot + 56 + (1 - la) * 24).toFixed(1)}px)`);
    L.grade({ vignette: 1 });
  },
});
