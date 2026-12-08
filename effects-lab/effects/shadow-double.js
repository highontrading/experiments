// Shadow Double: a hard key light clicks on and throws his silhouette onto the wall behind him.
// The shadow is a time-delayed copy (it lags his movement), slides out from behind him, drifts, and slides back.
FX.def("shadow-double", {
  name: "Shadow Double", cat: "person",
  desc: "A key light clicks on and casts an oversized shadow double of the speaker on the wall behind them; it moves a beat late, like it has a mind of its own.",
  use: "Alter-ego, inner-voice or 'the other side of me' beats; any moment that should feel noir and a little uncanny.",
  needs: ["cut", "plate"],
  params: { delayFrames: 9 },   // how many footage frames (24 fps) the shadow lags behind him at full extension
  pre: 0.02, post: 0.1,
  sfx: [["pv-click", 0.0, -14, -0.3], ["pv-pad", 0.04, -22], ["pv-whoosh", 0.08, -22, 0.4], ["pv-reverse", 0.92, -22, 0.3]],
  setup(L) {
    // wrapper masks the shadow so it lives on the wall only (fades out where the floor begins)
    const wrap = el("div", "abs", L.IB);
    wrap.style.cssText = "left:0;top:0;width:1080px;height:1920px;" +
      "-webkit-mask-image:linear-gradient(180deg,#000 0,#000 1290px,transparent 1370px);mask-image:linear-gradient(180deg,#000 0,#000 1290px,transparent 1370px);";
    const soft = el("div", "person", wrap), core = el("div", "person", wrap);
    const lab = el("div", "abs label", L.OV);
    lab.style.cssText += ";left:72px;top:1468px;display:flex;align-items:center;gap:14px;white-space:nowrap;";
    lab.innerHTML = `<span class="dot"></span><span style="color:var(--ivory)">KEY LIGHT</span><span>· SHADOW</span><span class="dl" style="color:var(--ivory)">+0F</span>`;
    return { wrap, soft, core, lab, dl: lab.querySelector(".dl"), delay: Math.max(0, +this.params.delayFrames || 0) };
  },
  frame(k, L, s) {
    L.cut(true);
    const [hx, ht] = k.head;
    const on = k.env(0.1, 0.22, oExpo, iCubic);           // the light
    const sh = spring(k.lt - 0.05, 0.62, 11);              // shadow slides out with mass
    const back = k.out(0.3, ioCubic);                       // ...and back in
    const off = sh * (1 - back);
    // the light drifts a little to camera-left, so the shadow keeps travelling right while held
    const drift = ioSine(clamp((k.lt - 0.2) / 0.8));
    const dx = (150 + 46 * drift) * off, dy = (-24 - 10 * drift) * off, sc = 1 + 0.065 * off;
    const lagF = Math.round(s.delay * clamp(off * 1.4));
    const f = Math.max(0, k.ft - lagF);
    // light pool on the wall (behind him) + the shadow cutting through it
    const c = L.cb;
    if (on > 0.001) {
      const lx = 700 + 40 * drift, ly = 760;
      const g = c.createRadialGradient(lx, ly, 20, lx, ly, 720);
      g.addColorStop(0, `rgba(255,236,214,${(0.2 * on).toFixed(3)})`);
      g.addColorStop(0.45, `rgba(255,226,196,${(0.09 * on).toFixed(3)})`);
      g.addColorStop(1, "rgba(255,220,190,0)");
      c.globalCompositeOperation = "screen"; c.fillStyle = g; c.fillRect(0, 0, 1080, 1360);
      // floor catches a little spill
      const g2 = c.createRadialGradient(560, 1420, 10, 560, 1420, 520);
      g2.addColorStop(0, `rgba(255,232,206,${(0.07 * on).toFixed(3)})`); g2.addColorStop(1, "rgba(255,232,206,0)");
      c.fillStyle = g2; c.fillRect(0, 1300, 1080, 620);
      c.globalCompositeOperation = "source-over";
    }
    const tf = (extra) => `translate(${(dx + extra).toFixed(1)}px,${(dy - extra * 0.3).toFixed(1)}px) scale(${sc.toFixed(4)})`;
    for (const d of [s.soft, s.core]) { d.style.transformOrigin = `${hx}px 1340px`; L.person(d, f); }
    s.core.style.transform = tf(0);
    s.soft.style.transform = tf(18 * off);
    s.core.style.filter = `brightness(0) blur(${(2.2 + 4 * (1 - clamp(sh))).toFixed(2)}px)`;
    s.soft.style.filter = "brightness(0) blur(16px)";
    s.core.style.opacity = (0.62 * on * clamp(off * 3)).toFixed(3);
    s.soft.style.opacity = (0.4 * on * clamp(off * 3)).toFixed(3);
    // label
    const la = k.env(0.3, 0.2);
    txt(s.dl, `+${lagF}F`);
    fx(s.lab, la, 0, `translateY(${((1 - la) * 16).toFixed(1)}px)`);
  },
});
