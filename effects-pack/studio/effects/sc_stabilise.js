// Stabilise: the shot starts to shake like a handheld camera; fixed corner brackets and a gimbal crosshair appear,
// a "Stabilising" pill runs its progress ring, and the picture locks rock steady (brackets snap in, LOCKED).
FX.def("sc_stabilise", {
  name: "Stabilise", cat: "camera",
  desc: "The shot shakes like a handheld camera while fixed corner brackets, a gimbal crosshair on his face and a graphite Stabilising pill appear; the progress ring fills and the picture locks rock steady with a crisp snap.",
  use: "Fix-it moments, 'before and after' of a gimbal or editing trick, or to signal control and calm after chaos.",
  needs: ["head"],
  params: {},
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -22, 0], ["pv-tick", 0.12, -22, 0], ["pv-typing", 0.22, -26, 0], ["pv-thump", 0.6, -13, 0], ["pv-click", 0.62, -17, 0], ["pv-chime", 0.66, -22, 0], ["pv-whip", 1.0, -21, 0]],
  setup(L) {
    const ov = el("div", "abs", L.OV);
    ov.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const br = (x, y, sx, sy) => `<path d="M ${x} ${y + sy * 64} L ${x} ${y} L ${x + sx * 64} ${y}" fill="none" stroke="#F5F7F6" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>
      <path d="M ${x} ${y + sy * 64} L ${x} ${y} L ${x + sx * 64} ${y}" fill="none" stroke="#121820" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
    ov.innerHTML = `<svg class="brk" width="1080" height="1920" style="position:absolute;left:0;top:0;overflow:visible">
        <g class="b0">${br(110, 380, 1, 1)}</g><g class="b1">${br(970, 380, -1, 1)}</g><g class="b2">${br(110, 1560, 1, -1)}</g><g class="b3">${br(970, 1560, -1, -1)}</g></svg>
      <svg class="ch" width="200" height="200" viewBox="-100 -100 200 200" style="position:absolute;left:0;top:0;margin:-100px 0 0 -100px;overflow:visible">
        <g fill="none" stroke-linecap="round">
          <circle r="92" stroke="#F5F7F6" stroke-width="6" opacity=".85"/><circle r="92" stroke="#121820" stroke-width="2.2"/>
          <path d="M 0 -120 V -100 M 0 100 V 120 M -120 0 H -100 M 100 0 H 120" stroke="#F5F7F6" stroke-width="6" opacity=".85"/>
          <path d="M 0 -120 V -100 M 0 100 V 120 M -120 0 H -100 M 100 0 H 120" stroke="#121820" stroke-width="2.2"/></g>
        <g class="inner" fill="none"><path d="M -92 -40 A 100 100 0 0 1 -40 -92 M 92 40 A 100 100 0 0 1 40 92" stroke="#121820" stroke-width="2" opacity=".6"/></g>
        <circle class="lk" cy="-92" r="8" fill="var(--copper)" stroke="#F5F7F6" stroke-width="2.5"/></svg>`;
    const pill = el("div", "abs glass-dark", L.OV);
    pill.style.cssText += "left:0;top:404px;height:76px;border-radius:999px;display:flex;align-items:center;gap:16px;padding:0 30px 0 18px;white-space:nowrap;";
    pill.innerHTML = `<svg width="44" height="44" viewBox="-22 -22 44 44"><circle r="17" fill="none" stroke="rgba(245,247,246,.2)" stroke-width="4"/>
        <circle class="pr" r="17" fill="none" stroke="#F5F7F6" stroke-width="4" stroke-linecap="round" stroke-dasharray="106.8" stroke-dashoffset="106.8" transform="rotate(-90)"/>
        <path class="ok" d="M -7 0.5 L -2 5.5 L 7.5 -5" fill="none" stroke="#F5F7F6" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" opacity="0"/></svg>
      <div style="position:relative;height:30px;width:250px;overflow:hidden">
        <div class="t1" style="position:absolute;left:0;top:0;font:600 26px var(--sans);color:var(--ivory);letter-spacing:.01em">Stabilising…</div>
        <div class="t2" style="position:absolute;left:0;top:0;font:600 26px var(--sans);color:var(--ivory);letter-spacing:.01em">Locked&nbsp;&nbsp;<span style="font:500 21px var(--mono);color:rgba(245,247,246,.62);letter-spacing:.1em">3-AXIS</span></div></div>`;
    const q = (c) => ov.querySelector(c);
    return { ov, b: [0, 1, 2, 3].map(i => q(".b" + i)), ch: q(".ch"), inner: q(".inner"), lk: q(".lk"), pill, pr: pill.querySelector(".pr"), ok: pill.querySelector(".ok"),
      t1: pill.querySelector(".t1"), t2: pill.querySelector(".t2") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, LOCK = 0.6;
    // handheld shake: layered sines (pure function of time), ramps in, dies at the lock with a tiny settle
    const ramp = clamp(lt / 0.14), lockP = clamp((lt - LOCK) / 0.1), live = ramp * (1 - oCubic(lockP));
    const t = k.t;
    const nx = Math.sin(t * 31) * 0.5 + Math.sin(t * 47 + 1.3) * 0.32 + Math.sin(t * 83 + 2.1) * 0.18;
    const ny = Math.sin(t * 27 + 0.7) * 0.5 + Math.sin(t * 53 + 2.4) * 0.3 + Math.sin(t * 91 + 0.2) * 0.2;
    const nr = Math.sin(t * 23 + 1.1) * 0.6 + Math.sin(t * 61) * 0.4;
    const settle = lt > LOCK ? Math.sin((lt - LOCK) * 40) * Math.exp(-(lt - LOCK) * 18) * 3 : 0;
    const zoom = 1 + 0.045 * clamp(lt / 0.12) * (1 - ioCubic(clamp((lt - (d - 0.2)) / 0.2)));
    L.cam({ s: zoom, x: nx * 26 * live + settle, y: ny * 20 * live, r: nr * 1.1 * live, blur: Math.abs(nx) * 2.2 * live, ox: 540, oy: 960 });
    // overlays
    const oi = oQuint(clamp((lt - 0.06) / 0.24)), oo = iCubic(clamp((lt - (d - 0.18)) / 0.18));
    const snap = lt > LOCK ? oBack(clamp((lt - LOCK) / 0.2), 2.4) : 0;
    const inset = (1 - oi) * 40 + snap * 26 - oo * 30;
    const dirs = [[1, 1], [-1, 1], [1, -1], [-1, -1]];
    s.b.forEach((g, i) => g.setAttribute("transform", `translate(${(dirs[i][0] * inset).toFixed(1)} ${(dirs[i][1] * inset).toFixed(1)})`));
    s.ov.style.opacity = (clamp(oi * 1.4) * (1 - oo)).toFixed(3);
    const [hx, ht, , chin] = k.head, fy = (ht + chin) / 2 - 4, fxx = hx - 22;
    // the crosshair hunts while the shot shakes, then lands on his face
    const hunt = live * 1;
    const cx = fxx + nx * 30 * hunt, cy = fy + ny * 24 * hunt;
    const chs = 1.25 - 0.25 * oi - 0.12 * snap;
    s.ch.style.transform = `translate(${cx.toFixed(1)}px,${cy.toFixed(1)}px) scale(${chs.toFixed(3)}) rotate(${(nr * 8 * live).toFixed(2)}deg)`;
    s.inner.setAttribute("transform", `rotate(${(lt * 160 * (1 - clamp(snap))).toFixed(1)})`);
    s.lk.setAttribute("opacity", clamp(snap).toFixed(3));
    // pill
    const pw = 380;
    const pi = oBack(clamp((lt - 0.1) / 0.26), 1.6);
    fx(s.pill, clamp(pi) * (1 - oo), oo * 6, `translate(${(540 - pw / 2).toFixed(1)}px,${((1 - clamp(pi)) * -20).toFixed(1)}px) scale(${(0.9 + 0.1 * clamp(pi)).toFixed(3)})`);
    s.pill.style.width = pw + "px";
    const pr = clamp((lt - 0.16) / (LOCK - 0.16));
    s.pr.setAttribute("stroke-dashoffset", (106.8 * (1 - ioCubic(pr))).toFixed(2));
    s.ok.setAttribute("opacity", clamp((lt - LOCK) / 0.06).toFixed(3));
    const sw = oQuint(clamp((lt - LOCK) / 0.22));
    s.t1.style.transform = `translateY(${(-sw * 32).toFixed(1)}px)`; s.t1.style.opacity = (1 - sw).toFixed(3);
    s.t2.style.transform = `translateY(${((1 - sw) * 32).toFixed(1)}px)`; s.t2.style.opacity = sw.toFixed(3);
    s.t1.textContent = "Stabilising" + ".".repeat(1 + Math.floor(lt * 8) % 3);
  },
});
