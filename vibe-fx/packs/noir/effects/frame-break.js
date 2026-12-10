// Frame Break: the shot shrinks into an ivory-bordered print and the speaker steps forward out of it, head and shoulders breaking the frame.
FX.def("frame-break", {
  name: "Frame Break", cat: "person",
  desc: "The shot shrinks into an ivory-bordered print floating in a darkened room, then the speaker steps forward out of it: head and shoulders break over the top edge and cast a shadow on the frame, before the print grows back into the shot.",
  use: "Big entrances, finales and 'breaking out' or 'beyond the template' moments.",
  needs: ["cut", "plate"],
  params: { caption: "PL. 12" },
  pre: 0.02, post: 0.06,
  sfx: [["pv-whoosh", 0.0, -16], ["pv-thump", 0.3, -15], ["pv-riser", 0.32, -24], ["pv-pop2", 0.5, -17], ["pv-tick", 0.78, -22], ["pv-reverse", 1.38, -18], ["pv-thump", 1.7, -18]],
  setup(L) {
    const bg = el("div", "abs", L.OV);
    bg.style.cssText = "left:-60px;top:-60px;width:1200px;height:2040px;background-size:100% 100%;";
    const vig = el("div", "abs", L.OV);
    vig.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:radial-gradient(70% 50% at 50% 58%, transparent 30%, rgba(0,0,0,.65) 100%)";
    const panel = el("div", "abs", L.OV); panel.style.cssText = "overflow:hidden;background:#0A0A0B";
    const plate = el("div", "abs", panel); plate.style.cssText = "left:0;top:0;width:1080px;height:1920px;background-size:100% 100%;transform-origin:0 0";
    const shade = el("div", "abs", panel); shade.style.cssText = "left:0;top:0;width:100%;height:100%;background:linear-gradient(180deg,rgba(0,0,0,.35),transparent 30%)";
    const border = el("div", "abs", L.OV);
    border.style.cssText = "box-sizing:border-box;border:solid #EFE9DD;border-radius:3px;box-shadow:0 40px 110px rgba(0,0,0,.7),0 10px 30px rgba(0,0,0,.45),inset 0 0 0 1px rgba(0,0,0,.25)";
    const cap = el("div", "abs", L.OV);
    cap.style.cssText = "font:500 22px var(--mono);letter-spacing:.2em;color:var(--ivory);white-space:nowrap;display:flex;align-items:center;gap:12px";
    cap.innerHTML = `<span style="width:9px;height:9px;border-radius:50%;background:var(--ember);box-shadow:0 0 12px var(--ember)"></span>${this.params.caption}`;
    const per = el("div", "person", L.OV);
    per.style.transformOrigin = "0 0";
    return { bg, vig, panel, plate, shade, border, cap, per };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    // m: 0 = full shot, 1 = framed print. st: step-out amount
    const back = ioCubic(clamp((lt - (d - 0.36)) / 0.36));
    const m = clamp(spring(lt - 0.02, 0.74, 11), 0, 1.06) * (1 - back);
    const st = spring(lt - 0.34, 0.6, 11) * (1 - ioCubic(clamp((lt - (d - 0.5)) / 0.26)));
    const on = m > 0.0008;
    [s.bg, s.vig, s.panel, s.border, s.cap, s.per].forEach(e => vis(e, on));
    if (!on) return;
    L.video({ hide: true });
    const ox = 540, oy = 1010;
    const sc = lerp(1, 0.74, m);
    // print rectangle (screen px)
    const R0 = [0, 0, 1080, 1920], R1 = [170, 702, 910, 1556];
    const R = R0.map((v, i) => lerp(v, R1[i], clamp(m)));
    const [x0, y0, x1, y1] = R;
    // background: the empty room, deep out of focus and dark
    L.need(L.plateUrl);
    if (!s.bg.dataset.p) { s.bg.style.backgroundImage = `url("${L.plateUrl}")`; s.plate.style.backgroundImage = `url("${L.plateUrl}")`; s.bg.dataset.p = 1; }
    fx(s.bg, 1, 28 * clamp(m), "none");
    s.bg.style.filter = `blur(${(28 * clamp(m)).toFixed(1)}px) brightness(${(1 - 0.68 * clamp(m)).toFixed(3)})`;
    s.vig.style.opacity = clamp(m).toFixed(3);
    // the print (empty set inside; he is drawn separately so he can leave it)
    s.panel.style.left = x0.toFixed(1) + "px"; s.panel.style.top = y0.toFixed(1) + "px";
    s.panel.style.width = (x1 - x0).toFixed(1) + "px"; s.panel.style.height = (y1 - y0).toFixed(1) + "px";
    s.plate.style.transform = `translate(${(ox - sc * ox - x0).toFixed(2)}px,${(oy - sc * oy - y0).toFixed(2)}px) scale(${sc.toFixed(5)})`;
    s.shade.style.opacity = (clamp(st) * 0.9).toFixed(3);
    const bw = 16 * clamp(m);
    s.border.style.left = (x0 - bw).toFixed(1) + "px"; s.border.style.top = (y0 - bw).toFixed(1) + "px";
    s.border.style.width = (x1 - x0 + 2 * bw).toFixed(1) + "px"; s.border.style.height = (y1 - y0 + 2 * bw).toFixed(1) + "px";
    s.border.style.borderWidth = bw.toFixed(2) + "px";
    // caption above the print, left
    const ca = clamp((m - 0.7) / 0.3) * clamp((lt - 0.4) / 0.25) * (1 - back);
    fx(s.cap, ca, 0, `translate(${(x0 + 30).toFixed(1)}px,${(y1 - 62 + (1 - ca) * 10).toFixed(1)}px)`);
    // him: same framing as the print, then stepping forward (scaled about his feet at the bottom edge) and up
    L.person(s.per, k.ft);
    const drift = ioSine(clamp((lt - 0.6) / 0.8)) * (1 - back);
    const ss = 1 + 0.13 * st + 0.03 * drift, fx0 = 540, fy0 = y1;
    // world -> print: p' = o + sc (p - o); then step: p'' = f + ss (p' - f) - lift
    const A = sc * ss, tx = fx0 + ss * (ox - sc * ox - fx0), ty = fy0 + ss * (oy - sc * oy - fy0) - 36 * st - 12 * drift;
    s.per.style.transform = `translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) scale(${A.toFixed(5)})`;
    // only the print's bottom edge clips him: anything above or beside the frame breaks out
    const cut = (y1 - ty) / A;   // bottom edge in the person's local px
    s.per.style.clipPath = `inset(0 0 ${Math.max(0, 1920 - cut).toFixed(1)}px 0)`;
    s.per.style.filter = st > 0.01 ? `drop-shadow(0 ${(24 * st).toFixed(1)}px ${(30 * st).toFixed(1)}px rgba(0,0,0,${(0.55 * clamp(st)).toFixed(2)}))` : "none";
  },
});
