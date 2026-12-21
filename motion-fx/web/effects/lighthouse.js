// Lighthouse: the shot dims and a cone of light swings in from a pivot above, sweeping across the frame like a
// lighthouse beam; a line of text exists only inside the light, and the beam settles on it before snapping off.
FX.def("lighthouse", {
  name: "Lighthouse", cat: "decor",
  desc: "The shot dims and a soft cone of light swings down from a glowing pivot above, sweeping across the frame like a lighthouse beam through haze; a line of text exists only where the light falls, so it is revealed as the beam passes and settles on it, then the light snaps off.",
  use: "Hidden truths and reveals ('Every day your business remains invisible'), spotlighting one idea on a dark set.",
  needs: [],
  params: { small: "Every day your business", big: "remains invisible", accent: "3AB6FF" },
  pre: 0.04, post: 0.1, dur: 2.8,
  sfx: [["mfx-tape-stop", 0.0, -26, 0], ["mfx-glass", 0.05, -18, 0], ["mfx-whoosh", 0.12, -14, -0.5], ["mfx-bloom", 0.3, -17, 0],
        ["mfx-whoosh", 0.75, -18, 0.4], ["mfx-shimmer", 1.1, -21, 0], ["mfx-ping-3", 1.15, -19, 0], ["mfx-sub-kick", 2.3, -18, 0]],
  setup(L) {
    const A = "#" + this.params.accent;
    const root = el("div", "abs", L.OV); root.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    const dim = el("div", "abs", root); dim.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:#05070B";
    const beam = el("div", "abs", root); beam.style.cssText = "left:0;top:0;width:1080px;height:1920px;mix-blend-mode:screen";
    const haze = el("div", "abs", root); haze.style.cssText = "left:0;top:0;width:1080px;height:1920px;mix-blend-mode:screen";
    const text = el("div", "abs", root);
    text.style.cssText = "left:0;width:1080px;text-align:center;color:#FFFFFF";
    text.innerHTML = `<div style="font-family:var(--sans);font-weight:500;font-size:48px;letter-spacing:-.01em;opacity:.85">${this.params.small}</div>
      <div style="font-family:var(--sans);font-weight:800;font-size:104px;letter-spacing:-.045em;line-height:1.05">${this.params.big}</div>`;
    const piv = el("div", "abs", root);
    piv.style.cssText = `width:30px;height:30px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 30px ${rgba(A, .9)}, inset 0 0 12px ${rgba(A, .8)}`;
    return { root, dim, beam, haze, text, piv, A };
  },
  frame(k, L, s) {
    const t = k.lt, cy = k.head[1] + 40, px = 540, py = cy - 640;
    const on = oCubic(seg(t, 0, 0.12));
    const offT = k.t1 - 0.3, off = seg(k.t, offT, offT + 0.05) > 0 ? (Math.floor(k.F) % 2 ? 0.75 : 0) + seg(k.t, offT + 0.08, offT + 0.1) : 0;
    const live = on * (1 - clamp(off));
    s.dim.style.opacity = (0.72 * on * (1 - iCubic(seg(k.t, k.t1 - 0.2, k.t1)))).toFixed(3);
    // beam angle (0 = straight down): swings far left -> far right -> settles on the text with a damped overshoot
    const sweep = ioCubic(seg(t, 0.08, 0.85)), settle = spring(t - 0.85, 0.4, 9);
    const ang = t < 0.85 ? lerp(-62, 48, sweep) : lerp(48, 0, settle);
    const half = 15 + 19 * oCubic(seg(t, 0.85, 1.25));             // narrow while sweeping, opens wide as it settles
    const g = `conic-gradient(from ${(180 + ang - half - 6).toFixed(2)}deg at ${px}px ${py}px, transparent 0deg, rgba(255,255,255,.0) 1deg,
      rgba(255,255,255,.9) 7deg, rgba(255,255,255,.95) ${half * 2}deg, rgba(255,255,255,.0) ${half * 2 + 6}deg, transparent ${half * 2 + 7}deg)`;
    const fall = `radial-gradient(1400px 1900px at ${px}px ${py}px, #000 0%, rgba(0,0,0,.65) 55%, transparent 100%)`;
    s.beam.style.background = `${g}`;
    s.beam.style.webkitMaskImage = fall;
    s.beam.style.filter = `blur(6px) drop-shadow(0 0 30px ${rgba(s.A, .6)})`;
    s.beam.style.opacity = (0.55 * live).toFixed(3);
    s.haze.style.background = `radial-gradient(500px 300px at ${(px + Math.sin(ang * Math.PI / 180) * 900).toFixed(0)}px ${(py + Math.cos(ang * Math.PI / 180) * 900).toFixed(0)}px, ${rgba(s.A, .35)}, transparent)`;
    s.haze.style.opacity = live.toFixed(3);
    // the text only exists inside the light (same cone as a mask, slightly wider)
    s.text.style.top = `${cy - 90}px`;
    s.text.style.webkitMaskImage = `conic-gradient(from ${(180 + ang - half - 10).toFixed(2)}deg at ${px}px ${py - (cy - 90)}px, transparent 0deg, #000 8deg, #000 ${half * 2 + 6}deg, transparent ${half * 2 + 14}deg)`;
    s.text.style.opacity = live.toFixed(3);
    s.text.style.filter = glow(s.A, 0.25);
    s.piv.style.left = `${px - 15}px`; s.piv.style.top = `${py - 15}px`;
    s.piv.style.opacity = live.toFixed(3);
    s.piv.style.transform = `scale(${oBack(seg(t, 0, 0.2), 2).toFixed(3)})`;
  },
});
