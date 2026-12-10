// Slit Scan: a scanning slit runs down the frame; every row it passes is re-timed and bends him into a liquid S-curve, then he snaps back.
FX.def("rd_slit-scan", {
  name: "Slit Scan", cat: "camera",
  desc: "A fine ivory scan slit travels down the frame and every row it passes slips out of time, bending him row by row into a liquid S-curve against the still crimson set before he springs back into shape.",
  use: "Trippy-but-tasteful transitions, time and memory beats, music drops: a camera trick that feels optical, not digital.",
  needs: ["cut", "plate"],
  params: {},
  pre: 0.02, post: 0.1,
  sfx: [["pv-riser", 0.0, -20], ["pv-swipe", 0.08, -18, -0.2], ["pv-glass", 0.66, -21], ["pv-reverse", 0.84, -18, 0.2], ["pv-thump", 1.08, -16]],
  setup(L) {
    const Y0 = 336, SH = 4, rows = [];
    const host = el("div", "abs", L.IF);
    host.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    for (let y = Y0; y < 1920; y += SH) {
      const r = el("div", "abs", host);
      r.style.cssText = `left:0;top:${y}px;width:1080px;height:${SH + 0.5}px;background-size:1080px 1920px;background-repeat:no-repeat;background-position:0 ${-y}px;`;
      r.dataset.y = y; rows.push(r);
    }
    const slit = el("div", "abs", L.OV);
    slit.style.cssText = "left:0;top:0;width:1080px;height:2px;background:linear-gradient(90deg,rgba(242,237,227,0),rgba(242,237,227,.95) 14%,rgba(242,237,227,.95) 86%,rgba(242,237,227,0));box-shadow:0 0 18px rgba(242,237,227,.35);";
    const glow = el("div", "abs", L.OV);
    glow.style.cssText = "left:0;top:0;width:1080px;height:160px;background:linear-gradient(180deg,rgba(242,237,227,0),rgba(242,237,227,.07));";
    const tagL = el("div", "abs", L.OV);
    tagL.style.cssText = "left:72px;top:0;font:500 20px var(--mono);letter-spacing:.24em;color:var(--ivory);text-transform:uppercase;white-space:nowrap;";
    tagL.innerHTML = `<span style="color:var(--champagne)">●</span>&nbsp; Slit 01`;
    const tagR = el("div", "abs", L.OV);
    tagR.style.cssText = "right:122px;top:0;font:500 20px var(--mono);letter-spacing:.2em;color:rgba(242,237,227,.75);white-space:nowrap;font-variant-numeric:tabular-nums;";
    return { rows, slit, glow, tagL, tagR, SH };
  },
  frame(k, L, s) {
    const lt = k.lt, url = L.cutUrl(k.ft);
    L.plate(true); L.video({ hide: true }); L.need(url);
    // slit position: sweeps down, then the warp relaxes with a spring
    const sp = ioCubic(clamp((lt - 0.06) / 0.62));
    const ys = lerp(372, 1960, sp);
    const relax = spring(lt - 0.72, 0.45, 15);          // 0 -> 1 with overshoot: rows snap back
    const A = 78 * (1 - relax) * (1 - clamp((lt - (k.d - 0.1)) / 0.1));
    const wob = lt * 4.2;
    s.rows.forEach(r => {
      const y = +r.dataset.y;
      if (r.dataset.u !== url) { r.style.backgroundImage = `url("${url}")`; r.dataset.u = url; }
      const passed = clamp((ys - y) / 260);           // rows behind the slit are out of time
      const w = ioSine(passed);
      const d = A * w * Math.sin((y - 300) / 1560 * Math.PI * 2.1 - wob) + A * 0.35 * w * Math.sin((y / 210) - wob * 1.7);
      r.style.transform = Math.abs(d) > 0.05 ? `translateX(${d.toFixed(2)}px)` : "none";
    });
    // scan slit + readouts
    const sv = lt > 0.04 && lt < 0.74;
    const sa = Math.min(clamp((lt - 0.04) / 0.06), 1 - clamp((lt - 0.66) / 0.08));
    fx(s.slit, sv ? sa : 0, 0, `translateY(${ys.toFixed(1)}px)`);
    fx(s.glow, sv ? sa : 0, 0, `translateY(${(ys - 160).toFixed(1)}px)`);
    fx(s.tagL, sv ? sa : 0, 0, `translateY(${(ys - 36).toFixed(1)}px)`);
    fx(s.tagR, sv ? sa : 0, 0, `translateY(${(ys - 36).toFixed(1)}px)`);
    txt(s.tagR, `Δt −${fmt(clamp((ys - 372) / 1588) * 0.48, 2)} s`);
    // a breath of camera drift during the warp
    L.cam({ s: 1 + 0.02 * Math.sin(Math.PI * clamp(lt / 1.1)) });
  },
});
