// Matte Flags: anodised graphite matte-box flags swing in from all four edges with soft, out-of-focus inner edges
// (they sit right in front of the lens), crop the frame to a cinema window, then open again.
FX.def("sc_matte-box", {
  name: "Matte Flags", cat: "frame",
  desc: "Anodised graphite matte-box flags swing in from all four edges with soft out-of-focus edges, as if mounted right in front of the lens, cropping the shot into a cinema window, then hinge open again.",
  use: "Cinematic beats, 'let's get serious' moments, or to frame the speaker tighter for a punchline.",
  needs: [],
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -18], ["pv-thump", 0.12, -15], ["pv-click", 0.2, -19, 0.3], ["pv-reverse", 0.86, -19], ["pv-click", 1.04, -21, -0.3]],
  setup(L) {
    const mk = (css, grad) => { const f = el("div", "abs", L.TOP);
      f.style.cssText = css + `;background:${grad};`; return f; };
    const tex = "repeating-linear-gradient(90deg,rgba(255,255,255,.018) 0 1px,transparent 1px 3px)";
    const top = mk("left:-200px;width:1480px;top:0;height:640px", `${tex},linear-gradient(0deg,rgba(27,35,44,0) 0px,#1B232C 46px,#1F2830 60%,#171E25 100%)`);
    const bot = mk("left:-200px;width:1480px;top:0;height:640px", `${tex},linear-gradient(180deg,rgba(27,35,44,0) 0px,#1B232C 46px,#1D262E 60%,#151B22 100%)`);
    const lef = mk("left:0;top:-200px;width:380px;height:2320px", `linear-gradient(270deg,rgba(27,35,44,0) 0px,#1B232C 40px,#192028 100%)`);
    const rig = mk("left:0;top:-200px;width:380px;height:2320px", `linear-gradient(90deg,rgba(27,35,44,0) 0px,#1B232C 40px,#192028 100%)`);
    // a highlight line along each flag's bevel
    [top, bot].forEach((f, i) => { const b = el("div", "abs", f);
      b.style.cssText = `left:0;right:0;height:2px;${i ? "top:44px" : "bottom:44px"};background:linear-gradient(90deg,rgba(245,247,246,0),rgba(245,247,246,.22) 30%,rgba(245,247,246,.08) 70%,rgba(245,247,246,0));`; });
    const tl = el("div", "abs", top);
    tl.style.cssText = "left:266px;bottom:118px;white-space:nowrap;";
    tl.innerHTML = `<div style="font:400 96px/116px var(--serif);color:var(--ivory);letter-spacing:-.015em">Matte <i>Flags</i></div>
      <div style="font:500 22px var(--mono);letter-spacing:.24em;color:rgba(245,247,246,.62);margin-top:4px">CINEMA WINDOW · 4 FLAGS</div>`;
    const bl = el("div", "abs", bot);
    bl.style.cssText = "left:296px;top:52px;display:flex;align-items:center;gap:14px;font:500 22px var(--mono);letter-spacing:.22em;color:rgba(245,247,246,.78);white-space:nowrap;";
    bl.innerHTML = `<span class="dot"></span>FLAGGED · T2.0 · 35MM`;
    // screws on the side flags
    [lef, rig].forEach((f, i) => { [0.3, 0.7].forEach(y => { const sc = el("div", "abs", f);
      sc.style.cssText = `${i ? "right" : "left"}:28px;top:${(200 + 1920 * y).toFixed(0)}px;width:14px;height:14px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#59646E,#20282F);box-shadow:0 1px 0 rgba(255,255,255,.08)`; }); });
    return { top, bot, lef, rig };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const op = ioCubic(clamp((lt - (d - 0.24)) / 0.22));
    const inP = (t0) => oExpo(clamp((lt - t0) / 0.26));
    const a = [inP(0.0), inP(0.04), inP(0.08), inP(0.1)].map(v => v * (1 - op));
    const vib = Math.sin(lt * 46) * Math.exp(-Math.max(0, lt - 0.26) * 14) * 3;
    // targets: top edge 470, bottom 1500, sides 84 / 996
    const tY = lerp(-660, 470 - 640, a[0]) + vib, bY = lerp(1920 + 20, 1500, a[1]) - vib;
    s.top.style.transform = `translateY(${tY.toFixed(1)}px) rotate(${((1 - a[0]) * -2).toFixed(2)}deg)`;
    s.bot.style.transform = `translateY(${bY.toFixed(1)}px) rotate(${((1 - a[1]) * 2).toFixed(2)}deg)`;
    s.lef.style.transform = `translateX(${lerp(-400, 84 - 380, a[2]).toFixed(1)}px)`;
    s.rig.style.transform = `translateX(${lerp(1080 + 20, 996, a[3]).toFixed(1)}px)`;
    [s.top, s.bot, s.lef, s.rig].forEach((f, i) => { f.style.filter = `drop-shadow(0 0 30px rgba(18,24,32,${(0.35 * a[i]).toFixed(3)}))`; });
    // slightly richer contrast inside the window while flagged (light cut by the flags)
    const m = Math.min(a[0], a[1]);
    if (m > 0.01) L.video({ filter: `contrast(${(1 + 0.06 * m).toFixed(3)}) brightness(${(1 - 0.03 * m).toFixed(3)})` });
    if (a[2] > 0.5) L.wm(true);
  },
});
