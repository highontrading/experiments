// Boomerang: the footage ping-pongs forward, backward, forward like a boomerang clip (eased at each turnaround with
// a tiny punch-in), with a loop badge and a scrub bar whose copper playhead swings with it.
FX.def("sc_boomerang", {
  name: "Boomerang", cat: "camera",
  desc: "His head-turn ping-pongs forward, backward and forward again like a boomerang clip, easing at every turnaround with a tiny punch-in, while a loop badge and a scrub bar with a copper playhead swing along with it.",
  use: "Playful repeats of a gesture, a look or a smile; loops, 'wait, watch that again' moments and rhythmic beats.",
  needs: [],
  pre: 0.0, post: 0.08,
  sfx: [["pv-swipe", 0.0, -19, -0.3], ["pv-reverse", 0.27, -18, 0], ["pv-whip", 0.54, -19, 0.2], ["pv-reverse", 0.81, -20, 0], ["pv-pop2", 1.08, -22, 0]],
  setup(L) {
    const b = el("div", "pill abs", L.OV);
    b.style.cssText += "left:72px;top:392px;padding:12px 24px 12px 16px;gap:14px;";
    b.innerHTML = `<svg class="ic" width="40" height="22" viewBox="0 0 40 22" fill="none" stroke="#121820" stroke-width="3" stroke-linecap="round">
        <path d="M20 11c-4-6-8-8-12-8a8 8 0 0 0 0 16c4 0 8-2 12-8s8-8 12-8a8 8 0 0 1 0 16c-4 0-8-2-12-8z"/></svg>
      <span style="font:600 24px var(--sans);color:var(--ink)">Boomerang</span><span class="dr" style="font:500 21px var(--mono);letter-spacing:.14em;color:rgba(18,24,32,.7);min-width:62px">×2 ▶</span>`;
    const sc = el("div", "abs", L.OV);
    sc.style.cssText = "left:120px;top:1474px;width:840px;height:60px;";
    sc.innerHTML = `<div style="position:absolute;left:0;right:0;top:26px;height:8px;border-radius:4px;background:rgba(18,24,32,.16)"></div>
      <div class="rg" style="position:absolute;top:26px;height:8px;border-radius:4px;background:rgba(18,24,32,.62)"></div>
      ${[...Array(29)].map((_, i) => `<i style="position:absolute;left:${i * 30}px;top:${i % 4 ? 44 : 40}px;width:2px;height:${i % 4 ? 8 : 12}px;background:rgba(18,24,32,.32);display:block"></i>`).join("")}
      <div class="ph" style="position:absolute;top:10px;width:4px;height:40px;margin-left:-2px;border-radius:2px;background:#121820"></div>
      <div class="pd" style="position:absolute;top:2px;width:18px;height:18px;margin-left:-9px;border-radius:50%;background:var(--copper);box-shadow:0 0 0 5px rgba(184,112,63,.2)"></div>`;
    return { b, ic: b.querySelector(".ic"), dr: b.querySelector(".dr"), sc, rg: sc.querySelector(".rg"), ph: sc.querySelector(".ph"), pd: sc.querySelector(".pd") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    // a hard cut into his head-turn (footage 8.9 s -> 9.7 s), ping-ponged; hard cut back to live footage just before t1
    const S0 = 8.9, S1 = 9.7, LEG = 0.27;
    const live = lt >= d - 0.04;
    const n = Math.floor(lt / LEG), q = (lt - n * LEG) / LEG, dir = n % 2 ? -1 : 1;
    const u = dir > 0 ? ioSine(q) : 1 - ioSine(q);
    if (!live) L.foot((S0 + (S1 - S0) * u) * 24);
    const off = live ? 1 : u;
    // punch-in at each turnaround
    let punch = 0; [LEG, LEG * 2, LEG * 3].forEach(tt => { const q = lt - tt; if (q > -0.05 && q < 0.2) punch = Math.max(punch, Math.exp(-Math.max(0, q) * 14) * clamp((q + 0.05) / 0.05)); });
    if (punch > 0.002) L.cam({ s: 1 + 0.025 * punch });
    // UI
    const a = k.env(0.2, 0.18, oExpo);
    fx(s.b, a, (1 - a) * 5, `translateY(${((1 - a) * 14).toFixed(1)}px)`);
    fx(s.sc, a, (1 - a) * 5, `translateY(${((1 - a) * 20).toFixed(1)}px)`);
    txt(s.dr, dir > 0 ? "×2 ▶" : "◀ ×2");
    s.ic.style.transform = `scaleX(${dir})`;
    const x = 840 * clamp(off);
    s.ph.style.left = x.toFixed(1) + "px"; s.pd.style.left = x.toFixed(1) + "px";
    s.rg.style.left = "0px"; s.rg.style.width = x.toFixed(1) + "px";
  },
});
