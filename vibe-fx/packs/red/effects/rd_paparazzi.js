// Paparazzi: an ink press line of cameras crowds both edges of frame and fires non-stop. Every flash blows out his
// lit side, throws a hard shadow onto the crimson wall and leaves a star catch-light; a press counter runs.
FX.def("rd_paparazzi", {
  name: "Paparazzi", cat: "decor",
  desc: "A press line of ink camera silhouettes crowds both edges of frame and fires non-stop: warm-white flashes with star catch-lights blow out his lit side and throw hard shadows onto the crimson wall while a shot counter races up.",
  use: "Red-carpet, launch, fame and 'everyone is watching' moments: instant celebrity energy on any full-length shot.",
  needs: ["cut"],
  params: { label: "Press line", sub: "Red carpet · live" },
  pre: 0.02, post: 0.1,
  sfx: [["camera-flash", 0.0, -12, -0.5], ["shutter", 0.04, -16, 0.6], ["camera-flash", 0.1, -15, 0.5], ["shutter", 0.2, -18, -0.5],
    ["camera-flash", 0.3, -15, -0.6], ["shutter", 0.38, -18, 0.6], ["camera-flash", 0.48, -15, 0.5], ["shutter", 0.58, -19, -0.4],
    ["camera-flash", 0.68, -15, -0.5], ["shutter", 0.78, -18, 0.6], ["camera-flash", 0.9, -16, 0.4], ["shutter", 1.0, -19, -0.5],
    ["camera-flash", 1.1, -16, -0.4], ["shutter", 1.2, -19, 0.5], ["pv-reverse", 1.38, -23]],
  setup(L) {
    const P = this.params;
    // wall shadows: one per side (in IB, behind the cut-out)
    const shL = el("div", "person", L.IB), shR = el("div", "person", L.IB);
    // exposure blow-out on him: one lit copy per side (in IF, over the cut-out)
    const litL = el("div", "person", L.IF), litR = el("div", "person", L.IF);
    // our own canvas for cameras, blooms and star catch-lights (above the world, below the HUD)
    const cv = el("canvas", "abs", L.OV); cv.width = 1080; cv.height = 1920; cv.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    // press counter
    const tag = el("div", "abs", L.OV);
    tag.style.cssText = "left:72px;top:392px;color:var(--ivory);white-space:nowrap";
    tag.innerHTML = `<div style="display:flex;align-items:center;gap:12px;font:500 20px/1 var(--mono);letter-spacing:.26em;text-transform:uppercase">
        <span class="dot" style="display:inline-block;width:10px;height:10px;border-radius:50%;background:var(--champagne)"></span>${P.label}</div>
      <div style="margin-top:14px;display:flex;align-items:baseline;gap:14px">
        <span class="n" style="font:400 84px/0.9 var(--serif);letter-spacing:-.01em;font-variant-numeric:tabular-nums">000</span>
        <span style="font:italic 400 34px/1 var(--serif);color:rgba(242,237,227,.78)">frames</span></div>
      <div style="margin-top:12px;width:250px;height:1px;background:rgba(242,237,227,.28)"><div class="bar" style="height:1px;width:0;background:var(--champagne)"></div></div>
      <div style="margin-top:10px;font:500 18px/1 var(--mono);letter-spacing:.24em;text-transform:uppercase;color:rgba(242,237,227,.62)">${P.sub}</div>`;
    // camera bodies at the edges: [side, y, scale, tilt deg, depth 0 near .. 1 far]
    const cams = [[0, 1120, 0.8, -6, 0], [0, 1470, 0.66, 5, 0.35], [0, 790, 0.62, -12, 0.5],
      [1, 960, 0.78, 6, 0], [1, 1330, 0.7, -4, 0.25], [1, 660, 0.6, 10, 0.5]];
    // flash schedule: dense, deterministic; first pops land on the first frames
    const r = rng(2024), F = [];
    const push = (t, ci, s) => F.push({ t, ci, s });
    push(0.0, 0, 1.0); push(0.035, 3, 0.95); push(0.075, 4, 0.8); push(0.11, 1, 0.9);
    let t = 0.15;
    while (t < 1.3) { push(t, Math.floor(r() * cams.length), 0.62 + r() * 0.38); if (r() < 0.35) push(t + 0.012, -1 - Math.floor(r() * 6), 0.4 + r() * 0.3); t += 0.04 + r() * 0.045; }
    // distant pops (no body visible): small, along the edges
    const far = [...Array(6)].map((_, i) => [i % 2 ? 1040 : 40, 700 + i * 140 + (r() - 0.5) * 80]);
    return { shL, shR, litL, litR, cv, ctx: cv.getContext("2d"), tag, n: tag.querySelector(".n"), bar: tag.querySelector(".bar"), cams, F, far };
  },
  frame(k, L, s) {
    L.cut(true);
    const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
    const lt = k.lt, ex = k.out(0.2, iCubic), env = k.env(0.06, 0.2);
    const camIn = oExpo(clamp((lt + 0.02) / 0.22)) * (1 - ex);
    const c = s.ctx; c.clearRect(0, 0, 1080, 1920);
    // flash source position for a camera (the flash head sits on top of the body, nearest the frame centre)
    const camX = (sd) => (sd === 0 ? -260 : 1360) + (sd === 0 ? 1 : -1) * 480 * camIn;   // lens tip at x 220 / 880 when in
    const camPos = (ci) => { if (ci < 0) return s.far[-ci - 1]; const [sd, y, sc, tilt] = s.cams[ci];
      const dir = sd === 0 ? 1 : -1, a = dir * tilt * Math.PI / 180, lx = dir * sc * -186, ly = sc * -156;
      return [camX(sd) + lx * Math.cos(a) - ly * Math.sin(a), y + lx * Math.sin(a) + ly * Math.cos(a)]; };
    // live flashes
    const live = []; let IL = 0, IR = 0, count = 0, Itot = 0;
    s.F.forEach((f) => { const age = lt - f.t; if (age < 0) return; count++;
      if (lt > k.d - 0.12) return;
      const v = f.s * Math.exp(-age * 13) * (1 - ex); if (v < 0.015) return;
      const [x, y] = camPos(f.ci); live.push([x, y, v, f.ci < 0 ? 0.55 : 1]);
      const w = v * (f.ci < 0 ? 0.5 : 1); if (x < 540) IL += w; else IR += w; Itot += w; });
    IL = Math.min(IL, 1.25); IR = Math.min(IR, 1.25); Itot = Math.min(Itot, 1.4);
    // room exposure: darker between pops so each burst reads, pushed hot on the burst
    L.video({ filter: `brightness(${(1 - 0.2 * env + 0.32 * Itot).toFixed(3)}) contrast(${(1 + 0.1 * env).toFixed(3)}) saturate(${(1 - 0.12 * Math.min(Itot, 1)).toFixed(3)})` });
    // wall light pools from each side, painted behind him (cb sits under the shadow divs)
    const cb = L.cb;
    cb.save(); cb.globalCompositeOperation = "lighter";
    live.forEach(([x, y, v, sz]) => { const R = 760 * sz; const g = cb.createRadialGradient(x, y, 0, x, y, R);
      g.addColorStop(0, `rgba(255,232,214,${(0.3 * v).toFixed(3)})`); g.addColorStop(0.3, `rgba(210,90,80,${(0.1 * v).toFixed(3)})`); g.addColorStop(1, "rgba(160,40,40,0)");
      cb.fillStyle = g; cb.fillRect(x - R, y - R, 2 * R, 2 * R); });
    cb.restore();
    // hard shadows: light from the left throws his shadow right, and vice versa
    const shadow = (e, I, dir) => { L.person(e); fx(e, Math.min(0.62, 0.6 * I), 0, `translate(${dir * 58}px, -16px) skewX(${dir * -3}deg)`);
      e.style.transformOrigin = "540px 1900px"; e.style.filter = "brightness(0) blur(1.6px)"; e.style.mixBlendMode = "multiply"; };
    shadow(s.shL, IL, 1); shadow(s.shR, IR, -1);
    // exposure blow-out on his lit side
    const lit = (e, I, deg) => { L.person(e);
      e.style.webkitMaskImage = e.style.maskImage = `linear-gradient(${deg}, #000 300px, rgba(0,0,0,.6) 470px, transparent 660px)`;
      fx(e, Math.min(1, 0.95 * I), 0); e.style.filter = "brightness(2.2) contrast(.92) saturate(.5) sepia(.14)"; };
    lit(s.litL, IL, "90deg"); lit(s.litR, IR, "270deg");
    // whole-frame wash on the hottest moments
    if (Itot > 0.05) { c.fillStyle = `rgba(255,246,236,${(0.16 * Math.max(0, Itot - 0.3)).toFixed(3)})`; c.fillRect(0, 0, 1080, 1920); }
    // camera bodies in ink, lenses poking in from the edges (lens tip at local x 0, body to the left)
    s.cams.forEach(([sd, y, sc, tilt, depth]) => {
      const dir = sd === 0 ? 1 : -1;
      c.save(); c.translate(camX(sd), y); c.rotate(dir * tilt * Math.PI / 180); c.scale(dir * sc, sc);
      c.globalAlpha = (0.9 - depth * 0.3) * camIn;
      c.filter = depth > 0.1 ? `blur(${(depth * 5).toFixed(1)}px)` : "none";
      c.fillStyle = "#0B0708";
      rr(c, -330, -58, 176, 116, 18); c.fill();                       // body
      rr(c, -350, -40, 40, 98, 14); c.fill();                          // grip
      c.beginPath(); c.moveTo(-292, -58); c.lineTo(-276, -92); c.lineTo(-206, -92); c.lineTo(-190, -58); c.fill();   // prism
      rr(c, -258, -120, 36, 30, 3); c.fill();                          // hot-shoe foot
      c.save(); c.translate(-240, -120); c.rotate(-0.12); rr(c, -54, -58, 108, 58, 8); c.fill(); c.restore();   // speedlight head, tipped forward
      rr(c, -160, -50, 70, 100, 8); c.fill();                          // lens mount + zoom ring
      rr(c, -94, -46, 60, 92, 6); c.fill();                            // lens barrel
      c.beginPath(); c.moveTo(-38, -50); c.lineTo(0, -62); c.lineTo(0, 62); c.lineTo(-38, 50); c.closePath(); c.fill();   // petal hood
      // tonal rims so the ink reads as objects, not holes
      c.lineWidth = 2 / sc; c.strokeStyle = "rgba(158,28,42,.65)";
      c.beginPath(); c.moveTo(-320, -57); c.lineTo(-292, -57); c.moveTo(-276, -91); c.lineTo(-206, -91); c.moveTo(-154, -49); c.lineTo(-96, -49);
      c.moveTo(-90, -45); c.lineTo(-40, -45); c.moveTo(-36, -49); c.lineTo(-2, -60); c.stroke();
      c.strokeStyle = "rgba(70,10,16,.9)"; c.lineWidth = 2.4 / sc;
      for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-148 + i * 10, -44); c.lineTo(-148 + i * 10, 44); c.stroke(); }   // grip ribs on the zoom ring
      c.strokeStyle = "rgba(242,237,227,.28)"; c.lineWidth = 2.2 / sc; c.beginPath(); c.ellipse(0, 0, 6, 56, 0, -1.2, 1.2); c.stroke();   // front glass
      c.fillStyle = "rgba(242,237,227,.22)"; c.save(); c.translate(-240, -120); c.rotate(-0.12); c.fillRect(52, -54, 3, 50); c.restore();   // flash window edge
      c.restore();
    });
    c.filter = "none";
    // blooms + star catch-lights
    c.save(); c.globalCompositeOperation = "lighter";
    live.forEach(([x, y, v, sz]) => {
      let R = 380 * sz, g = c.createRadialGradient(x, y, 0, x, y, R);
      g.addColorStop(0, `rgba(255,250,242,${(0.85 * v).toFixed(3)})`); g.addColorStop(0.12, `rgba(255,236,222,${(0.42 * v).toFixed(3)})`);
      g.addColorStop(0.45, `rgba(240,170,160,${(0.1 * v).toFixed(3)})`); g.addColorStop(1, "rgba(230,140,130,0)");
      c.fillStyle = g; c.fillRect(x - R, y - R, 2 * R, 2 * R);
      R = 70 * sz; g = c.createRadialGradient(x, y, 0, x, y, R);
      g.addColorStop(0, `rgba(255,255,253,${Math.min(1, 1.2 * v).toFixed(3)})`); g.addColorStop(0.5, `rgba(255,250,240,${(0.6 * v).toFixed(3)})`); g.addColorStop(1, "rgba(255,248,236,0)");
      c.fillStyle = g; c.fillRect(x - R, y - R, 2 * R, 2 * R);
      // star: 4 long spikes + 4 short diagonals, slight rotation per source
      const L4 = (260 + 180 * v) * sz, rot = ((x + y) % 7) * 0.02;
      const spike = (a, len, wd, al) => { c.save(); c.translate(x, y); c.rotate(a + rot); const sg = c.createLinearGradient(0, 0, len, 0);
        sg.addColorStop(0, `rgba(255,252,246,${al.toFixed(3)})`); sg.addColorStop(1, "rgba(255,240,230,0)");
        c.fillStyle = sg; c.beginPath(); c.moveTo(0, -wd); c.lineTo(len, 0); c.lineTo(0, wd); c.closePath(); c.fill(); c.restore(); };
      for (let i = 0; i < 4; i++) spike(i * Math.PI / 2, i % 2 ? L4 * 0.75 : L4 * 1.25, 3.2 * sz, 0.95 * v);
      for (let i = 0; i < 4; i++) spike(Math.PI / 4 + i * Math.PI / 2, L4 * 0.3, 2 * sz, 0.6 * v);
    });
    c.restore();
    // counter
    const ta = k.env(0.18, 0.2, oExpo);
    fx(s.tag, ta, 0, `translateY(${((1 - ta) * 16).toFixed(1)}px)`);
    const shots = Math.round(count * 9.5 + lt * 12);
    txt(s.n, String(shots).padStart(3, "0"));
    s.bar.style.width = `${(250 * clamp(lt / 1.3)).toFixed(1)}px`;
  },
});
