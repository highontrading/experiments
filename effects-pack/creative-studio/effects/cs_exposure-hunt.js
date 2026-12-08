// Exposure Hunt: the camera's auto-exposure hunts. The window blows the shot out to warm white with halation, the meter
// overcorrects into a dark dip, swings back, and settles, while an EV scale and readout tick along and the AE box locks.
FX.def("cs_exposure-hunt", {
  name: "Exposure Hunt", cat: "camera",
  desc: "Auto-exposure hunts like a real camera: the window light blows the whole shot out to warm white with red-orange halation, the meter overshoots into a dark dip, swings back and settles, while an EV scale needle and readout tick in thirds of a stop and the AE box locks on his face.",
  use: "Realisations, 'too bright / wake-up' moments, reveals or any beat that should feel like the camera itself reacting.",
  needs: ["head"],
  params: {},
  pre: 0.0, post: 0.08,
  sfx: [["pv-glow", 0.0, -16, 0.4], ["pv-tick", 0.14, -22], ["pv-tick2", 0.3, -22], ["pv-tick", 0.46, -22], ["pv-tick2", 0.62, -23], ["pv-click", 0.9, -17]],
  setup(L) {
    // halation: the frame itself, blurred, warmed and screened over the shot
    const hal = el("div", "abs", L.OV);
    hal.style.cssText = "left:0;top:0;width:1080px;height:1920px;background-size:100% 100%;mix-blend-mode:screen;";
    const wash = el("div", "abs", L.OV);
    wash.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:radial-gradient(90% 70% at 92% 40%, rgba(255,236,206,1), rgba(255,214,170,.65) 50%, rgba(255,200,150,.35));mix-blend-mode:screen;";
    // AE box on the face
    const ae = el("div", "abs", L.OV);
    ae.style.cssText = "left:0;top:0;width:220px;height:240px;";
    const c = "position:absolute;width:40px;height:40px;border-color:rgba(244,235,221,.95);border-style:solid;filter:drop-shadow(0 1px 4px rgba(24,12,4,.6));";
    ae.innerHTML = `<i style="${c}left:0;top:0;border-width:4px 0 0 4px"></i><i style="${c}right:0;top:0;border-width:4px 4px 0 0"></i>
      <i style="${c}left:0;bottom:0;border-width:0 0 4px 4px"></i><i style="${c}right:0;bottom:0;border-width:0 4px 4px 0"></i>
      <div class="lb" style="position:absolute;left:0;top:-38px;font:700 20px/1 var(--mono);letter-spacing:.2em;color:var(--cream);text-shadow:0 1px 6px rgba(24,12,4,.7);white-space:nowrap">AE</div>`;
    // EV scale pill in the lower band
    const pill = el("div", "abs", L.OV);
    pill.style.cssText = "left:150px;top:1388px;width:780px;height:120px;border-radius:999px;background:rgba(30,20,12,.55);border:1px solid rgba(244,235,221,.22);" +
      "backdrop-filter:blur(20px) saturate(1.2);-webkit-backdrop-filter:blur(20px) saturate(1.2);box-shadow:var(--shadow), inset 0 1px 0 rgba(255,240,220,.1);";
    let ticks = "";
    for (let i = -9; i <= 9; i++) { const x = 230 + (i + 9) / 18 * 330, major = i % 3 === 0;
      ticks += `<div style="position:absolute;left:${x.toFixed(1)}px;top:${major ? 40 : 46}px;width:2px;height:${major ? 22 : 12}px;margin-left:-1px;background:rgba(244,235,221,${major ? .85 : .45})"></div>`;
      if (major) ticks += `<div style="position:absolute;left:${x.toFixed(1)}px;top:70px;width:40px;margin-left:-20px;text-align:center;font:500 20px/1 var(--mono);color:rgba(244,235,221,.62)">${i === 0 ? "0" : (i > 0 ? "+" : "−") + Math.abs(i / 3)}</div>`; }
    pill.innerHTML = `<div style="position:absolute;left:44px;top:34px;font:700 22px/1 var(--mono);letter-spacing:.2em;color:var(--bone)">EV</div>
      <div style="position:absolute;left:44px;top:66px;font:500 20px/1 var(--mono);letter-spacing:.14em;color:var(--faint)">AUTO</div>
      ${ticks}
      <div class="nd" style="position:absolute;left:395px;top:22px;width:0;height:0;margin-left:-8px;border-left:8px solid transparent;border-right:8px solid transparent;border-top:12px solid var(--vermilion)"></div>
      <div class="v" style="position:absolute;right:46px;top:24px;font:400 70px/1 var(--serif);color:var(--cream);letter-spacing:-.01em;font-variant-numeric:tabular-nums;text-align:right;width:160px">0.0</div>`;
    return { hal, wash, ae, lb: ae.querySelector(".lb"), pill, nd: pill.querySelector(".nd"), v: pill.querySelector(".v") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    // exposure error in stops: a fast blow-out, then a damped hunt that is forced to settle before the exit
    const up = oCubic(clamp(lt / 0.12));
    const tt = Math.max(0, lt - 0.12);
    const settle = 1 - ioCubic(clamp((lt - 0.7) / 0.3));
    let e = lt < 0.12 ? 2.1 * up : 2.1 * Math.exp(-1.6 * tt) * Math.cos(8.6 * tt) * settle;
    if (lt > d) e = 0;
    // footage response
    const br = Math.pow(2, e * (e > 0 ? 0.62 : 0.85));
    const pos = Math.max(0, e), neg = Math.max(0, -e);
    L.video({ filter: `brightness(${br.toFixed(3)}) contrast(${(1 - pos * 0.16 + neg * 0.1).toFixed(3)}) saturate(${(1 - pos * 0.18 + neg * 0.08).toFixed(3)}) sepia(${(pos * 0.14).toFixed(3)})` });
    L.frameEl(s.hal);
    s.hal.style.filter = `blur(28px) brightness(${(0.9 + pos * 0.35).toFixed(3)}) sepia(.6) saturate(2.2) hue-rotate(-12deg)`;
    s.hal.style.opacity = (clamp(pos / 2.1) * 0.75).toFixed(3);
    s.wash.style.opacity = (clamp(pos / 2.1) ** 1.4 * 0.55).toFixed(3);
    // UI
    const uin = oExpo(clamp(lt / 0.26)), uout = k.out(0.16, iCubic);
    const ua = Math.min(clamp(lt / 0.08), 1 - uout);
    // readout quantised to thirds of a stop, like a real meter
    const q = Math.round(e * 3) / 3;
    txt(s.v, (q > 0.01 ? "+" : q < -0.01 ? "−" : "") + Math.abs(q).toFixed(1));
    s.nd.style.left = (395 + clamp(q / 3, -1, 1) * 165).toFixed(1) + "px";
    fx(s.pill, ua, 0, `translateY(${((1 - uin) * 40 + uout * 20).toFixed(1)}px)`);
    // AE box: hunts (breathes) with the exposure, then locks with a tight pop
    const [hx, ht, hw, hc] = k.head;
    const lock = lt > 0.9;
    const lp = lock ? spring(lt - 0.9, 0.45, 26) : 0;
    const hunt = 1 + 0.05 * Math.sin(lt * 26) * (lock ? 0 : 1);
    const sc = (lock ? lerp(1.08, 0.94, lp) : 1.08 * hunt) * lerp(1.35, 1, uin);
    txt(s.lb, lock ? "AE · LOCK" : "AE");
    const cy = (ht + hc) / 2 + 6;
    fx(s.ae, ua, 0, `translate(${(hx - 110).toFixed(1)}px, ${(cy - 120).toFixed(1)}px) scale(${sc.toFixed(4)})`);
  },
});
