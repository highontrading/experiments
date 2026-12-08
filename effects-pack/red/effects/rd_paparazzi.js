// Paparazzi: a press line of flash bulbs pops from both sides of frame, each burst lighting him from its side and throwing a hard shadow on the wall.
FX.def("rd_paparazzi", {
  name: "Paparazzi", cat: "decor",
  desc: "A press line of off-frame cameras fires from both sides: each warm flash blooms at the frame edge with a fine anamorphic streak, lights him from its side and throws a hard shadow onto the crimson wall, while a shot counter ticks up.",
  use: "Red-carpet, launch, fame and 'everyone is watching' moments: instant celebrity energy on any full-length shot.",
  needs: ["cut"],
  params: { label: "Press line" },
  pre: 0.02, post: 0.1,
  sfx: [["camera-flash", 0.02, -15, -0.6], ["shutter", 0.12, -18, 0.6], ["camera-flash", 0.2, -17, -0.5], ["shutter", 0.33, -18, 0.6], ["camera-flash", 0.42, -16, -0.6],
    ["shutter", 0.5, -19, 0.5], ["camera-flash", 0.58, -17, -0.4], ["shutter", 0.7, -18, 0.6], ["camera-flash", 0.8, -17, -0.6], ["shutter", 0.9, -19, 0.5],
    ["camera-flash", 1.02, -18, -0.5], ["shutter", 1.14, -20, 0.6], ["pv-reverse", 1.3, -23]],
  setup(L) {
    const shadow = el("div", "person", L.IB);
    const lit = el("div", "person", L.IF);
    const tag = el("div", "abs", L.OV);
    tag.style.cssText = "left:72px;top:404px;font:500 22px/1 var(--mono);letter-spacing:.24em;color:var(--ivory);text-transform:uppercase;white-space:nowrap;display:flex;align-items:center;gap:14px";
    tag.innerHTML = `<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:var(--champagne)"></span>${this.params.label}<span class="n" style="color:var(--muted)">Nº 000</span>`;
    const F = [[0.02, 0, 640], [0.12, 1, 940], [0.2, 0, 1260], [0.33, 1, 1380], [0.42, 0, 860], [0.5, 1, 1320], [0.58, 0, 720],
      [0.7, 1, 780], [0.8, 0, 1120], [0.9, 1, 1040], [1.02, 0, 600], [1.14, 1, 1240]];
    return { shadow, lit, tag, n: tag.querySelector(".n"), F };
  },
  frame(k, L, s) {
    L.cut(true);
    const lt = k.lt, ex = k.out(0.2, iCubic);
    // intensity of the strongest current flash
    let I = 0, side = 0, fy = 960, count = 0;
    s.F.forEach(([t, sd, y]) => { const age = lt - t; if (age >= 0) { count++; const v = Math.exp(-age * 24); if (v > I) { I = v; side = sd; fy = y; } } });
    I *= 1 - ex;
    const env = k.env(0.1, 0.2);
    // exposure: room sits a touch darker between pops, flashes overexpose softly
    L.video({ filter: `brightness(${(1 - 0.14 * env + 0.42 * I).toFixed(3)}) contrast(${(1 + 0.06 * env).toFixed(3)})` });
    // light on him from the flash side
    L.person(s.lit); L.person(s.shadow);
    const dir = side === 0 ? "90deg" : "270deg";
    s.lit.style.webkitMaskImage = s.lit.style.maskImage = `linear-gradient(${dir}, #000 20%, transparent 75%)`;
    s.lit.style.mixBlendMode = "screen";
    fx(s.lit, 0.75 * I, 0);
    s.lit.style.filter = "brightness(1.35) sepia(.2) saturate(.7)";
    // hard shadow thrown onto the wall, away from the flash
    const sx = side === 0 ? 46 : -46;
    fx(s.shadow, 0.5 * I, 0, `translate(${sx}px, 14px)`);
    s.shadow.style.filter = "brightness(0) blur(2.5px)";
    // the bulbs themselves: bloom + anamorphic streak + tiny star at the frame edge
    const cf = L.cf;
    s.F.forEach(([t, sd, y]) => {
      const age = lt - t; if (age < 0) return;
      const v = Math.exp(-age * 20) * (1 - ex); if (v < 0.01) return;
      const x = sd === 0 ? -10 : 1090;
      cf.save();
      cf.globalCompositeOperation = "lighter";
      let g = cf.createRadialGradient(x, y, 0, x, y, 520);
      g.addColorStop(0, `rgba(255,246,236,${(0.75 * v).toFixed(3)})`); g.addColorStop(0.18, `rgba(255,232,220,${(0.3 * v).toFixed(3)})`); g.addColorStop(1, "rgba(255,220,210,0)");
      cf.fillStyle = g; cf.fillRect(x - 520, y - 520, 1040, 1040);
      g = cf.createRadialGradient(x, y, 0, x, y, 120);
      g.addColorStop(0, `rgba(255,255,252,${v.toFixed(3)})`); g.addColorStop(1, "rgba(255,250,240,0)");
      cf.fillStyle = g; cf.fillRect(x - 120, y - 120, 240, 240);
      // streak
      cf.translate(x, y); cf.scale(1, 0.012);
      g = cf.createRadialGradient(0, 0, 0, 0, 0, 760);
      g.addColorStop(0, `rgba(255,244,232,${(0.9 * v).toFixed(3)})`); g.addColorStop(1, "rgba(255,244,232,0)");
      cf.fillStyle = g; cf.beginPath(); cf.arc(0, 0, 760, 0, Math.PI * 2); cf.fill();
      cf.restore();
    });
    // a soft whole-frame wash on the strongest pops
    if (I > 0.02) { cf.fillStyle = `rgba(255,244,236,${(0.12 * I).toFixed(3)})`; cf.fillRect(0, 0, 1080, 1920); }
    const ta = k.env(0.22, 0.2, oExpo);
    fx(s.tag, ta, 0, `translateY(${((1 - ta) * 18).toFixed(1)}px)`);
    txt(s.n, `Nº ${String(count * 7 + Math.floor(count * 1.6)).padStart(3, "0")}`);
  },
});
