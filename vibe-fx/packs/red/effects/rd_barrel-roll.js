// Barrel Roll: the camera winds back, rolls a full 360 with true rotational motion blur (stacked shutter samples of the
// frame), and lands level against a fixed horizon gauge that turns champagne on touchdown.
FX.def("rd_barrel-roll", {
  name: "Barrel Roll", cat: "camera",
  desc: "The camera winds back, rolls a full 360 degrees with real rotational motion blur, and lands dead level on a horizon gauge that locks in champagne.",
  use: "Transitions, plot twists and 'flip the script' moments: a big kinetic beat that still feels like real camera work.",
  needs: [],
  params: { turns: 1 },
  pre: 0.02, post: 0.08,
  sfx: [["pv-reverse", 0.0, -20], ["pv-whip", 0.16, -13], ["pv-whoosh", 0.3, -16, 0.3], ["pv-thump", 0.8, -12], ["pv-click", 0.84, -18]],
  setup(L) {
    const stage = el("div", "abs", L.OV); stage.style.cssText = "left:0;top:0;width:1080px;height:1920px;overflow:hidden;";
    // the room beyond the frame edge: deep lacquer falloff so the corners never show a hard edge
    const ext = el("div", "abs", stage);
    ext.style.cssText = "left:-1460px;top:-1040px;width:4000px;height:4000px;border-radius:50%;background:radial-gradient(closest-side, #7A1622 0%, #5A0D17 32%, #2A060B 62%, #120305 100%);";
    const K = 12, copies = [];
    for (let i = 0; i < K; i++) {
      const c = el("div", "abs", stage);
      c.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:540px 1000px;box-shadow:0 0 120px 40px rgba(20,0,4,.55);";
      copies.push(c);
    }
    const vig = el("div", "abs", stage);
    vig.style.cssText = "inset:0;background:radial-gradient(70% 52% at 50% 52%, rgba(20,0,4,0) 40%, rgba(20,0,4,.6) 100%);";
    // fixed horizon gauge
    const g = el("div", "abs", L.OV); g.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;filter:drop-shadow(0 2px 6px rgba(20,0,4,.55));";
    g.innerHTML = `
      <div class="ln" style="position:absolute;left:110px;top:1000px;width:200px;height:2px;margin-top:-1px;background:var(--ivory);"></div>
      <div class="ln" style="position:absolute;left:770px;top:1000px;width:200px;height:2px;margin-top:-1px;background:var(--ivory);"></div>
      <div class="tk" style="position:absolute;left:110px;top:988px;width:2px;height:24px;background:var(--ivory);"></div>
      <div class="tk" style="position:absolute;left:968px;top:988px;width:2px;height:24px;background:var(--ivory);"></div>
      <div class="ring" style="position:absolute;left:510px;top:970px;width:60px;height:60px;border-radius:50%;border:2px solid var(--ivory);box-shadow:0 0 0 1px rgba(11,7,8,.35), inset 0 0 0 1px rgba(11,7,8,.35);"></div>`;
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:72px;top:1430px;font:500 22px/1.75 var(--mono);letter-spacing:.24em;color:var(--ivory);text-transform:uppercase;white-space:nowrap";
    lab.innerHTML = `<div style="width:56px;height:1px;background:var(--ivory);margin-bottom:16px"></div>Roll <span class="deg">000°</span><br><span class="st" style="color:var(--muted)">Axis · lens</span>`;
    return { stage, ext, copies, vig, g, lns: [...g.querySelectorAll(".ln,.tk")], ring: g.querySelector(".ring"), lab, deg: lab.querySelector(".deg"), st: lab.querySelector(".st") };
  },
  frame(k, L, s) {
    // angle as a function of local time: wind-up, roll, overshoot, settle
    const ang = (t) => {
      if (t <= 0) return 0;
      if (t < 0.14) return -9 * ioSine(t / 0.14);
      const p = clamp((t - 0.14) / 0.66);
      let a = -9 + 369 * ioCubic(p);
      if (t > 0.8) { const u = t - 0.8; a = 360 + 6 * Math.exp(-u * 9) * Math.sin(u * 22); }
      return a;
    };
    const lt = k.lt, th = ang(lt);
    const w = (ang(lt + 1 / 120) - ang(lt - 1 / 120)) * 60;   // deg per second
    const rolling = lt > 0 && lt < 1.08;
    vis(s.stage, rolling);
    const zoom = 1 + 0.16 * Math.sin(Math.PI * clamp((lt - 0.08) / 0.84));
    if (rolling) {
      const K = s.copies.length, spread = Math.abs(w) / 60 * 0.75;   // ~135 deg shutter at 30 fps
      s.copies.forEach((c, i) => {
        L.frameEl(c);
        const a = th - spread * (i / (K - 1) - 0.5) * Math.sign(w || 1);
        c.style.transform = `scale(${zoom.toFixed(4)}) rotate(${a.toFixed(3)}deg)`;
        c.style.opacity = (1 / (i + 1)).toFixed(4);
      });
      const v = clamp(Math.abs(w) / 700);
      s.vig.style.opacity = (0.35 + 0.65 * v).toFixed(3);
      s.ext.style.transform = `rotate(${th.toFixed(2)}deg)`;
    }
    // horizon gauge: fixed to the lens; locks champagne when level
    const ga = k.env(0.18, 0.22, oExpo);
    const lock = clamp((lt - 0.8) / 0.08);
    const col = lock > 0 ? "var(--ember)" : "var(--ivory)";
    s.lns.forEach(e => e.style.background = col);
    s.g.style.filter = "drop-shadow(0 2px 6px rgba(20,0,4,.55))";
    s.ring.style.borderColor = col;
    const sl = (1 - ga) * 60 - 14 * oBack(lock, 3) * (lt > 0.8 ? 1 : 0);   // lines slide in, then clamp on lock
    s.lns.forEach((e, i) => { const left = i % 2 === 0; e.style.transform = `translateX(${(left ? -sl : sl).toFixed(1)}px)`; });
    fx(s.g, ga, 0);
    s.g.style.filter = "drop-shadow(0 2px 6px rgba(20,0,4,.55))";
    s.ring.style.transform = `rotate(${th.toFixed(1)}deg) scale(${(1 + 0.25 * Math.sin(Math.PI * lock)).toFixed(3)})`;
    const la = k.env(0.25, 0.2, oExpo);
    txt(s.deg, `${String(Math.round(clamp(th, 0, 360))).padStart(3, "0")}°`);
    txt(s.st, lock >= 1 ? "Level · locked" : "Axis · lens");
    s.st.style.color = lock >= 1 ? "var(--ember)" : "var(--muted)";
    fx(s.lab, la, 0, `translateY(${((1 - la) * 20).toFixed(1)}px)`);
  },
});
