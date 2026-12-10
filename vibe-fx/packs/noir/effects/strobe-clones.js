// Strobe Clones: he glides sideways and a stroboscope freezes him every few frames, leaving a fading long-exposure trail.
FX.def("strobe-clones", {
  name: "Strobe Clones", cat: "person",
  desc: "The speaker glides across the room under a stroboscope: every flash freezes a sharp, time-offset copy that lingers and fades like a long-exposure strobe photograph, then the trail is reeled back in.",
  use: "Movement, speed and 'step by step' beats, or any moment that should feel kinetic and photographic.",
  needs: ["cut", "plate"],
  params: { hz: 10, travel: 280 },   // hz: flashes per second (2..30); travel: how far he glides in px (-400..400, negative = left)
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.04, -18, 0.2], ["pv-tick", 0.05, -18, -0.1], ["pv-tick2", 0.15, -19, 0], ["pv-tick", 0.25, -20, 0.1], ["pv-tick2", 0.35, -20, 0.2], ["pv-tick", 0.45, -21, 0.3], ["pv-tick2", 0.55, -22, 0.4],
    ["pv-reverse", 0.74, -18, 0.1], ["pv-thump", 1.1, -18]],
  setup(L) {
    const hz = clamp(+this.params.hz || 10, 2, 30), TR = clamp(+this.params.travel || 0, -400, 400) || 1;
    const N = Math.max(12, Math.ceil(0.71 * hz) + 2);   // enough copies for every flash
    const clones = [...Array(N)].map(() => el("div", "person", L.IB));
    // exposure ruler on the floor: one tick per flash
    const rul = el("div", "abs", L.OV);
    rul.style.cssText = "left:0;top:1500px;width:1080px;height:80px;";
    const base = el("div", "abs", rul);
    base.style.cssText = "left:120px;width:840px;top:20px;height:1px;background:var(--hair)";
    const ticks = [...Array(N)].map(() => { const t = el("div", "abs", rul);
      t.style.cssText = "top:4px;width:2px;height:32px;margin-left:-1px;background:var(--ivory);border-radius:1px"; return t; });
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:120px;top:1446px;font:500 22px var(--mono);letter-spacing:.18em;color:var(--ivory);white-space:nowrap;display:flex;align-items:center;gap:14px";
    lab.innerHTML = `<span class="sd" style="width:10px;height:10px;border-radius:50%;background:var(--ember);box-shadow:0 0 16px var(--ember)"></span><span>STROBE</span><span style="color:var(--muted)">${+hz.toFixed(1)} HZ · ×<b class="n" style="font-weight:500;color:var(--ivory)">00</b></span>`;
    return { hz, TR, clones, ticks, rul, lab, sd: lab.querySelector(".sd"), n: lab.querySelector(".n") };
  },
  frame(k, L, s) {
    const TR = s.TR, DT = 1 / s.hz, LIFE = 0.55;
    // his path: glide out (accelerate / decelerate so the strobe spacing shows it), then reel back home
    const gout = (lt) => ioCubic(clamp((lt - 0.05) / 0.62));
    const back = ioCubic(clamp((k.lt - 0.76) / 0.38));
    const X = (lt) => TR * gout(lt);
    const mx = X(k.lt) * (1 - back);
    const active = mx > 0.3 || (k.lt > 0.05 && k.lt < 1.12);
    // flashes so far (quantised strobe instants)
    const jNow = Math.floor((k.lt - 0.05) / DT);
    const flashAge = (k.lt - 0.05) - jNow * DT;
    const strobing = k.lt > 0.05 && k.lt < 0.76;
    const fl = strobing ? Math.exp(-flashAge * 40) : 0;
    if (active) {
      L.plate(true, `brightness(${(1 + 0.07 * fl).toFixed(3)})`); L.video({ hide: true });
      L.cut(true, { transform: `translateX(${mx.toFixed(1)}px)`, filter: `brightness(${(1 + 0.22 * fl).toFixed(3)}) contrast(${(1 + 0.05 * fl).toFixed(3)})` });
    }
    // clones: one per past flash, newest on top
    let used = 0;
    const ruler = [];
    for (let i = 0; i < s.clones.length; i++) {
      const d = s.clones[s.clones.length - 1 - i];
      const j = jNow - 1 - i;           // the flash before the current one, and older
      const tau = 0.05 + j * DT;
      const age = k.lt - tau;
      const ok = active && j >= 0 && tau < 0.76 && age < LIFE + 0.6;
      if (!vis(d, ok)) continue;
      let x = X(tau);
      // reel back in: every copy slides home with him, the oldest ones first
      const pull = ioCubic(clamp((k.lt - 0.74 + (x / TR) * 0.04) / 0.36));
      x = lerp(x, mx, pull);
      const life = clamp(1 - Math.max(0, age - 0.12) / LIFE);
      const op = 0.78 * Math.pow(0.8, i) * (0.35 + 0.65 * life) * (1 - pull);
      const f24 = clamp(Math.floor((k.t0 + tau) * SF), 0, SN1);
      L.person(d, f24);
      d.style.transform = `translateX(${x.toFixed(1)}px)`;
      d.style.opacity = op.toFixed(3);
      d.style.filter = `brightness(${(0.92 - 0.04 * i).toFixed(3)}) saturate(.55) contrast(1.04)`;
      ruler.push([x, op]); if (op > 0.03) used++;
    }
    // ruler ticks track each exposure's position
    const ea = k.env(0.18, 0.2, oExpo, iCubic);
    fx(s.rul, ea, 0, `translateY(${((1 - ea) * 18).toFixed(1)}px)`);
    s.ticks.forEach((t, i) => {
      if (!vis(t, i < ruler.length)) return;
      const [x, op] = ruler[i];
      t.style.left = (540 + x).toFixed(1) + "px";
      t.style.opacity = clamp(op * 1.6).toFixed(3);
      t.style.background = "var(--ivory)";
      t.style.height = "24px"; t.style.top = "8px";
    });
    // the live tick (him) in ember
    if (s.ticks.length > ruler.length) { const t = s.ticks[ruler.length]; vis(t, active);
      t.style.left = (540 + mx).toFixed(1) + "px"; t.style.opacity = "1"; t.style.background = "var(--ember)"; t.style.height = "40px"; t.style.top = "0px"; }
    fx(s.lab, ea, 0, `translateY(${((1 - ea) * 14).toFixed(1)}px)`);
    s.sd.style.opacity = (0.35 + 0.65 * (strobing ? Math.exp(-flashAge * 25) : 0.3)).toFixed(3);
    txt(s.n, String(Math.min(used, 99)).padStart(2, "0"));
  },
});
