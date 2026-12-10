// Droste: a gallery-framed copy of the shot unfolds on his chest, holding a copy of itself, and so on forever;
// the camera then spirals into the recursion by exactly two levels, which lands back on the live shot.
FX.def("rd_droste", {
  name: "Droste", cat: "frame",
  desc: "A gallery-framed copy of the shot unfolds on his chest, containing itself again and again, each frame turned a little further; the camera spirals into the recursion and lands seamlessly back on the live shot.",
  use: "Loops, 'deeper and deeper' ideas, self-reference, inception jokes and hypnotic transitions between two beats.",
  needs: [],
  params: { ratio: 0.42, twist: 11 },
  pre: 0.02, post: 0.06,
  sfx: [["pv-glass", 0.0, -17], ["pv-pop2", 0.06, -20], ["pv-pop3", 0.12, -22], ["pv-riser", 0.28, -20], ["pv-whoosh", 0.5, -18], ["pv-thump", 1.02, -16]],
  setup(L) {
    const N = 9, lv = [];
    for (let i = 1; i <= N; i++) {
      const d = el("div", "abs", L.OV);
      d.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:540px 1010px;background-size:100% 100%;" +
        // gallery frame: ink lip, ivory mat, champagne-gold fillet, dark outer edge, deep warm shadow
        "box-shadow:inset 0 0 0 3px rgba(11,7,8,.55), 0 0 0 34px #EFE9DD, 0 0 0 40px #C9A46A, 0 0 0 44px #5A3F22, 0 60px 120px 40px rgba(20,0,4,.55);";
      lv.push(d);
    }
    const tag = el("div", "abs", L.OV);
    tag.style.cssText = "left:72px;top:1452px;font:500 22px/1.7 var(--mono);letter-spacing:.24em;text-transform:uppercase;color:var(--ivory);white-space:nowrap;";
    tag.innerHTML = `<div style="width:56px;height:1px;background:var(--ivory);margin-bottom:18px"></div>Nº ∞<br><span style="color:var(--muted)">Mise en abyme</span>`;
    return { lv, tag };
  },
  frame(k, L, s) {
    const lt = k.lt, r = this.params.ratio, th = this.params.twist;
    const OX = 540, OY = 1010;
    const live = lt < k.d;
    // spiral zoom: exactly two levels, so level 2 ends at identity = the live shot
    const z = live ? 2 * ioCubic(clamp((lt - 0.3) / 0.76)) : 0;
    const col = clamp((lt - 0.98) / 0.14);                 // inner levels collapse just before the seamless landing
    s.lv.forEach((d, j) => {
      const i = j + 1;
      const grow = spring(lt - 0.02 - (i - 1) * 0.035, 0.8, 16);    // unfold outward-in
      let sc = Math.pow(r, i - z) * grow;
      if (i > 2) sc *= 1 - ioCubic(col);
      const show = live && sc > 0.002 && sc < 3.2 && grow > 0.001;
      vis(d, show);
      if (!show) return;
      L.frameEl(d);
      const rot = (i - z) * th * (0.4 + 0.6 * clamp(grow));
      d.style.transform = `rotate(${rot.toFixed(3)}deg) scale(${sc.toFixed(5)})`;
      d.style.opacity = clamp(grow * 3).toFixed(3);
    });
    if (live && z > 0) L.cam({ s: Math.pow(r, -z), r: -z * th, ox: OX, oy: OY });
    const ta = k.env(0.3, 0.2, oExpo);
    fx(s.tag, ta, 0, `translateY(${((1 - ta) * 20).toFixed(1)}px)`);
  },
});
