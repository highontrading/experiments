// Orb Burst: a full-frame interlude. A thousand particles fly in and assemble into a slowly turning 3D sphere with
// real perspective depth; it breathes and glows, then releases a shockwave that floods the frame with the accent
// while a statement sets, and the whole scene closes through a circular iris back onto the footage.
FX.def("orb-burst", {
  name: "Orb Burst", cat: "transition",
  desc: "A full-frame interlude: a thousand particles fly in and assemble into a slowly turning 3D sphere with true perspective depth, it breathes and glows, then releases a shockwave that floods the frame with the accent colour as a statement sets, and the scene closes through a circular iris back onto the shot.",
  use: "A chapter break or the big idea ('More customers mean more tasks'): the most cinematic beat of an edit.",
  needs: [],
  params: { bg: "0B1209", accent: "B8F23A", label: "THE SHIFT", line1: "More customers", line2: "mean more tasks", ink: "0B0D08" },
  pre: 0.02, post: 0.06, dur: 3.2,
  sfx: [["mfxu-glow", 0.0, -18, 0], ["mfxu-count", 0.15, -24, 0], ["mfxu-chime-1", 0.35, -22, -0.2], ["mfxu-chime-3", 0.65, -22, 0.2],
        ["mfxu-haptic", 1.4, -12, 0], ["mfxu-confirm", 1.45, -15, 0], ["mfxu-key", 1.75, -22, 0], ["mfxu-key-2", 1.87, -22, 0], ["mfxu-chime-5", 2.1, -20, 0], ["mfxu-tap", 2.9, -20, 0]],
  setup(L) {
    const p = this.params;
    const root = el("div", "abs", L.TOP); root.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    const bg = el("div", "abs", root); bg.style.cssText = `left:0;top:0;width:1080px;height:1920px;background:radial-gradient(70% 50% at 50% 45%, ${lighten("#" + p.bg, .12)}, #${p.bg})`;
    const flood = el("div", "abs", root); flood.style.cssText = `left:0;top:0;width:1080px;height:1920px;background:radial-gradient(80% 60% at 50% 45%, ${lighten("#" + p.accent, .35)}, #${p.accent})`;
    const cv = el("canvas", "abs", root); cv.width = 1080; cv.height = 1920; cv.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    const sv = MK.svg(root); const ring = document.createElementNS("http://www.w3.org/2000/svg", "circle"); ring.setAttribute("fill", "none"); sv.appendChild(ring);
    const txtEl = el("div", "abs", root); txtEl.style.cssText = `left:0;width:1080px;text-align:center;color:#${p.ink}`;
    txtEl.innerHTML = `<div class="lb" style="font-family:var(--mono);font-weight:500;font-size:40px;letter-spacing:.16em">${p.label}</div>
      <div class="l1" style="margin-top:18px;white-space:pre;font-family:var(--sans);font-weight:700;font-size:128px;letter-spacing:-.045em;line-height:1">${p.line1}</div>
      <div class="l2" style="white-space:pre;font-family:var(--serif);font-style:italic;font-size:150px;line-height:1.05">${p.line2}</div>`;
    // fibonacci sphere + scattered start positions (deterministic)
    const r = rng(17), N = 1100, P = [];
    for (let i = 0; i < N; i++) { const y = 1 - (i / (N - 1)) * 2, rad = Math.sqrt(1 - y * y), th = i * 2.399963;
      P.push({ x: Math.cos(th) * rad, y, z: Math.sin(th) * rad, sx: (r() - .5) * 2600, sy: (r() - .5) * 3400, d: r() * 0.35, n: r() * 6.28 }); }
    return { root, bg, flood, cv, ctx: cv.getContext("2d"), ring, txtEl, lb: txtEl.querySelector(".lb"), l1: txtEl.querySelector(".l1"), l2: txtEl.querySelector(".l2"), P };
  },
  frame(k, L, s) {
    const p = this.params, t = k.lt, D = k.t1 - k.t0, A = "#" + p.accent, ctx = s.ctx;
    const cx = 540, cy = 900, R = 300;
    const burst = seg(t, 1.4, 2.0), flood = oCubic(seg(t, 1.42, 1.9));
    // iris in (open from a point) and iris out (close to a point) onto the footage
    const irisIn = oQuint(seg(t, 0, 0.35)), irisOut = 1 - iCubic(seg(t, D - 0.4, D));
    const rad = 2300 * Math.min(irisIn, irisOut);
    s.root.style.clipPath = `circle(${rad.toFixed(1)}px at 540px 900px)`;
    s.flood.style.opacity = flood.toFixed(3);
    ctx.clearRect(0, 0, 1080, 1920);
    const rot = t * 0.9, tilt = 0.35, asm = oQuint(seg(t, 0.05, 1.0));
    const col = hex2rgb(flood > 0.5 ? "#" + p.ink : A);
    const breathe = 1 + 0.03 * Math.sin(t * 4);
    for (const q of s.P) {
      const a = clamp((asm - q.d * 0.6) / 0.7);
      // rotate (y axis) + tilt (x axis), organic displacement
      const disp = 1 + 0.06 * Math.sin(q.n + t * 3) + oCubic(burst) * (0.6 + q.d * 2.2);
      let x = q.x * Math.cos(rot) - q.z * Math.sin(rot), z = q.x * Math.sin(rot) + q.z * Math.cos(rot), y = q.y;
      const y2 = y * Math.cos(tilt) - z * Math.sin(tilt), z2 = y * Math.sin(tilt) + z * Math.cos(tilt);
      const f = 900 / (900 + z2 * R * disp), px = cx + x * R * disp * breathe * f, py = cy + y2 * R * disp * breathe * f;
      const X = lerp(cx + q.sx, px, oQuint(a)), Y = lerp(cy + q.sy, py, oQuint(a));
      const depth = (1 - z2) / 2, sz = (2.2 + 3.2 * depth) * f * (1 - 0.6 * burst);
      const al = clamp(a * 1.4) * (0.25 + 0.75 * depth) * (1 - oCubic(clamp(burst * 1.6)));   // particles dissolve as they fly out
      if (al < 0.01) continue;
      ctx.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${al.toFixed(3)})`;
      ctx.fillRect(X - sz / 2, Y - sz / 2, sz, sz);
    }
    // the burst settles into one huge, slowly turning field of points around the statement, so the hold never stops
    const halo = oCubic(seg(t, 1.75, 2.5));
    if (halo > 0) { const r2 = rot * .32 + .4, RH = lerp(560, 860, oQuint(seg(t, 1.6, 2.7))) + (t - 1.6) * 14;
      for (const q of s.P) { const x = q.x * Math.cos(r2) - q.z * Math.sin(r2), z = q.x * Math.sin(r2) + q.z * Math.cos(r2), y2 = q.y * Math.cos(tilt) - z * Math.sin(tilt), z2 = q.y * Math.sin(tilt) + z * Math.cos(tilt);
        const f = 2400 / (2400 + z2 * RH), X = cx + x * RH * f, Y = cy + y2 * RH * f, d = Math.abs(Y - cy - 6), al = halo * (.12 + .5 * (1 - z2) / 2) * clamp((d - 210) / 210), sz = (3 + 5 * (1 - z2) / 2) * f;
        if (al < .01) continue; ctx.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${al.toFixed(3)})`; ctx.beginPath(); ctx.arc(X, Y, sz / 2, 0, 6.283); ctx.fill(); } }
    // core glow
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.4);
    g.addColorStop(0, rgba(A, 0.35 * asm * (1 - flood))); g.addColorStop(1, rgba(A, 0));
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);
    // shockwave ring
    const sw = seg(t, 1.38, 2.1);
    s.ring.setAttribute("cx", cx); s.ring.setAttribute("cy", cy); s.ring.setAttribute("r", (R * (1 + oCubic(sw) * 3)).toFixed(1));
    s.ring.setAttribute("stroke", flood > 0.5 ? "#" + p.ink : "#fff"); s.ring.setAttribute("stroke-width", (10 * (1 - sw)).toFixed(2));
    s.ring.setAttribute("stroke-opacity", (sw > 0 && sw < 1 ? 1 - sw : 0).toFixed(3));
    // the statement sets on the flood
    s.txtEl.style.top = "760px";
    s.txtEl.style.transformOrigin = "540px 160px"; s.txtEl.style.transform = `scale(${(1 + .02 * Math.max(0, t - 1.6)).toFixed(4)})`;
    const la = oCubic(seg(t, 1.6, 1.95)), a1 = oQuint(seg(t, 1.7, 2.15)), a2 = oQuint(seg(t, 1.9, 2.4));
    s.lb.style.opacity = la.toFixed(3); s.lb.style.letterSpacing = `${(0.16 + (1 - la) * 0.2).toFixed(3)}em`;
    s.l1.style.opacity = a1.toFixed(3); s.l1.style.transform = `translateY(${((1 - a1) * 40).toFixed(1)}px)`; s.l1.style.filter = `blur(${((1 - a1) * 10).toFixed(1)}px)`;
    s.l2.style.opacity = a2.toFixed(3); s.l2.style.transform = `translateY(${((1 - a2) * 40).toFixed(1)}px)`; s.l2.style.filter = `blur(${((1 - a2) * 10).toFixed(1)}px)`;
  },
});
