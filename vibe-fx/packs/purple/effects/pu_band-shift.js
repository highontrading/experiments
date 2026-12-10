// Band Shift: his body slices into horizontal bands that slide sideways in a staggered wave, then snap back into register.
FX.def("pu_band-shift", {
  name: "Band Shift", cat: "person",
  desc: "His figure slices into ten horizontal bands that glide sideways in a staggered wave with motion blur and hairline cut marks, then spring back into perfect register with a saffron 'aligned' tick.",
  use: "Glitch-free 'out of sync / back in sync' beats, remixes, identity or 'I contain multitudes' moments, and stylish rhythmic transitions.",
  needs: ["cut", "plate", "head"],
  params: { bands: 10, amplitude: 150 },
  pre: 0.02, post: 0.08,
  sfx: [["pv-swipe", 0.02, -16, -0.3], ["pv-whip", 0.12, -19, 0.3], ["pv-tick", 0.3, -22], ["pv-reverse", 0.56, -18], ["pv-thump", 0.8, -14], ["pv-click", 0.84, -18]],
  setup(L) {
    const N = 10, Y0 = 318, Y1 = 1712, HB = 548;   // first band keeps the whole head (down to the chin)
    const edge = (i) => i === 0 ? Y0 : HB + (Y1 - HB) * (i - 1) / (N - 1);
    // empty set patch where his body was (soft edges so it melts into the footage)
    const patch = el("div", "abs", L.IB);
    patch.style.cssText = `left:0;top:0;width:1080px;height:1920px;background-size:100% 100%;`;
    L.need(L.plateUrl); patch.style.backgroundImage = `url("${L.plateUrl}")`;
    const bands = [...Array(N)].map((_, i) => {
      const b = el("div", "person", L.IB);
      const a = edge(i), c = edge(i + 1);
      b.style.clipPath = `inset(${a.toFixed(1)}px 0 ${(1920 - c).toFixed(1)}px 0)`;
      return { b, a, c };
    });
    // cut marks at band boundaries (left + right of the figure)
    const marks = el("div", "abs", L.OV);
    marks.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const ml = [...Array(N + 1)].map((_, i) => {
      const y = edge(i);
      const m = el("div", "abs", marks);
      m.style.cssText = `left:0;top:${y.toFixed(1)}px;width:1080px;height:0;`;
      m.innerHTML = `<div class="l" style="position:absolute;top:-1px;height:1.5px;background:rgba(245,241,250,.7)"></div>
        <div class="r" style="position:absolute;top:-1px;height:1.5px;background:rgba(245,241,250,.7)"></div>
        <div class="n"></div>`;
      return { m, l: m.querySelector(".l"), r: m.querySelector(".r"), n: m.querySelector(".n") };
    });
    // readout
    const rd = el("div", "abs", L.OV);
    rd.style.cssText = "left:72px;top:1500px;display:flex;align-items:center;gap:14px;font:500 22px var(--mono);letter-spacing:.2em;text-transform:uppercase;color:var(--ivory);white-space:nowrap";
    rd.innerHTML = `<span class="dt" style="width:10px;height:10px;border-radius:50%;background:var(--lilac)"></span><span class="tx">Shift</span><span class="v" style="color:var(--lilac);font-variant-numeric:tabular-nums"></span>`;
    return { N, Y0, Y1, patch, bands, marks, ml, rd, dt: rd.querySelector(".dt"), tx: rd.querySelector(".tx"), v: rd.querySelector(".v") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const [bx0, , bx1] = k.body;
    const AMP = [120, -150, 170, -130, 150, -170, 130, -110, 160, -130];
    const off = (i, t) => {
      const tin = t - 0.04 - i * 0.03, tout = t - 0.5 - (s.N - 1 - i) * 0.026;
      const a = oExpo(clamp(tin / 0.3));
      const back = tout > 0 ? spring(tout, 0.5, 17) : 0;   // springs home with a little overshoot
      const sway = Math.sin(t * 5 + i * 0.7) * 10 * a * (1 - Math.min(1, back));
      return (AMP[i] * a + sway) * (1 - back);
    };
    const settled = lt > 0.96;
    // patch covers his original position while bands are displaced
    const pa = settled ? 0 : 1;
    const x0 = bx0 - 50, x1 = bx1 + 50;
    s.patch.style.opacity = pa;
    const mask = `linear-gradient(90deg,transparent ${x0 - 30}px,#000 ${x0 + 10}px,#000 ${x1 - 10}px,transparent ${x1 + 30}px)`;
    s.patch.style.webkitMaskImage = s.patch.style.maskImage = mask;
    s.patch.style.clipPath = `inset(${s.Y0 - 30}px 0 ${1920 - s.Y1 - 2}px 0)`;
    let maxAbs = 0;
    s.bands.forEach((bd, i) => {
      const dx = off(i, lt), v = (off(i, lt + 0.017) - off(i, lt - 0.017)) / 0.034;
      maxAbs = Math.max(maxAbs, Math.abs(dx));
      L.person(bd.b);
      bd.b.style.transform = `translateX(${dx.toFixed(1)}px)`;
      const mb = Math.min(5, Math.abs(v) / 900);
      bd.b.style.filter = mb > 0.2 ? `blur(${mb.toFixed(2)}px)` : "none";
      vis(bd.b, !settled);
    });
    if (!settled) L.video({}); // footage stays; the bands sit over the patch
    // cut marks follow the outer edge of the displaced bands
    const ma = k.env(0.16, 0.2);
    s.ml.forEach((m, i) => {
      const dA = i > 0 ? off(i - 1, lt) : 0, dB = i < s.N ? off(i, lt) : 0;
      const lx = Math.min(x0 + Math.min(dA, dB), x0) - 30, rx = Math.max(x1 + Math.max(dA, dB), x1) + 30;
      m.l.style.left = (lx - 44).toFixed(1) + "px"; m.l.style.width = "44px";
      m.r.style.left = rx.toFixed(1) + "px"; m.r.style.width = "44px";
      const al = settled ? 1 : 1;
      m.l.style.background = m.r.style.background = settled ? "rgba(255,181,71,.95)" : "rgba(245,241,250,.7)";
      m.m.style.opacity = (ma * al).toFixed(3);
    });
    // readout
    fx(s.rd, ma, 0, `translateY(${((1 - ma) * 16).toFixed(1)}px)`);
    if (settled) { txt(s.tx, "Aligned"); txt(s.v, "0 PX"); s.dt.style.background = "var(--saffron)"; s.dt.style.boxShadow = "0 0 14px rgba(255,181,71,.8)"; }
    else { txt(s.tx, "Shift"); txt(s.v, `±${Math.round(maxAbs)} PX`); s.dt.style.background = "var(--lilac)"; s.dt.style.boxShadow = "none"; }
  },
});
