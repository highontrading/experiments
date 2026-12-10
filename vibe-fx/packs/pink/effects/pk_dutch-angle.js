// Dutch Angle: the camera rolls into a tilted frame on a spring with motion blur; an electronic level and a
// mono angle readout track the roll live, then the camera rolls back and settles level.
FX.def("pk_dutch-angle", {
  name: "Dutch Angle", cat: "camera",
  desc: "The camera rolls into a dramatic dutch tilt with motion blur and a slight push-in, while an electronic level and a dial readout track the angle live; then it rolls back and clicks level.",
  use: "Tension, attitude, 'something is off' or a confident pose: any beat that wants a tilted, editorial frame.",
  needs: [],
  params: { angle: -8 },
  pre: 0.04, post: 0.1,
  sfx: [["pv-whip", 0.0, -16], ["pv-tick", 0.3, -24], ["pv-tick2", 0.5, -26], ["pv-whoosh", 0.9, -20], ["pv-click", 1.14, -18]],
  rollAt(lt, d) {
    const A = this.params.angle;
    const inn = spring(lt, 0.52, 13);
    const drift = ioSine(clamp((lt - 0.3) / 0.6)) * -0.8;
    const back = ioCubic(clamp((lt - (d - 0.34)) / 0.32));
    return (A * inn + drift) * (1 - back);
  },
  setup(L) {
    // screen-aligned fill behind the rolled world: the empty set, softened, so the corners never show an edge
    const fill = el("div", "abs", L.BG);
    fill.style.cssText = `left:0;top:0;width:1080px;height:1920px;background:url("${L.plateUrl}") 0 0/1080px 1920px;filter:blur(8px);transform-origin:0 0;`;
    // level bars on the sides (world tilt) + fixed true-horizon ticks
    const lv = el("div", "abs", L.OV); lv.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const mk = (x0, w) => { const d = el("div", "abs", lv); d.style.cssText = `left:${x0}px;top:959px;width:${w}px;height:2px;background:var(--ink);transform-origin:${540 - x0}px 1px;`; return d; };
    const barL = mk(96, 190), barR = mk(794, 190);
    const tk = el("div", "abs", lv); tk.style.cssText = "left:0;top:0;";
    tk.innerHTML = [76, 1004].map(x => `<div style="position:absolute;left:${x - 10}px;top:952px;width:20px;height:16px;border-left:2px solid rgba(42,11,20,.45);border-right:2px solid rgba(42,11,20,.45)"></div>`).join("");
    // readout chip with a dial
    const chip = el("div", "abs glass", L.OV);
    chip.style.cssText += ";left:72px;top:1236px;width:268px;padding:20px 24px 22px;border-radius:30px;";
    let ticks = "";
    for (let a = -30; a <= 30; a += 5) {
      const r = (a - 90) * Math.PI / 180, l = a % 15 === 0 ? 14 : 8;
      ticks += `<line x1="${96 + 82 * Math.cos(r)}" y1="${96 + 82 * Math.sin(r)}" x2="${96 + (82 - l) * Math.cos(r)}" y2="${96 + (82 - l) * Math.sin(r)}" stroke="#2A0B14" stroke-opacity="${a === 0 ? .9 : .4}" stroke-width="2"/>`;
    }
    chip.innerHTML = `<svg width="220" height="70" viewBox="-14 6 220 70" style="display:block;overflow:visible">
        <path d="M ${96 + 82 * Math.cos(-120 * Math.PI / 180)} ${96 + 82 * Math.sin(-120 * Math.PI / 180)} A 82 82 0 0 1 ${96 + 82 * Math.cos(-60 * Math.PI / 180)} ${96 + 82 * Math.sin(-60 * Math.PI / 180)}" fill="none" stroke="rgba(42,11,20,.14)" stroke-width="2"/>
        ${ticks}
        <g class="ndl"><line x1="96" y1="96" x2="96" y2="20" stroke="#FF5A1F" stroke-width="3" stroke-linecap="round"/><circle cx="96" cy="18" r="5" fill="#FF5A1F"/></g>
      </svg>
      <div class="v" style="font:700 64px var(--sans);letter-spacing:-.03em;color:var(--ink);margin-top:10px;font-variant-numeric:tabular-nums">0.0°</div>
      <div style="font:500 20px var(--mono);letter-spacing:.14em;color:var(--muted);margin-top:4px;white-space:nowrap">DUTCH · ROLL</div>`;
    return { fill, lv, barL, barR, chip, ndl: chip.querySelector(".ndl"), v: chip.querySelector(".v") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const r = this.rollAt(lt, d);
    const vel = (this.rollAt(lt + 0.017, d) - this.rollAt(lt - 0.017, d)) / 0.034;   // deg/s
    // minimum zoom so the rotated frame always covers the screen (origin at chest height)
    const OX = 540, OY = 760, rad = Math.abs(r) * Math.PI / 180, c = Math.cos(rad), sn = Math.sin(rad);
    let sReq = 1;
    for (const [cx, cy] of [[0, 0], [W, 0], [0, H], [W, H]]) {
      const dx = cx - OX, dy = cy - OY;
      const ux = dx * c + dy * sn, uy = -dx * sn + dy * c;   // either sign: check both
      const vx = dx * c - dy * sn, vy = dx * sn + dy * c;
      for (const [px, py] of [[ux, uy], [vx, vy]]) {
        sReq = Math.max(sReq, px > 0 ? px / (W - OX) : -px / OX, py > 0 ? py / (H - OY) : -py / OY);
      }
    }
    // half the full-cover zoom: the corners fall into the claret vignette, the frame stays wide
    const S = 1 + (sReq - 1) * 0.55;
    L.need(L.plateUrl);
    s.fill.style.transform = `translate(${OX}px,${OY}px) scale(${(1 / S).toFixed(5)}) rotate(${(-r).toFixed(3)}deg) translate(${-OX}px,${-OY}px) translate(0px,${(-Math.abs(r) * 5).toFixed(2)}px)`;
    L.cam({ y: Math.abs(r) * 5, s: S, ox: OX, oy: OY, r, blur: Math.min(5, Math.abs(vel) * 0.045) });
    L.video({ blur: 0 });
    // level bars follow the world tilt
    const env = k.env(0.2, 0.16);
    s.barL.style.transform = `rotate(${r.toFixed(3)}deg)`; s.barR.style.transform = `rotate(${r.toFixed(3)}deg)`;
    const lvl = Math.abs(r) < 0.25;
    s.barL.style.background = s.barR.style.background = lvl ? "var(--wine)" : "var(--ink)";
    fx(s.lv, env * 0.9, 0);
    // chip
    const cp = spring(lt - 0.04, 0.72, 16), ex = k.out(0.16, iCubic);
    fx(s.chip, clamp((lt - 0.04) / 0.1) * (1 - ex), (1 - clamp(cp * 1.3)) * 6, `translateY(${((1 - cp) * 60 + ex * 30).toFixed(1)}px)`);
    s.ndl.setAttribute("transform", `rotate(${(r * 3).toFixed(2)} 96 96)`);
    txt(s.v, `${r < -0.05 ? "−" : ""}${Math.abs(r).toFixed(1)}°`);
  },
});
