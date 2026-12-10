// Dolly Zoom: the vertigo shot. He holds his size while the room behind him lunges forward (zoom in + dolly out),
// with a sliding focal-length ring and a live dolly readout.
FX.def("dolly-zoom", {
  name: "Dolly Zoom", cat: "camera",
  desc: "The Hitchcock vertigo move: the speaker stays locked at the same size while the room behind them swells and warps toward the lens, read out on a sliding focal-length ring.",
  use: "Realisations, plot twists and 'wait, what?' beats: whenever the floor should feel like it moved.",
  needs: ["cut", "plate", "head"],
  pre: 0.02, post: 0.1,
  sfx: [["pv-riser", 0.0, -18], ["pv-tick", 0.08, -22], ["pv-glow", 0.3, -20], ["pv-reverse", 0.9, -18], ["pv-thump", 1.1, -14]],
  setup(L) {
    const wall = el("div", "abs", L.BG), floor = el("div", "abs", L.BG);
    [wall, floor].forEach(d => { d.style.cssText = `left:0;top:0;width:1080px;height:1920px;background:url("${L.plateUrl}") 0 0/1080px 1920px no-repeat;`; });
    wall.style.clipPath = "inset(0 0 578px 0)";      // wall: y < 1342
    floor.style.clipPath = "inset(1338px 0 0 0)";    // floor: y > 1338
    L.need(L.plateUrl);
    const vig = el("div", "abs", L.IB);
    vig.style.cssText = "inset:0;background:radial-gradient(70% 55% at 50% 40%, transparent 40%, rgba(0,0,0,.6) 100%);";
    // focal ring
    const ring = el("div", "abs", L.OV);
    ring.style.cssText = "left:90px;top:1470px;width:840px;height:90px;overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 18%,#000 82%,transparent);";
    const strip = el("div", "abs", ring); strip.style.cssText = "left:0;top:0;height:90px;width:4000px;";
    let h = "";
    for (let mm = 14; mm <= 140; mm += 2) {
      const x = (mm - 14) * 14, major = mm % 10 === 0 || [24, 35, 85].includes(mm);
      h += `<div style="position:absolute;left:${x}px;top:${major ? 8 : 18}px;width:2px;height:${major ? 30 : 14}px;background:${major ? "rgba(242,237,227,.7)" : "rgba(242,237,227,.28)"}"></div>`;
    }
    for (const mm of [24, 35, 50, 70, 85, 105, 135]) {
      const x = (mm - 14) * 14;
      if (mm % 2) h += `<div style="position:absolute;left:${x}px;top:8px;width:2px;height:30px;background:rgba(242,237,227,.7)"></div>`;
      h += `<div style="position:absolute;left:${x - 40}px;width:80px;top:50px;text-align:center;font:500 22px var(--mono);letter-spacing:.08em;color:var(--muted)">${mm}</div>`;
    }
    strip.innerHTML = h;
    const idx = el("div", "abs", L.OV);
    idx.style.cssText = "left:509px;top:1462px;width:3px;height:50px;background:var(--ember);border-radius:2px;box-shadow:0 0 14px rgba(255,90,31,.6);";
    // big focal number
    const num = el("div", "abs", L.OV);
    num.style.cssText = "left:66px;top:1180px;font:400 200px/1 var(--serif);color:var(--ivory);letter-spacing:-.03em;white-space:nowrap;";
    const lab = el("div", "abs label", L.OV); lab.style.cssText += ";left:74px;top:1150px;";
    lab.textContent = "FOCAL LENGTH";
    const dol = el("div", "abs", L.OV);
    dol.style.cssText = "left:76px;top:1392px;text-align:left;font:500 24px var(--mono);letter-spacing:.16em;color:var(--muted);line-height:1.7;white-space:nowrap;";
    return { vig, wall, floor, ring, strip, idx, num, lab, dol };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const zin = ioCubic(clamp((lt - 0.06) / 0.78));      // the vertigo move
    const back = iCubic(clamp((lt - 0.94) / 0.26));      // snaps back to the clean shot at t1
    const z = zin * (1 - back);
    L.video({ hide: true }); L.cut(true);
    const [hx, ht, , chin] = k.head;
    const vx = hx, vy = 1060;                                 // vanishing point at his waist, so the horizon stays in frame
    const sw = 1 + 0.95 * z, sf = 1 + 0.6 * z;              // wall swells more than the floor (perspective warp)
    const mb = Math.abs(zin - ioCubic(clamp((lt - 0.06 - 0.03) / 0.78))) * 120 + (back > 0 && back < 1 ? 5 * Math.sin(back * Math.PI) : 0);
    s.wall.style.transformOrigin = s.floor.style.transformOrigin = `${vx}px ${vy}px`;
    s.wall.style.transform = `scale(${sw.toFixed(4)})`;
    // the floor keeps its horizon under the wall but stretches toward the lens
    const fy = (1338 - vy) * (sw - 1);
    s.floor.style.transform = `translateY(${fy.toFixed(2)}px) scale(${sf.toFixed(4)}) perspective(900px) rotateX(${(-8 * z).toFixed(3)}deg)`;
    s.floor.style.transformOrigin = `${vx}px 1338px`;
    const fl = `blur(${Math.min(mb, 6).toFixed(2)}px) brightness(${(1 - 0.06 * z).toFixed(3)}) contrast(${(1 + 0.16 * z).toFixed(3)})`;
    s.wall.style.filter = s.floor.style.filter = fl;
    // perspective wireframe of the room, swelling with the move (drawn behind him)
    const c = L.cb, yh = vy + (1338 - vy) * sw, wa = k.env(0.2, 0.2) * (0.25 + 0.75 * clamp(z * 3));
    c.save(); c.lineWidth = 2; c.strokeStyle = `rgba(242,237,227,${(0.2 * wa).toFixed(3)})`;
    c.beginPath();
    for (let X = -900; X <= 1980; X += 180) {
      const x = vx + (X - vx) * sw;
      c.moveTo(x, 0); c.lineTo(x, yh);                                   // wall verticals
      c.moveTo(x, yh); c.lineTo(vx + (x - vx) * (2.2 + 0.8 * z), 1920);    // floor rays
    }
    for (let i = 1; i <= 4; i++) { const y = yh + (1920 - yh) * Math.pow(i / 4.6, 1.8 - 0.6 * z); c.moveTo(0, y); c.lineTo(1080, y); }
    c.stroke();
    c.strokeStyle = `rgba(242,237,227,${(0.42 * wa).toFixed(3)})`; c.beginPath(); c.moveTo(0, yh); c.lineTo(1080, yh); c.stroke();
    c.restore();
    // readouts
    const ea = k.env(0.22, 0.18);
    const mm = lerp(24, 85, z);
    s.strip.style.transform = `translateX(${(420 - (mm - 14) * 14).toFixed(1)}px)`;
    fx(s.ring, ea, 0, `translateY(${((1 - ea) * 24).toFixed(1)}px)`);
    fx(s.idx, ea, 0, `scaleY(${ea.toFixed(3)})`);
    s.num.innerHTML = `${Math.round(mm)}<span style="font:500 30px var(--mono);letter-spacing:.14em;color:var(--muted);margin-left:14px">MM</span>`;
    fx(s.num, ea, (1 - ea) * 8, `translateY(${((1 - k.inn(0.3, oExpo)) * 40).toFixed(1)}px)`);
    fx(s.lab, ea * 0.9, 0);
    s.dol.innerHTML = `DOLLY&nbsp;&nbsp;<span style="color:var(--ivory)">−${(2.6 * z).toFixed(2)} M</span><br>SUBJECT&nbsp;&nbsp;<span style="color:var(--ivory)">LOCKED</span>`;
    fx(s.dol, ea * 0.95, 0, `translateY(${((1 - ea) * 20).toFixed(1)}px)`);
    s.vig.style.opacity = (z * 0.9).toFixed(3);
  },
});
