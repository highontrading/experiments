// Tall Stretch: he dips, then stretches up like pulled taffy (neck and torso lengthen and thin, feet stay planted),
// wobbles at full height and snaps back with a squash. Done with a 60-slice mesh warp of the cut-out over the empty set.
FX.def("rd_tall-stretch", {
  name: "Tall Stretch", cat: "person",
  desc: "He dips, then stretches up like pulled taffy, his neck and torso lengthening and thinning while his feet stay planted, wobbles at full height and snaps back down with a rubbery squash.",
  use: "Comedy beats, 'level up' moments and growth or height jokes: elastic cartoon physics on real footage.",
  needs: ["cut", "plate", "head"],
  params: { amount: 0.25 },
  pre: 0.0, post: 0.08,
  sfx: [["pv-pop3", 0.0, -20], ["pv-riser", 0.08, -20], ["pv-swipe", 0.14, -18], ["pv-reverse", 0.76, -20], ["pv-thump", 0.86, -13], ["pv-pop", 0.9, -18]],
  setup(L) {
    const N = 60, Y0 = 300, Y1 = 1920, h = (Y1 - Y0) / N;
    const sl = [...Array(N)].map((_, i) => { const d = el("div", "person", L.IF);
      const a = Y0 + i * h, b = a + h;
      d.style.clipPath = `inset(${i === 0 ? 0 : (a - 0.6).toFixed(1)}px 0 ${(1920 - b - 0.6).toFixed(1)}px 0)`;
      return { d, a, b }; });
    return { sl, h };
  },
  frame(k, L, s) {
    const P = this.params, lt = k.lt;
    L.plate(true); L.video({ hide: true }); L.hud("min");
    const cx = k.head[0];
    // stretch amount over time: anticipation dip, overshooting stretch, taffy wobble, snap back with a squash
    const dip = -0.06 * Math.sin(Math.PI * clamp(lt / 0.13));
    const up = lt > 0.1 ? spring(lt - 0.1, 0.42, 12) : 0;
    const wob = lt > 0.45 ? 0.03 * Math.sin((lt - 0.45) * 15) * Math.exp(-(lt - 0.45) * 3) : 0;
    const back = lt > 0.8 ? spring(lt - 0.8, 0.32, 24) : 0;
    let A = (P.amount * up + wob) * (1 - back) + dip;
    A *= 1 - clamp((lt - 1.08) / 0.1);
    // weight of each height band: most stretch in the neck and upper torso, none at the feet
    const w = (y) => Math.exp(-Math.pow((y - 700) / 360, 2)) * 0.9 + Math.exp(-Math.pow((y - 1150) / 300, 2)) * 0.35;
    let bottom = 1920;
    for (let i = s.sl.length - 1; i >= 0; i--) {
      const S = s.sl[i], ym = (S.a + S.b) / 2;
      const f = Math.max(0.6, 1 + A * w(ym));
      const sx = 1 / Math.pow(f, 0.85);
      const hh = (S.b - S.a) * f, top = bottom - hh;
      L.person(S.d);
      S.d.style.transformOrigin = `${cx.toFixed(1)}px ${S.a.toFixed(1)}px`;
      S.d.style.transform = `translateY(${(top - S.a).toFixed(2)}px) scale(${sx.toFixed(4)}, ${f.toFixed(4)})`;
      bottom = top;
    }
  },
});
