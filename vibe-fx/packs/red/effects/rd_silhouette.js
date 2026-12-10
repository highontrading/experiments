// Silhouette: he drops to a solid ink silhouette against the crimson wall, an ivory rim light traces his edge, then colour floods back.
FX.def("rd_silhouette", {
  name: "Silhouette", cat: "person",
  desc: "He drops to a solid ink silhouette against the crimson wall while a thin ivory rim light wraps his edge, then colour floods back from the feet up.",
  use: "Mystery beats, reveals and 'who is this' openers: the graphic poster look in one second.",
  needs: ["cut"],
  params: {},
  pre: 0.02, post: 0.08,
  sfx: [["pv-thump", 0.0, -13], ["pv-shimmer", 0.12, -21], ["pv-reverse", 0.78, -21]],
  setup(L) {
    // rim: the cut-out, offset and brightened to ivory, sits BEHIND the ink silhouette so only a thin edge shows
    const rimL = el("div", "person", L.IB), rimR = el("div", "person", L.IB);
    const ink = el("div", "person", L.IF);
    const cap = el("div", "abs", L.OV);
    cap.style.cssText = "left:72px;top:1430px;font:500 22px/1.7 var(--mono);letter-spacing:.24em;color:var(--ivory);text-transform:uppercase;white-space:nowrap";
    cap.innerHTML = `<div style="width:56px;height:1px;background:var(--ivory);margin-bottom:18px"></div>Fig. 01<br><span style="color:var(--muted)">Ink on crimson</span>`;
    return { rimL, rimR, ink, cap };
  },
  frame(k, L, s) {
    const a = k.inn(0.16, oCubic), x = k.out(0.3, ioCubic);
    [s.rimL, s.rimR, s.ink].forEach(e => L.person(e));
    // rim light sweeps from left to right: the offset copies grow from 0 to 5 px
    const sw = ioSine(clamp((k.lt - 0.05) / 0.5));
    const rim = 5 * a * (1 - x);
    // NB: fx() resets style.filter, so set filters AFTER fx()
    fx(s.rimL, 0.95 * a * (1 - sw * 0.55) * (1 - x), 0, `translate(${(-rim).toFixed(2)}px, ${(-rim * 0.5).toFixed(2)}px)`);
    fx(s.rimR, 0.95 * a * (0.45 + sw * 0.55) * (1 - x), 0, `translate(${rim.toFixed(2)}px, ${(-rim * 0.5).toFixed(2)}px)`);
    s.rimL.style.filter = s.rimR.style.filter = "brightness(0) invert(0.95) sepia(0.15) blur(1px)";
    // the ink body
    fx(s.ink, a, 0);
    s.ink.style.filter = "brightness(0)";
    // exit: colour floods back from the feet up (clip the ink)
    const top = 1920 - x * 1700;
    const clip = x > 0 ? `inset(0 0 ${(1920 - top).toFixed(0)}px 0)` : "none";
    s.ink.style.clipPath = s.rimL.style.clipPath = s.rimR.style.clipPath = clip;
    // wall darkens a touch so the shape reads as a poster
    L.video({ filter: `brightness(${(1 - 0.18 * a * (1 - x)).toFixed(3)}) saturate(${(1 + 0.12 * a * (1 - x)).toFixed(3)})` });
    L.cam({ s: 1 + 0.025 * ioSine(k.p) });
    const ca = k.env(0.3, 0.2, oExpo);
    fx(s.cap, ca, 0, `translateY(${((1 - ca) * 24).toFixed(1)}px)`);
  },
});
