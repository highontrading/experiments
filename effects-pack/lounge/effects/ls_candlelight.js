// Candlelight: the room drops to candlelight; exposure dims and flickers warm across the wall and his face,
// and a tiny flame lights in the brass votive on the sideboard.
FX.def("ls_candlelight", {
  name: "Candlelight", cat: "camera",
  desc: "The lounge drops to candlelight: the exposure dims and warms, a tiny flame catches in the brass votive on the sideboard, and its flicker plays across the wall and his face while the colour temperature counts down to 1,850 K.",
  use: "Intimate, late-night or 'slow down' moments, confessions and storytelling beats that should feel close and warm.",
  needs: ["head"],
  params: { kelvin: 1850 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-reverse", 0.0, -20], ["snap", 0.14, -22, -0.3], ["pv-glow", 0.18, -18, -0.3], ["pv-pad", 0.3, -24], ["pv-whoosh", 0.98, -24]],
  setup(L) {
    const pool = el("div", "abs", L.IB);     // candle light on the wall and sideboard (behind him)
    pool.style.cssText = "left:-60px;top:500px;width:800px;height:640px;border-radius:50%;mix-blend-mode:screen;background:radial-gradient(closest-side,rgba(255,170,80,.55),rgba(255,140,50,.18) 45%,rgba(255,140,50,0));";
    const face = el("div", "abs", L.IF);     // flicker across his face, from the candle side (screen-left)
    face.style.cssText = "left:0;top:0;width:420px;height:420px;border-radius:50%;mix-blend-mode:soft-light;background:radial-gradient(closest-side,rgba(255,176,90,.95),rgba(255,150,60,.35) 55%,rgba(255,150,60,0));";
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:80px;top:1350px;white-space:nowrap;text-shadow:0 2px 14px rgba(20,10,3,.7)";
    lab.innerHTML = `<div style="font:500 21px var(--mono);letter-spacing:.22em;text-transform:uppercase;color:var(--bone);display:flex;align-items:center;gap:14px">
        <span style="width:28px;height:1px;background:var(--bone)"></span>Colour temp</div>
      <div style="display:flex;align-items:baseline;gap:10px;margin-top:10px"><span class="k" style="font:400 104px/1 var(--serif);color:var(--ivory)">2700</span>
      <span style="font:400 54px/1 var(--serif);font-style:italic;color:var(--bone)">K</span></div>`;
    return { pool, face, lab, k: lab.querySelector(".k") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, g = L.cb;
    const e = Math.min(ioCubic(clamp(lt / 0.26)), 1 - ioCubic(clamp((lt - (d - 0.24)) / 0.24)));
    const fl = (u) => 0.86 + 0.07 * Math.sin(u * 17.3) + 0.05 * Math.sin(u * 31.7 + 1.2) + 0.03 * Math.sin(u * 53.1 + 0.4) + 0.03 * (rng(k.F * 7 + 3)() - .5);
    const f = fl(k.t);
    // exposure drops and warms, breathing with the flame
    const b = 1 - 0.5 * e * (1.04 - 0.08 * f);
    L.video({ filter: e > 0.002 ? `brightness(${b.toFixed(3)}) sepia(${(0.22 * e).toFixed(3)}) saturate(${(1 + 0.15 * e).toFixed(3)}) contrast(${(1 + 0.06 * e).toFixed(3)})` : "" });
    L.grade({ vignette: 1 + 0.6 * e });
    L.cam({ s: 1 + 0.03 * e });
    // flame in the brass votive (x318-366, top ~815)
    const ig = clamp((lt - 0.14) / 0.14);           // ignition
    const fa = oCubic(ig) * (1 - clamp((lt - (d - 0.16)) / 0.14));
    const fx_ = 342, fy = 812;
    fx(s.pool, e * f * 0.95);
    const [hx, ht, hw, chin] = k.head;
    s.face.style.left = (hx - 300).toFixed(1) + "px"; s.face.style.top = ((ht + chin) / 2 - 210).toFixed(1) + "px";
    s.face.style.opacity = (e * (0.55 + 0.45 * (f - 0.8) * 3)).toFixed(3);
    if (fa > 0.002) {
      g.save();
      const gl = g.createRadialGradient(fx_, fy - 8, 0, fx_, fy - 8, 90 * f);
      gl.addColorStop(0, `rgba(255,200,120,${(0.65 * fa).toFixed(3)})`); gl.addColorStop(1, "rgba(255,154,60,0)");
      g.globalCompositeOperation = "screen"; g.fillStyle = gl; g.fillRect(fx_ - 100, fy - 110, 200, 200);
      g.globalCompositeOperation = "source-over";
      const sway = Math.sin(k.t * 9.1) * 1.6 + Math.sin(k.t * 23) * 0.8, hgt = (24 + 6 * (f - 0.86) * 8) * (0.4 + 0.6 * oBack(ig, 2));
      g.translate(fx_, fy);
      const fg = g.createLinearGradient(0, 0, 0, -hgt);
      fg.addColorStop(0, `rgba(255,150,60,${fa.toFixed(3)})`); fg.addColorStop(.35, `rgba(255,214,140,${fa.toFixed(3)})`); fg.addColorStop(1, `rgba(255,246,220,${(0.9 * fa).toFixed(3)})`);
      g.fillStyle = fg; g.shadowColor = "rgba(255,170,80,.9)"; g.shadowBlur = 14;
      g.beginPath(); g.moveTo(0, 2); g.bezierCurveTo(-7.5, -2, -6, -hgt * 0.45, sway, -hgt); g.bezierCurveTo(6, -hgt * 0.45, 7.5, -2, 0, 2); g.fill();
      g.shadowBlur = 0; g.fillStyle = `rgba(255,252,240,${(0.85 * fa).toFixed(3)})`;
      g.beginPath(); g.ellipse(sway * 0.3, -hgt * 0.3, 2.4, hgt * 0.22, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = `rgba(30,18,10,${fa.toFixed(3)})`; g.fillRect(-1, -1, 2, 5);  // wick
      g.restore();
    }
    // colour temperature readout
    const kp = ioCubic(clamp((lt - 0.08) / 0.6));
    txt(s.k, fmt(Math.round(lerp(2700, this.params.kelvin, kp) / 10) * 10));
    fx(s.lab, k.env(0.24, 0.18), 0, `translateY(${((1 - k.inn(0.36, oExpo)) * 18).toFixed(1)}px)`);
  },
});
