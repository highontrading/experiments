// Glow Outline: the room dims, a crisp ivory edge traces out from his head along the whole silhouette,
// and an ember highlight runs around the contour like light along a filament.
FX.def("glow-outline", {
  name: "Glow Outline", cat: "person",
  desc: "The room dims as a crisp ivory hairline traces outward from the head around the speaker's silhouette, with a soft bloom and an ember highlight racing along the contour.",
  use: "Introductions and 'this is the one' moments: whenever the speaker should feel singled out, lit and premium.",
  needs: ["cut", "head"],
  pre: 0.0, post: 0.1,
  sfx: [["pv-glow", 0.0, -15], ["pv-shimmer", 0.12, -20, -0.2], ["pv-glass", 0.5, -21, 0.3], ["pv-reverse", 1.0, -22]],
  setup(L) {
    // dim the room only (IB sits behind the person cut-out)
    const dim = el("div", "abs", L.IB);
    dim.style.cssText = "inset:0;background:radial-gradient(70% 55% at 50% 45%, rgba(6,6,8,.55), rgba(4,4,5,.82));";
    const mk = (blur, spread, col, extra = "") => {
      const wrap = el("div", "abs", L.IB); wrap.style.cssText = "inset:0;";
      const p = el("div", "person", wrap);
      const d = spread;
      p.style.filter = `brightness(0) invert(1) drop-shadow(${d}px 0 0 ${col}) drop-shadow(-${d}px 0 0 ${col}) drop-shadow(0 ${d}px 0 ${col}) drop-shadow(0 -${d}px 0 ${col})` +
        (blur ? ` blur(${blur}px)` : "") + extra;
      return { wrap, p };
    };
    const bloom = mk(16, 6, "#F2EDE3");      // soft light falloff around the edge
    const line = mk(0, 2.2, "#F2EDE3");      // the crisp hairline
    const hot = mk(3, 4, "#FF5A1F", " saturate(1.4)");   // ember runner (masked to a travelling arc)
    const hotCore = mk(0, 2.4, "#FFD9C4");
    const lab = el("div", "abs label", L.OV);
    lab.style.cssText += ";left:72px;top:1470px;color:var(--ivory);white-space:nowrap;";
    lab.innerHTML = `<span class="dot" style="margin-right:16px;vertical-align:2px"></span>EDGE TRACE&nbsp;&nbsp;<span style="color:var(--muted)">· LIVE</span>`;
    const lab2 = el("div", "abs label", L.OV);
    lab2.style.cssText += ";right:132px;top:1470px;white-space:nowrap;";
    return { dim, bloom, line, hot, hotCore, lab, lab2 };
  },
  frame(k, L, s) {
    const [hx, ht, hw, chin] = k.head;
    const hy = (ht + chin) / 2;
    const ex = k.out(0.2, iCubic);
    const ea = k.env(0.18, 0.2);
    L.cut(true);
    fx(s.dim, ea * 0.9);
    // trace: the outline grows out from the head along the body (radial reveal with a soft front)
    const R = 30 + oCubic(clamp((k.lt - 0.01) / 0.62)) * 1700;
    const m = `radial-gradient(circle at ${hx.toFixed(0)}px ${hy.toFixed(0)}px, #000 ${R.toFixed(0)}px, transparent ${(R + 140).toFixed(0)}px)`;
    for (const l of [s.bloom, s.line]) { l.p && L.person(l.p); l.wrap.style.webkitMaskImage = m; l.wrap.style.maskImage = m; }
    // the hairline flashes a touch brighter at the trace front, then settles
    fx(s.line.wrap, (1 - ex) * clamp(k.lt / 0.06), ex * 6);
    fx(s.bloom.wrap, (0.42 + 0.25 * Math.exp(-k.lt * 4)) * (1 - ex), ex * 10);
    // ember runner: a comet-shaped arc travelling around the contour, centred on the body
    const run = clamp((k.lt - 0.18) / 0.86);
    const a = -40 + ioCubic(run) * 400;   // degrees, clockwise from top
    const cx = 540, cy = 1050;
    const cm = `conic-gradient(from ${a.toFixed(2)}deg at ${cx}px ${cy}px, transparent 0deg, rgba(0,0,0,.15) 8deg, #000 34deg, transparent 35.5deg, transparent 360deg)`;
    const cm2 = `conic-gradient(from ${(a + 26).toFixed(2)}deg at ${cx}px ${cy}px, transparent 0deg, #000 8deg, transparent 9.5deg, transparent 360deg)`;
    L.person(s.hot.p); L.person(s.hotCore.p);
    s.hot.wrap.style.webkitMaskImage = cm; s.hot.wrap.style.maskImage = cm;
    s.hotCore.wrap.style.webkitMaskImage = cm2; s.hotCore.wrap.style.maskImage = cm2;
    const ho = Math.sin(Math.PI * clamp(run * 1.02)) ** 0.5 * (1 - ex);
    fx(s.hot.wrap, ho * 0.95); fx(s.hotCore.wrap, ho);
    // labels
    const lp = k.env(0.3, 0.18, oExpo);
    fx(s.lab, lp, 0, `translateY(${((1 - lp) * 18).toFixed(1)}px)`);
    txt(s.lab2, `${String(Math.round(oCubic(clamp(k.lt / 0.55)) * 2148)).padStart(4, "0")} PTS`);
    fx(s.lab2, lp * 0.9, 0, `translateY(${((1 - lp) * 18).toFixed(1)}px)`);
  },
});
