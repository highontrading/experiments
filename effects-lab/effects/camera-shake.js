// Camera Shake: an impact hit punches the lens in and throws the frame into a damped, multi-axis shake with real
// shutter motion blur (five sub-frame exposures), an aftershock, then handheld drift that settles to rest.
FX.def("camera-shake", {
  name: "Camera Shake", cat: "camera",
  desc: "An impact punches the lens in and throws the shot into a heavy, damped shake with true shutter motion blur, an aftershock, then settles back to a locked-off frame.",
  use: "Drops, reveals, bold claims or any hit on the beat: it gives a static shot physical weight.",
  needs: ["head"],
  params: { intensity: 1, label: "IMPACT" },   // intensity scales shake, punch, blur and the G readout (0.5 = gentle, 2 = violent)
  pre: 0.0, post: 0.06,
  sfx: [["impact", 0.04, -12], ["pv-thump", 0.05, -14], ["kick", 0.47, -17], ["pv-tick", 0.47, -24, 0.3]],
  setup(L) {
    // ghost exposures in OV (same transform as the world, offset in time) = shutter motion blur
    const taps = [1, 2, 3, 4].map(() => { const d = el("div", "abs", L.OV); d.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;"; return d; });
    const lab = el("div", "abs label", L.OV);
    lab.style.cssText += ";left:72px;top:1480px;white-space:nowrap;";
    lab.innerHTML = `<span class="dot" style="margin-right:14px;vertical-align:2px"></span><span class="v"></span>`;
    lab.querySelector(".v").textContent = String(this.params.label);
    const tick = el("div", "abs", L.OV);
    tick.style.cssText = "left:72px;top:1530px;width:300px;height:2px;background:var(--hair);";
    tick.innerHTML = `<div style="position:absolute;left:0;top:0;height:2px;width:100%;background:var(--ivory);transform-origin:0 50%" class="b"></div>`;
    return { taps, lab, v: lab.querySelector(".v"), bar: tick.querySelector(".b"), tick, I: +this.params.intensity, label: String(this.params.label) };
  },
  frame(k, L, s) {
    const d = k.d, I = s.I;
    const T0 = 0.04, T1 = 0.47;              // impact, aftershock
    const fade = 1 - ioCubic(clamp((k.lt - (d - 0.3)) / 0.3));   // everything returns to rest by t1
    const shake = (lt) => {
      const a = lt - T0, b = lt - T1;
      const e1 = a < 0 ? 0 : Math.exp(-a * 5.2) * Math.min(1, a / 0.025);
      const e2 = b < 0 ? 0 : 0.42 * Math.exp(-b * 7) * Math.min(1, b / 0.02);
      const hh = clamp(lt / 0.2);           // underlying handheld drift
      const w = 2 * Math.PI;
      const x = e1 * (40 * Math.sin(w * 7.1 * a + 0.4) + 12 * Math.sin(w * 13.3 * a + 1.7)) + e2 * 34 * Math.sin(w * 9.2 * b + 2.2)
        + hh * (5 * Math.sin(w * 1.3 * lt) + 3 * Math.sin(w * 2.9 * lt + 1));
      const y = e1 * (-34 * Math.cos(w * 6.3 * a) + 10 * Math.sin(w * 11.7 * a + .6)) + e2 * 26 * Math.sin(w * 8.1 * b + .3)
        + hh * (4 * Math.sin(w * 1.1 * lt + 2) + 2.5 * Math.sin(w * 3.3 * lt));
      const r = e1 * (1.3 * Math.sin(w * 5.2 * a + 1.1)) + e2 * 0.6 * Math.sin(w * 6.6 * b) + hh * 0.22 * Math.sin(w * 0.9 * lt + .5);
      // the lens punch: in hard on impact, relaxing to a slight push
      const pin = a < 0 ? 0 : oExpo(clamp(a / 0.05));
      const sc = 1 + pin * (0.06 + 0.085 * Math.exp(-Math.max(0, a) * 4)) + 0.03 * e2;
      return { x: x * fade * I, y: y * fade * I, r: r * fade * I, s: 1 + (sc - 1) * fade * I };
    };
    const c = shake(k.lt);
    const [hx, ht, , chin] = k.head, ox = hx, oy = (ht + chin) / 2;
    L.cam({ s: c.s, x: c.x, y: c.y, r: c.r, ox, oy });
    // shutter: 4 extra sub-exposures across 1/50 s, equal-weight accumulation (1/2, 1/3, 1/4, 1/5)
    const speed = Math.hypot(c.x - shake(k.lt - 0.004).x, c.y - shake(k.lt - 0.004).y);
    s.taps.forEach((tp, j) => {
      const q = shake(k.lt - (j + 1) * 0.005);
      const on = speed > 0.08 && k.lt > T0;
      if (!vis(tp, on)) return;
      L.frameEl(tp);
      tp.style.transform = `translate(${(q.x + ox).toFixed(2)}px,${(q.y + oy).toFixed(2)}px) rotate(${q.r.toFixed(3)}deg) scale(${q.s.toFixed(5)}) translate(${(-ox).toFixed(2)}px,${(-oy).toFixed(2)}px)`;
      tp.style.opacity = (1 / (j + 2)).toFixed(3);
    });
    // a light lens blur right on the hit
    const hit = Math.exp(-Math.max(0, k.lt - T0) * 18) * (k.lt > T0 ? 1 : 0);
    L.cam({ blur: 2.2 * hit * I });
    // label: g-force readout
    const lp = k.env(0.12, 0.18);
    const g = 1 + I * (5.6 * Math.exp(-Math.max(0, k.lt - T0) * 4) * (k.lt > T0 ? 1 : 0)) + I * (2.1 * Math.exp(-Math.max(0, k.lt - T1) * 6) * (k.lt > T1 ? 1 : 0));
    txt(s.v, `${s.label} · ${g.toFixed(1)} G`);
    fx(s.lab, lp * 0.95, 0, `translate(${(c.x * 0.15).toFixed(1)}px,${((1 - lp) * 14).toFixed(1)}px)`);
    s.bar.style.transform = `scaleX(${clamp((g - 1) / 5.6).toFixed(4)})`;
    s.bar.style.background = g > 4 ? "var(--ember)" : "var(--ivory)";
    fx(s.tick, lp * 0.9, 0);
  },
});
