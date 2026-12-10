// Ripple Drop: a glossy droplet falls onto the frame as if it were a water surface; concentric ripples refract the live
// shot outward, with light and claret shading on each crest and one ember ring on the first front.
FX.def("pk_ripple-drop", {
  name: "Ripple Drop", cat: "camera",
  desc: "A glossy water droplet falls onto the frame and lands on his chest as if the shot were a water surface: concentric ripples refract the live image outward with real light and claret shading on every crest, a fine ember ring leads the first wave and the surface stills again.",
  use: "Soft transitions, 'let that sink in', calm resets and dreamy beats: a gentle, physical way to punctuate a moment.",
  needs: [],
  params: { x: 540, y: 1010 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -24], ["bubble", 0.19, -16], ["pv-glass", 0.2, -21], ["pv-pad", 0.22, -24], ["bubble-pop", 0.42, -26, 0.3]],
  setup(L) {
    const P = this.params, CX = P.x, CY = P.y, DR = 20, NR = 74;
    const box = el("div", "abs", L.OV); box.style.cssText = "inset:0;overflow:hidden;";
    const ring = (x, y, r) => `M ${(x - r).toFixed(1)} ${y} a ${r} ${r} 0 1 0 ${(2 * r).toFixed(1)} 0 a ${r} ${r} 0 1 0 ${(-2 * r).toFixed(1)} 0`;
    const rings = [];
    for (let i = 0; i < NR; i++) {
      const ri = i * DR, ro = (i + 1) * DR + 1.2;
      const w = el("div", "abs", box);
      w.style.cssText = `inset:0;clip-path:path(evenodd, '${ring(CX, CY, ro)} ${i ? ring(CX, CY, ri) : ""} Z');display:none;`;
      const im = el("div", "abs", w);
      im.style.cssText = `inset:0;background-size:100% 100%;transform-origin:${CX}px ${CY}px;`;
      rings.push({ w, im, rm: (ri + ro) / 2 });
    }
    const cv = el("canvas", "", L.OV); cv.width = W; cv.height = H; cv.style.cssText = "position:absolute;left:0;top:0;mix-blend-mode:overlay;";
    // the droplet
    const drop = el("div", "abs", L.OV);
    drop.style.cssText = `left:${CX - 30}px;top:${CY - 82}px;width:60px;height:86px;transform-origin:50% 100%;`;
    drop.innerHTML = `<svg width="60" height="86" viewBox="0 0 60 86" style="overflow:visible">
      <defs><radialGradient id="rd-g" cx=".42" cy=".62" r=".6"><stop offset="0" stop-color="rgba(255,247,240,.10)"/><stop offset=".75" stop-color="rgba(255,240,236,.28)"/><stop offset="1" stop-color="rgba(142,36,64,.55)"/></radialGradient></defs>
      <path d="M30 2 C36 22 56 40 56 58 C56 74 44 84 30 84 C16 84 4 74 4 58 C4 40 24 22 30 2Z" fill="url(#rd-g)" stroke="rgba(255,247,240,.75)" stroke-width="1.4"/>
      <path d="M17 54 C16 46 20 38 25 32" fill="none" stroke="#FFF" stroke-width="4" stroke-linecap="round" opacity=".85"/>
      <circle cx="40" cy="68" r="3.2" fill="#FFF" opacity=".7"/></svg>`;
    // splash crown
    const r = rng(909), beads = [];
    for (let i = 0; i < 9; i++) { const b = el("div", "abs", L.OV);
      const sz = 7 + r() * 9; b.style.cssText = `left:${CX - sz / 2}px;top:${CY - sz / 2}px;width:${sz}px;height:${sz}px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#FFFFFF,rgba(255,247,240,.55) 45%,rgba(142,36,64,.35));display:none;`;
      beads.push({ b, a: -Math.PI / 2 + (i / 8 - .5) * 2.6 + (r() - .5) * .3, v: 260 + r() * 260 }); }
    return { box, rings, cv, g: cv.getContext("2d"), drop, beads, CX, CY };
  },
  frame(k, L, s) {
    const lt = k.lt, TH = 0.2, g = s.g, CX = s.CX, CY = s.CY;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
    // droplet fall: accelerating, stretched
    const fp = clamp(lt / TH);
    const dy = -(1 - fp * fp) * 1100;
    const dOn = lt < TH;
    s.drop.style.display = dOn ? "block" : "none";
    if (dOn) s.drop.style.transform = `translateY(${dy.toFixed(1)}px) scaleY(${(1.4 * (1 + 0.35 * fp)).toFixed(3)}) scaleX(${(1.4 * (1 - 0.12 * fp)).toFixed(3)})`;
    // splash beads
    const st = lt - TH;
    s.beads.forEach(o => { const on = st > 0 && st < 0.42; o.b.style.display = on ? "block" : "none"; if (!on) return;
      const x = Math.cos(o.a) * o.v * st, y = Math.sin(o.a) * o.v * st + 0.5 * 2600 * st * st;
      o.b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(1 - st / 0.5).toFixed(3)})`;
      o.b.style.opacity = (1 - clamp((st - 0.25) / 0.17)).toFixed(3); });
    // ripple field: two wave packets travelling outward
    const fade = 1 - k.out(0.2, ioCubic);
    const pk = [];
    if (st > 0) pk.push({ R: 1650 * st, A: 22 * Math.exp(-st * 2.0), sg: 85, lam: 110 });
    if (st > 0.16) pk.push({ R: 1500 * (st - 0.16), A: 13 * Math.exp(-(st - 0.16) * 2.2), sg: 70, lam: 90 });
    if (st > 0.36) pk.push({ R: 1300 * (st - 0.36), A: 7 * Math.exp(-(st - 0.36) * 2.4), sg: 55, lam: 72 });
    const disp = (r) => { let d = 0; for (const p of pk) { const u = r - p.R; d += p.A * Math.exp(-((u / p.sg) ** 2)) * Math.sin(2 * Math.PI * u / p.lam) * Math.min(1, r / 140); } return d * fade; };
    s.rings.forEach(o => {
      const d = disp(o.rm), on = Math.abs(d) > 0.25;
      o.w.style.display = on ? "block" : "none";
      if (!on) return;
      L.frameEl(o.im);
      o.im.style.transform = `scale(${(1 + d / Math.max(o.rm, 30)).toFixed(5)})`;
    });
    // crest shading: light on the rising slope, claret in the troughs
    if (pk.length) {
      g.lineWidth = 5;
      for (let r = 8; r < 1500; r += 5) {
        const sl = (disp(r + 2) - disp(r - 2)) / 4;
        if (Math.abs(sl) < 0.012) continue;
        g.strokeStyle = sl > 0 ? `rgba(255,250,246,${clamp(sl * 0.6, 0, .3).toFixed(3)})` : `rgba(90,19,42,${clamp(-sl * 0.5, 0, .22).toFixed(3)})`;
        g.beginPath(); g.arc(CX, CY, r, 0, Math.PI * 2); g.stroke();
      }
      // the ember lead ring on the first front
      const R0 = pk[0].R + 40, ea = clamp(1 - st / 0.5) * fade;
      if (ea > 0.01) { g.strokeStyle = `rgba(255,90,31,${(0.75 * ea).toFixed(3)})`; g.lineWidth = 2.2; g.beginPath(); g.arc(CX, CY, R0, 0, Math.PI * 2); g.stroke(); }
      // the impact point: a small bright meniscus
      const ia = clamp(1 - st / 0.3);
      if (ia > 0.01) { const gr = g.createRadialGradient(CX, CY, 0, CX, CY, 60); gr.addColorStop(0, `rgba(255,255,255,${(0.55 * ia).toFixed(3)})`); gr.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = gr; g.beginPath(); g.arc(CX, CY, 60, 0, Math.PI * 2); g.fill(); }
    }
  },
});
