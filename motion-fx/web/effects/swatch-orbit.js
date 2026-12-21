// Swatch Orbit: three dark-glass hex-code pills swing in along a hairline orbit above the head, one by one,
// each landing with a pitched ping; the whole shot takes the palette's colour.
FX.def("swatch-orbit", {
  name: "Swatch Orbit", cat: "ui",
  desc: "A hairline orbit draws around their head and three dark-glass pills swing in along it one after another, each with a colour dot and its hex code, motion-blurred on the swing; the shot washes into the palette and the last pill glows.",
  use: "Colour talk, grading, brand palettes, 'the three colours I always use': any list of three that should feel designed.",
  needs: [],
  params: { colors: ["EB8858", "EDBF1E", "FFC000"], accent: "FFC000" },
  pre: 0.04, post: 0.1, dur: 2.4,
  sfx: [["mfx-swish", 0.0, -16, -0.5], ["mfx-ping-1", 0.30, -13, -0.35], ["mfx-swish", 0.12, -18, -0.2], ["mfx-ping-2", 0.42, -13, 0],
        ["mfx-swish", 0.24, -18, 0.2], ["mfx-ping-3", 0.54, -12, 0.35], ["mfx-bloom", 0.4, -19, 0], ["mfx-whoosh", 2.0, -21, 0.3]],
  setup(L) {
    const cols = this.params.colors.map(c => "#" + String(c).replace("#", ""));
    const root = el("div", "abs", L.IF); root.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    const wash = el("div", "abs", root);
    wash.style.cssText = `left:0;top:0;width:1080px;height:1920px;mix-blend-mode:soft-light;
      background:radial-gradient(90% 60% at 50% 30%, ${cols[2]}, ${cols[0]} 70%, ${darken(cols[0], .6)})`;
    const svg = MK.svg(root);
    const ring = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    ring.setAttribute("fill", "none"); ring.setAttribute("stroke", "#FFFFFF"); ring.setAttribute("stroke-width", "2");
    svg.appendChild(ring);
    const ring2 = ring.cloneNode(); svg.appendChild(ring2);
    const pills = cols.map((c, i) => {
      const arm = el("div", "abs", root); arm.style.cssText = "left:0;top:0;width:0;height:0";
      const p = el("div", "abs mg-glass", arm);
      p.style.cssText += `;left:-56px;width:112px;height:300px;border-radius:56px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:14px`;
      p.innerHTML = `<div style="writing-mode:vertical-rl;transform:rotate(180deg);font-family:var(--grot);font-weight:600;font-size:40px;letter-spacing:.06em;color:#F4F5F7;margin-bottom:18px">${String(this.params.colors[i]).replace("#", "").toUpperCase()}</div>
        <div class="dt" style="width:76px;height:76px;border-radius:50%;background:radial-gradient(circle at 35% 30%, ${lighten(c, .35)}, ${c} 55%, ${darken(c, .25)});box-shadow:inset 0 0 0 4px rgba(255,255,255,.85), 0 6px 18px rgba(0,0,0,.4)"></div>`;
      const halo = el("div", "abs", arm);
      halo.style.cssText = `left:-150px;top:-60px;width:300px;height:420px;border-radius:50%;background:radial-gradient(closest-side, ${rgba(c, .55)}, transparent);mix-blend-mode:screen`;
      return { arm, p, halo, c };
    });
    return { root, wash, ring, ring2, pills };
  },
  frame(k, L, s) {
    const [cx, top, hw, chin] = k.head, cy = (top + chin) / 2 - 40, R = 330 + hw * 0.4;
    const out = k.out(0.32, iCubic);
    // the shot takes the palette
    s.wash.style.opacity = (0.55 * oCubic(seg(k.lt, 0.25, 0.8)) * (1 - out)).toFixed(3);
    // hairline orbit: draws on from the left, a second fainter ring for depth
    const dr = oExpo(seg(k.lt, 0, 0.5)) * (1 - out);
    [[s.ring, R, 0.42], [s.ring2, R * 0.78, 0.2]].forEach(([r, rad, op]) => {
      const c = 2 * Math.PI * rad;
      r.setAttribute("cx", cx); r.setAttribute("cy", cy); r.setAttribute("r", rad.toFixed(1));
      r.setAttribute("stroke-dasharray", `${(c * 0.62 * dr).toFixed(1)} ${c}`);
      r.setAttribute("transform", `rotate(-232 ${cx} ${cy})`);
      r.setAttribute("stroke-opacity", (op * dr).toFixed(3));
    });
    // pills swing in along the orbit (from far left, overshoot, settle), then continue round and out
    const A = [-34, -12, 10];
    s.pills.forEach((q, i) => {
      const t = k.lt - 0.04 - i * 0.12;
      const sp = spring(t, 0.62, 11);
      const ex = iCubic(seg(k.t, k.t1 - 0.34 + i * 0.04, k.t1 - 0.02 + i * 0.03));
      const ang = A[i] - (1 - sp) * 130 + ex * 95;
      const vis_ = t > -0.02 && ex < 0.999;
      q.arm.style.display = vis_ ? "block" : "none"; if (!vis_) return;
      // angular speed -> tangential blur
      const v = Math.abs((spring(t + 1 / 30, 0.62, 11) - sp) * 130 + (ex > 0 ? 6 : 0)) * R * Math.PI / 180;
      q.arm.style.transform = `translate(${cx}px, ${cy}px) rotate(${ang.toFixed(2)}deg)`;
      q.p.style.top = `${(-R - 300 + 60).toFixed(1)}px`;
      q.halo.style.top = `${(-R - 300).toFixed(1)}px`;
      mblur(q.p, Math.min(v * 0.35, 40), 0);
      q.p.style.opacity = (clamp(t / 0.08) * (1 - ex)).toFixed(3);
      const lit = i === 2 ? oCubic(seg(k.lt, 0.55, 0.9)) : 0.25 * oCubic(seg(t, 0.3, 0.6));
      q.halo.style.opacity = (lit * (1 - ex)).toFixed(3);
    });
  },
});
