// Double Take: a comedy double take. The last half-second of his laugh replays twice, each replay snapping the camera closer
// with a hard cut and a tiny "x2" marker, then the footage drops back to normal speed at rest.
FX.def("cs_double-take", {
  name: "Double Take", cat: "camera",
  desc: "A comedy double take: the last half-second of his laugh rewinds and replays twice, each replay hard-cutting to a tighter snap zoom on his face with a small film-frame 'x2' marker, then the shot drops straight back to normal speed and framing.",
  use: "Punchlines and 'wait, what?' reactions: repeat a laugh, a look or a reaction so the viewer catches it again.",
  needs: ["head"],
  params: {},
  pre: 0.0, post: 0.04,
  sfx: [["pv-reverse", 0.3, -18], ["pv-whip", 0.34, -16], ["pv-reverse", 0.66, -17], ["pv-whip", 0.7, -14], ["pv-thump", 0.72, -16], ["pv-tick2", 1.04, -20]],
  setup(L) {
    const m = el("div", "abs", L.OV);
    m.style.cssText = "left:620px;top:600px;padding:12px 22px;border-radius:14px;background:rgba(23,17,12,.72);border:1px solid rgba(244,235,221,.25);" +
      "backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:var(--shadow-sm);display:flex;align-items:center;gap:14px;";
    m.innerHTML = `<span style="width:12px;height:12px;border-radius:50%;background:var(--vermilion);box-shadow:0 0 14px rgba(228,87,46,.7)"></span>
      <span class="x" style="font:400 60px/1 var(--serif);color:var(--cream);letter-spacing:-.01em">×2</span>
      <span style="font:500 20px/1 var(--mono);letter-spacing:.2em;color:var(--muted)">REPLAY</span>`;
    // a white flash frame on each cut
    const fl = el("div", "abs", L.OV);
    fl.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:rgba(255,240,220,1);mix-blend-mode:screen;";
    return { m, x: m.querySelector(".x"), fl };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    // footage window: the half second of laugh just before the first replay
    const SEG = 0.32;                      // seconds of footage replayed
    const T1 = 0.3, T2 = 0.62, T3 = 0.94;  // replay 1 starts, replay 2 starts, back to normal
    const baseF = Math.floor((k.t0 + T1 - SEG) * 24);
    let zoom = 1, flash = 0, label = "";
    if (lt >= T1 && lt < T3) {
      const r = lt < T2 ? 0 : 1, lr = lt - (r ? T2 : T1);
      // each replay plays the segment at real speed
      L.foot(baseF + Math.floor(lr * 24));
      zoom = r ? 1.9 : 1.42;
      // snap zoom: overshoot a little and settle
      zoom *= 1 + 0.07 * Math.exp(-lr * 22) * Math.cos(lr * 30);
      flash = Math.max(0, 1 - lr / 0.06);
      label = "×2";
    } else if (lt >= T3) {
      // back to normal: continue footage from where the real clip is, at rest
      flash = Math.max(0, 1 - (lt - T3) / 0.05) * 0.6;
    }
    const [hx, ht, , hc] = k.head;
    if (zoom !== 1) L.cam({ s: zoom, ox: hx, oy: (ht + hc) / 2, x: (540 - hx) * (zoom - 1) * 0.35, y: (900 - (ht + hc) / 2) * (zoom - 1) * 0.3 });
    // a little warm grade lift during the replays so they read as "rewound film"
    if (label) L.video({ filter: "sepia(.18) contrast(1.06)" });
    s.fl.style.opacity = (flash * 0.32).toFixed(3);
    s.fl.style.display = flash > 0.01 ? "block" : "none";
    // marker: pops in with each replay
    if (label) {
      txt(s.x, label);
      const lr = lt - (lt < T2 ? T1 : T2);
      const p = spring(lr, 0.5, 22);
      fx(s.m, clamp(lr / 0.04), 0, `scale(${lerp(0.6, 1, p).toFixed(4)}) rotate(${(lt < T2 ? -4 : 3)}deg)`);
    } else s.m.style.opacity = 0;
  },
});
