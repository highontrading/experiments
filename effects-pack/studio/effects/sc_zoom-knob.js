// Zoom Knob: a brushed-aluminium knob with a knurled rim appears beside him and clicks through detents; the camera
// zooms in step with every click, then the knob spins back and the shot returns to wide.
FX.def("sc_zoom-knob", {
  name: "Zoom Knob", cat: "ui",
  desc: "A brushed-aluminium knob with a knurled rim and a copper index mark appears beside him and clicks through three detents; the camera punches in step with every click (100% to 180%), then the knob spins back and the shot eases out to wide.",
  use: "Emphasis punch-ins, 'let's zoom in on this', or any moment where turning something up should feel tactile.",
  needs: ["head"],
  params: { steps: [1.0, 1.22, 1.48, 1.8] },
  pre: 0.02, post: 0.1,
  sfx: [["pv-glass", 0.0, -19, -0.4], ["pv-click", 0.22, -15, -0.4], ["pv-click", 0.4, -15, -0.4], ["pv-click", 0.58, -14, -0.4], ["pv-reverse", 0.92, -18, -0.3], ["pv-thump", 1.18, -18]],
  setup(L) {
    const X = 96, Y = 430, D = 250;
    const w = el("div", "abs", L.OV);
    w.style.cssText = `left:${X}px;top:${Y}px;width:${D + 120}px;height:${D + 200}px;`;
    let ticks = "";
    for (let i = 0; i <= 24; i++) { const a = -135 + i * 11.25, big = i % 4 === 0;
      ticks += `<div style="position:absolute;left:${60 + D / 2 - 1}px;top:${60 + D / 2 - (D / 2 + 44)}px;width:2px;height:${big ? 16 : 9}px;background:rgba(18,24,32,${big ? .8 : .4});transform-origin:1px ${D / 2 + 44}px;transform:rotate(${a}deg)"></div>`; }
    const labs = ["100", "122", "148", "180"].map((t, i) => { const a = (-135 + i * 45) * Math.PI / 180, r = D / 2 + 74;
      return `<div style="position:absolute;left:${(60 + D / 2 + Math.sin(a) * r - 30).toFixed(0)}px;top:${(60 + D / 2 - Math.cos(a) * r - 12).toFixed(0)}px;width:60px;text-align:center;font:500 20px var(--mono);color:rgba(18,24,32,.72)">${t}</div>`; }).join("");
    w.innerHTML = `${ticks}${labs}
      <div class="sh" style="position:absolute;left:${60 + 26}px;top:${60 + 34}px;width:${D}px;height:${D}px;border-radius:50%;background:rgba(38,56,70,.4);filter:blur(22px)"></div>
      <div class="kn" style="position:absolute;left:60px;top:60px;width:${D}px;height:${D}px;border-radius:50%;
        background:repeating-conic-gradient(from 0deg,#8E9AA3 0deg 1.2deg,#C9D1D6 1.2deg 2.4deg);
        box-shadow:inset 0 2px 1px rgba(255,255,255,.7),inset 0 -3px 6px rgba(18,24,32,.35),0 2px 3px rgba(18,24,32,.3)">
        <div class="face" style="position:absolute;left:18px;top:18px;right:18px;bottom:18px;border-radius:50%;
          background:conic-gradient(from 20deg,#E9EEF1,#AEB8BF 12%,#F4F7F8 26%,#9FA9B1 40%,#DDE3E7 52%,#A6B0B7 66%,#F2F5F6 78%,#B2BBC2 90%,#E9EEF1);
          box-shadow:inset 0 3px 6px rgba(255,255,255,.8),inset 0 -6px 14px rgba(18,24,32,.25),0 0 0 2px rgba(18,24,32,.18)">
          <div style="position:absolute;inset:0;border-radius:50%;background:repeating-radial-gradient(circle at 50% 50%,rgba(255,255,255,.07) 0 1px,rgba(0,0,0,.03) 1px 2px)"></div>
          <div style="position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#F7F9FA,#AEB8BF);box-shadow:inset 0 -2px 4px rgba(18,24,32,.25)"></div>
          <div style="position:absolute;left:50%;top:14px;width:8px;height:48px;margin-left:-4px;border-radius:4px;background:var(--copper);box-shadow:inset 0 1px 1px rgba(255,255,255,.35)"></div>
        </div></div>
      <div style="position:absolute;left:60px;top:${60 + D + 70}px;width:${D}px;text-align:center">
        <div class="v" style="font:400 92px/1 var(--serif);color:var(--ink);letter-spacing:-.02em"></div>
        <div style="font:500 20px var(--mono);letter-spacing:.24em;color:var(--slate);margin-top:8px">ZOOM</div></div>`;
    return { w, kn: w.querySelector(".kn"), sh: w.querySelector(".sh"), v: w.querySelector(".v") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, Z = this.params.steps;
    const ent = spring(lt, 0.62, 15), ex = iCubic(clamp((lt - (d - 0.16)) / 0.16));
    fx(s.w, clamp(lt / 0.08) * (1 - ex), ex * 6, `translate(${((1 - ent) * -40).toFixed(1)}px,${(ex * 20).toFixed(1)}px) scale(${(0.86 + 0.14 * ent).toFixed(4)})`);
    // detents at 0.22, 0.40, 0.58; spin back 0.92..1.18
    const T = [0.22, 0.4, 0.58];
    let step = 0; T.forEach((t, i) => { const p = clamp((lt - t) / 0.13); step += p >= 1 ? 1 : oBack(p, 2.2); });
    const back = ioCubic(clamp((lt - 0.92) / 0.26));
    const pos = step * (1 - back);                       // 0..3
    s.kn.style.transform = `rotate(${(-135 + pos * 45).toFixed(2)}deg)`;
    const zi = Math.min(2, Math.floor(pos)), zf = pos - zi;
    const zoom = lerp(Z[zi], Z[zi + 1], zf);
    L.cam({ s: zoom, ox: k.head[0], oy: k.head[1] + 140 });
    // readout: monotonic (the detent overshoot is visual only)
    let stepR = 0; T.forEach((t) => { stepR += oCubic(clamp((lt - t) / 0.13)); });
    const posR = stepR * (1 - back), ri = Math.min(2, Math.floor(posR));
    txt(s.v, Math.round(lerp(Z[ri], Z[ri + 1], posR - ri) * 100) + "%");
  },
});
