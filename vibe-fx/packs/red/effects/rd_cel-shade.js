// Cel Shade: an ink stroke wipes across the frame and turns the shot into hand-painted animation: flat posterized paint,
// inked contours and an outer line, held "on twos" like 12 fps cel. A second stroke wipes it back.
FX.def("rd_cel-shade", {
  name: "Cel Shade", cat: "person",
  desc: "An ink stroke wipes across the shot and flips him into hand-painted cel animation: flat posterized paint, inked contours, a bold outline and 12 fps held frames, then wipes back.",
  use: "Playful switches, 'main character' moments and anime or comic references: a stylised look that still keeps his performance.",
  needs: ["cut"],
  params: { fps: 12 },
  pre: 0.02, post: 0.08,
  sfx: [["pv-swipe", 0.0, -15, -0.4], ["pv-pop2", 0.2, -19], ["pv-tick", 0.5, -24], ["pv-swipe", 0.96, -17, 0.4]],
  setup(L) {
    const svg = el("div", "abs", L.OV);
    svg.style.cssText = "left:0;top:0;width:0;height:0;overflow:hidden;";
    svg.innerHTML = `<svg width="0" height="0" style="position:absolute"><defs>
      <filter id="rdCelP" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB">
        <feGaussianBlur in="SourceGraphic" stdDeviation="2.4" result="sm"/>
        <feColorMatrix in="sm" type="matrix" values="0.34 0.66 0.12 0 0  0.34 0.66 0.12 0 0  0.34 0.66 0.12 0 0  0 0 0 1 0" result="lum"/>
        <feComponentTransfer in="lum" result="post">
          <feFuncR type="discrete" tableValues="0.043 0.043 0.26 0.43 0.66 0.86 0.95 0.95"/>
          <feFuncG type="discrete" tableValues="0.027 0.027 0.035 0.063 0.24 0.62 0.93 0.93"/>
          <feFuncB type="discrete" tableValues="0.031 0.031 0.05 0.106 0.27 0.60 0.89 0.89"/>
        </feComponentTransfer>
        <feGaussianBlur in="lum" stdDeviation="1.2" result="lum2"/>
        <feConvolveMatrix in="lum2" order="3" kernelMatrix="1 1 1 1 -8 1 1 1 1" preserveAlpha="true" result="edge"/>
        <feColorMatrix in="edge" type="matrix" values="0 0 0 0 0.043  0 0 0 0 0.027  0 0 0 0 0.031  34 0 0 0 -0.55" result="lines0"/>
        <feComposite in="lines0" in2="SourceAlpha" operator="in" result="lines"/>
        <feMorphology in="SourceAlpha" operator="dilate" radius="4" result="dil"/>
        <feFlood flood-color="#0B0708" result="ink"/>
        <feComposite in="ink" in2="dil" operator="in" result="outline"/>
        <feMerge><feMergeNode in="outline"/><feMergeNode in="post"/><feMergeNode in="lines"/></feMerge>
      </filter>
      <filter id="rdCelB" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
        <feGaussianBlur in="SourceGraphic" stdDeviation="16" result="sm"/>
        <feColorMatrix in="sm" type="matrix" values="0.6 0.3 0.1 0 0  0.6 0.3 0.1 0 0  0.6 0.3 0.1 0 0  0 0 0 1 0" result="lum"/>
        <feComponentTransfer in="lum">
          <feFuncR type="discrete" tableValues="0.165 0.165 0.30 0.43 0.55 0.62 0.62 0.62 0.62 0.62"/>
          <feFuncG type="discrete" tableValues="0.024 0.024 0.04 0.063 0.09 0.11 0.11 0.11 0.11 0.11"/>
          <feFuncB type="discrete" tableValues="0.043 0.043 0.06 0.106 0.13 0.15 0.15 0.15 0.15 0.15"/>
        </feComponentTransfer>
      </filter></defs></svg>`;
    const grp = el("div", "abs", L.IF); grp.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    // painted cel backdrop: hard-banded light pool on the wall, flat floor, inked seam
    const bg = el("div", "abs", grp); bg.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:" +
      "radial-gradient(86% 50% at 50% 40%, #A3202E 0 30%, #85172A 30% 62%, #5E0F1B 62%);";
    const fl = el("div", "abs", bg); fl.style.cssText = "left:0;top:1566px;width:1080px;height:354px;background:" +
      "radial-gradient(70% 90% at 50% 0%, #7E1523 0 46%, #5F0E1A 46% 76%, #430913 76%);border-top:7px solid #0B0708;";
    const sh = el("div", "abs", bg); sh.style.cssText = "left:300px;top:1840px;width:520px;height:90px;border-radius:50%;background:#2A060B;";
    const per = el("div", "person", grp);
    // the ink brush stroke riding the wipe edge
    const stroke = el("div", "abs", L.OV);
    stroke.style.cssText = "left:0;top:-200px;width:22px;height:2400px;background:linear-gradient(90deg,rgba(11,7,8,0),#0B0708 30%,#0B0708 70%,rgba(11,7,8,0));transform-origin:50% 50%;";
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:72px;top:1430px;font:500 22px/1.75 var(--mono);letter-spacing:.24em;color:var(--ivory);text-transform:uppercase;white-space:nowrap";
    lab.innerHTML = `<div style="width:56px;height:1px;background:var(--ember);margin-bottom:16px"></div>Ink &amp; paint<br><span style="color:var(--muted)">Cel · 12 fps · on twos</span>`;
    return { grp, bg, per, stroke, lab };
  },
  frame(k, L, s) {
    const lt = k.lt;
    // held on twos: a new drawing every second source frame
    const f2 = k.ft - (k.ft % 2);
    L.person(s.per, f2);
    fx(s.bg, 1, 0);
    fx(s.per, 1, 0); s.per.style.filter = "url(#rdCelP)";
    // wipe in (left -> right), wipe out (left -> right) with a slight slant
    const tin = oQuint(clamp(lt / 0.24)), tout = ioCubic(clamp((lt - (k.d - 0.24)) / 0.24));
    const slant = 140;
    const xIn = lerp(-slant - 40, 1080 + 40, tin), xOut = lerp(-slant - 40, 1080 + 40, tout);
    // region shown as cel: x between xOut and xIn (slanted edges)
    const poly = `polygon(${xOut.toFixed(1)}px 0, ${xIn.toFixed(1) }px 0, ${(xIn + slant).toFixed(1)}px 1920px, ${(xOut + slant).toFixed(1)}px 1920px)`;
    s.grp.style.clipPath = poly;
    vis(s.grp, tin > 0 && tout < 1);
    // brush stroke on whichever edge is moving
    const moving = lt < 0.26 ? xIn : lt > k.d - 0.26 ? xOut : null;
    vis(s.stroke, moving !== null && lt >= 0);
    if (moving !== null) {
      const ang = Math.atan2(slant, 1920) * 180 / Math.PI;
      s.stroke.style.transform = `translateX(${(moving + slant / 2 - 11).toFixed(1)}px) rotate(${(-ang).toFixed(2)}deg)`;
      s.stroke.style.opacity = "0.9";
    }
    // a touch of punch on the frame as it flips
    const pop = Math.sin(Math.PI * clamp((lt - 0.08) / 0.3));
    L.cam({ s: 1 + 0.018 * pop });
    const la = k.env(0.3, 0.22, oExpo);
    fx(s.lab, la * clamp((lt - 0.12) / 0.16), 0, `translateY(${((1 - la) * 20).toFixed(1)}px)`);
  },
});
