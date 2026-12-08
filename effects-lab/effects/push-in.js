// Push In: a slow cinematic dolly toward the speaker with real parallax (the room moves less than he does),
// the vignette deepening as the frame closes in, and a quiet lens readout. Hard-cuts back to wide at t1.
FX.def("push-in", {
  name: "Push In", cat: "camera",
  desc: "A smooth cinematic dolly-in with true parallax: the speaker grows faster than the room behind them while the vignette deepens and a lens readout counts the focal length.",
  use: "Openers and emphasis beats: whenever the next line deserves the audience's full attention.",
  needs: ["cut", "plate", "head"],
  params: { from: 35, to: 50 },   // focal length readout in mm, counts from -> to
  pre: 0.0, post: 0.0,
  sfx: [["pv-whoosh", 0.0, -22], ["pv-pad", 0.02, -20], ["pv-tick", 0.12, -24, -0.4], ["pv-thump", 0.9, -20]],
  setup(L) {
    const vig = el("div", "abs", L.OV);
    vig.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:radial-gradient(70% 52% at 50% 40%, rgba(10,10,11,0) 40%, rgba(10,10,11,.55) 78%, rgba(6,6,7,.92) 100%);";
    const rd = el("div", "abs", L.OV);
    rd.style.cssText = "left:72px;top:1428px;width:560px;";
    rd.innerHTML = `
      <div style="display:flex;align-items:center;gap:14px;font:500 22px var(--mono);letter-spacing:.2em;color:var(--muted)">
        <span class="dot"></span><span style="color:var(--ivory)">DOLLY IN</span><span>· A-CAM</span></div>
      <div style="display:flex;align-items:baseline;gap:18px;margin-top:16px">
        <span class="fl" style="font:400 92px/1 var(--serif);color:var(--ivory);letter-spacing:-.02em">${Math.round(+this.params.from)}</span>
        <span style="font:500 24px var(--mono);letter-spacing:.18em;color:var(--muted)">MM</span>
        <span class="sp" style="font:500 22px var(--mono);letter-spacing:.16em;color:var(--faint);margin-left:10px">T2.0 · 24 FPS</span></div>
      <div class="tr" style="position:relative;margin-top:22px;width:420px;height:20px">
        <div style="position:absolute;left:0;right:0;top:9px;height:2px;background:var(--hair)"></div>
        ${[...Array(15)].map((_, i) => `<div style="position:absolute;left:${i * 30}px;top:${i % 7 ? 5 : 0}px;width:2px;height:${i % 7 ? 10 : 20}px;background:${i % 7 ? 'var(--faint)' : 'var(--muted)'}"></div>`).join("")}
        <div class="fill" style="position:absolute;left:0;top:9px;height:2px;width:420px;background:var(--ivory);transform-origin:0 50%"></div>
        <div class="mk" style="position:absolute;top:-4px;width:3px;height:28px;margin-left:-1px;background:var(--ember);box-shadow:0 0 14px rgba(255,90,31,.8)"></div>
      </div>`;
    return { from: +this.params.from, to: +this.params.to, vig, rd, fl: rd.querySelector(".fl"), fill: rd.querySelector(".fill"), mk: rd.querySelector(".mk") };
  },
  frame(k, L, s) {
    const [hx, ht, hw, chin] = k.head;
    // one continuous move: confident start, long glide (no stop: it hard-cuts at t1)
    const m = 1 - Math.pow(1 - k.p, 2.2);
    const live = k.t < k.t1 - 1e-6;
    // parallax dolly: the room scales 1 -> 1.07, the speaker another 1 -> 1.075 on top of that
    L.video({ hide: true });
    L.plate(true, `blur(${(3.2 * m).toFixed(2)}px) brightness(${(1 - 0.12 * m).toFixed(3)})`);
    const ps = 1 + 0.075 * m, ox = hx, oy = (ht + chin) / 2;
    L.cut(true, { transform: `translate(${ox}px,${oy}px) scale(${ps.toFixed(5)}) translate(${-ox}px,${-oy}px)` });
    L.cam({ s: 1 + 0.07 * m, ox, oy: oy + 40 });
    if (!live) { L.video({ hide: false }); L.plate(false); L.cut(false); }
    // vignette deepens with the push
    s.vig.style.opacity = (0.15 + 0.85 * m).toFixed(3);
    // lens readout
    const ea = k.inn(0.3, oExpo), ex = k.out(0.12, iCubic);
    fx(s.rd, ea * (1 - ex), (1 - ea) * 6, `translateY(${((1 - ea) * 24).toFixed(1)}px)`);
    txt(s.fl, String(Math.round(lerp(s.from, s.to, m))));
    s.fill.style.transform = `scaleX(${m.toFixed(4)})`;
    s.mk.style.left = (420 * m).toFixed(1) + "px";
  },
});
