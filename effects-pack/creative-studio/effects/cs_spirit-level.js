// Spirit Level: the shot lurches off-level, a brass spirit level drops onto his armrest, its honey-coloured bubble
// wobbles back to centre and the whole frame rights itself with it.
FX.def("cs_spirit-level", {
  name: "Spirit Level", cat: "camera",
  desc: "The frame lurches off-level, a little brass-and-walnut spirit level drops onto his armrest with a soft thump, and as its honey-coloured bubble wobbles back between the lines the whole horizon swings level again.",
  use: "Getting things straight: 'let's level with you', balance, calm-down beats, fixing a crooked take, or any reset moment.",
  needs: [],
  params: {},
  pre: 0.0, post: 0.08,
  sfx: [["pv-whip", 0.0, -17], ["pv-thump", 0.24, -14], ["pv-click", 0.26, -21], ["pv-glass", 0.4, -24], ["pv-tick", 0.82, -22], ["pv-reverse", 1.0, -23]],
  setup(L) {
    const lv = el("div", "abs", L.IF);
    lv.style.cssText = "left:330px;top:1140px;width:240px;height:50px;transform-origin:120px 50px;";
    lv.innerHTML = `
      <div class="sh" style="position:absolute;left:-6px;top:38px;width:252px;height:22px;border-radius:50%;background:rgba(18,9,3,.75);filter:blur(5px)"></div>
      <div style="position:absolute;inset:0;border-radius:10px;background:linear-gradient(180deg,#5A3C24 0%,#3A2616 55%,#24170D 100%);box-shadow:inset 0 1px 0 rgba(255,220,170,.25), inset 0 -2px 4px rgba(0,0,0,.4)">
        <div style="position:absolute;left:0;top:0;width:34px;height:50px;border-radius:10px 4px 4px 10px;background:linear-gradient(100deg,#8E6630,#E3C08A 45%,#A97B42 80%,#6E4A20);box-shadow:inset -1px 0 0 rgba(60,35,10,.6)"></div>
        <div style="position:absolute;right:0;top:0;width:34px;height:50px;border-radius:4px 10px 10px 4px;background:linear-gradient(100deg,#8E6630,#E3C08A 30%,#FFF0D2 55%,#B88A47 85%);box-shadow:inset 1px 0 0 rgba(60,35,10,.6)"></div>
        <div style="position:absolute;left:34px;right:34px;top:4px;height:2px;background:linear-gradient(90deg,#B88A47,#F3D9A6,#B88A47)"></div>
        <div style="position:absolute;left:66px;top:9px;width:108px;height:32px;border-radius:16px;background:linear-gradient(90deg,#A97B42,#F3D9A6 60%,#A97B42);padding:3px">
          <div style="position:relative;width:102px;height:26px;border-radius:13px;overflow:hidden;background:linear-gradient(180deg,#B9822E 0%,#94601C 55%,#6E430F 100%);box-shadow:inset 0 3px 5px rgba(80,40,0,.45), inset 0 -2px 3px rgba(255,230,170,.4)">
            <div class="bub" style="position:absolute;top:4px;left:36px;width:30px;height:11px;border-radius:7px;background:radial-gradient(ellipse at 55% 35%,rgba(255,253,245,1),rgba(255,240,205,.92) 55%,rgba(255,226,160,.55));box-shadow:0 0 0 1px rgba(70,38,6,.55), 0 1px 3px rgba(60,30,4,.5)"></div>
            <div style="position:absolute;left:33px;top:0;width:2px;height:26px;background:rgba(40,22,8,.8)"></div>
            <div style="position:absolute;left:67px;top:0;width:2px;height:26px;background:rgba(40,22,8,.8)"></div>
            <div style="position:absolute;left:4px;right:4px;top:3px;height:4px;border-radius:2px;background:rgba(255,250,235,.45)"></div>
          </div></div>
        ${[44, 196].map(x => `<div style="position:absolute;left:${x}px;top:20px;width:8px;height:8px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#F6E2B4,#8E6630)"><div style="position:absolute;left:1px;top:3.4px;width:6px;height:1.2px;background:#4A2F12"></div></div>`).join("")}
      </div>`;
    // angle readout + true-level guide (screen space)
    const read = el("div", "abs", L.OV);
    read.style.cssText = "left:330px;top:1214px;width:240px;text-align:center;font:500 26px var(--mono);letter-spacing:.12em;white-space:nowrap;";
    const guide = el("div", "abs", L.OV);
    guide.style.cssText = "left:60px;width:960px;top:1157px;height:0;border-top:2px dashed rgba(244,235,221,.5);";
    return { lv, bub: lv.querySelector(".bub"), sh: lv.querySelector(".sh"), read, guide };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const live = lt < d + 0.06; vis(s.lv, live); vis(s.read, live); vis(s.guide, live);
    if (!live) return;
    // camera angle: lurch to -6 deg, then a damped return that starts once the level has landed
    const R0 = -6;
    const lurch = oExpo(clamp(lt / 0.16));
    const ret = lt < 0.34 ? 0 : spring(lt - 0.34, 0.42, 9);
    const r = R0 * lurch * (1 - ret);
    const fin = ioCubic(clamp((lt - (d - 0.12)) / 0.12));          // guarantee rest at t1
    const rr = r * (1 - fin);
    L.cam({ r: rr, s: 1 + 0.024 * Math.abs(rr), ox: 450, oy: 1157 });
    // the level drops onto the armrest
    const land = lt < 0.06 ? 0 : spring(lt - 0.06, 0.55, 20);
    const out = iCubic(clamp((lt - (d - 0.16)) / 0.16));
    const y = (1 - Math.min(land, 1.0)) * -260 - out * 30;
    s.lv.style.opacity = (clamp((lt - 0.06) / 0.05) * (1 - out)).toFixed(3);
    s.lv.style.transform = `translateY(${y.toFixed(1)}px) scale(1.22) rotate(${(1.2 + (1 - clamp(land)) * -8).toFixed(2)}deg)`;
    fx(s.sh, clamp(land) * 0.9);
    // bubble: runs to the high end with the screen tilt (lags, overshoots)
    const lag = lt < 0.34 ? r : R0 * lurch * (1 - (lt < 0.38 ? 0 : spring(lt - 0.38, 0.32, 10)));
    const bx = 36 + clamp(-lag * 5.5, -34, 34) * (1 - fin);
    s.bub.style.left = bx.toFixed(1) + "px";
    s.bub.style.width = (30 - Math.abs(bx - 36) * 0.1).toFixed(1) + "px";
    // readout: vermilion while off-level, cream when level
    const ang = Math.abs(rr) < 0.6 ? 0 : rr;
    txt(s.read, (ang === 0 ? "LEVEL  0.0" : (ang < 0 ? "−" : "+") + Math.abs(ang).toFixed(1)) + "°");
    s.read.style.color = Math.abs(ang) > 0 ? "var(--ember)" : "var(--ivory)";
    const ra = clamp((lt - 0.2) / 0.08) * (1 - out);
    fx(s.read, ra);
    fx(s.guide, clamp((lt - 0.1) / 0.1) * (1 - clamp((lt - 0.8) / 0.2)) * 0.9);
  },
});
