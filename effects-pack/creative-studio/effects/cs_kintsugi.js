// Kintsugi: hairline cracks race across him like broken pottery, then molten gold flows into every crack (a hot glowing
// front cooling to brass seams that catch the window light), and he heals back to normal.
FX.def("cs_kintsugi", {
  name: "Kintsugi", cat: "person",
  desc: "Hairline cracks race across him like a broken ceramic bowl, then molten gold flows into every crack, a white-hot front cooling into brass seams that glint in the window light, before the seams melt away and he heals back to normal.",
  use: "Resilience, comebacks, 'broken but better', lessons from failure and any emotional or reflective beat.",
  needs: ["cut", "head"],
  pre: 0.0, post: 0.1,
  sfx: [["pv-glass", 0.02, -18], ["pv-tick2", 0.12, -22], ["pv-tick", 0.22, -23], ["pv-riser", 0.32, -22], ["pv-shimmer", 0.5, -18], ["pv-chime", 0.78, -19], ["pv-glow", 0.98, -22]],
  setup(L) {
    const wrap = el("div", "abs", L.IF);
    wrap.style.cssText = "left:0;top:0;width:1080px;height:1920px;-webkit-mask-size:1080px 1920px;mask-size:1080px 1920px;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;";
    const cv = el("canvas", "", wrap); cv.width = 1080; cv.height = 1920;
    // crack network (deterministic): origins on face, chest, arm and thigh
    const r = rng(2024);
    const paths = [];
    const grow = (x, y, ang, len, depth, t0) => {
      const pts = [[x, y]]; let L0 = 0; const base = ang;
      while (L0 < len) {
        const sl = 16 + r() * 22; ang += (r() - 0.5) * 1.3; ang = lerp(ang, base, 0.45);
        x += Math.cos(ang) * sl; y += Math.sin(ang) * sl; L0 += sl; pts.push([x, y]);
      }
      const p = { pts, len: L0, t0, depth, wseed: r() * 10 }; paths.push(p); return p;
    };
    // a connected break pattern: long spines that follow his form, plus T-branches that start ON a spine
    const spines = [
      grow(370, 985, 0.3, 300, 0, 0.0),      // across the chest, following the tee fold
      grow(520, 1165, 0.55, 470, 0, 0.03),     // down the near thigh and shin
      grow(560, 1130, 0.62, 420, 0, 0.05),     // along the far thigh
      grow(520, 900, 1.45, 260, 0, 0.02),      // down the torso from the collar
    ];
    spines.forEach((sp, si) => {
      const nb = si === 3 ? 2 : 3;
      for (let j = 0; j < nb; j++) {
        const at = Math.floor(sp.pts.length * (0.25 + 0.5 * (j + r() * 0.5) / nb));
        const [x, y] = sp.pts[at], [x0, y0] = sp.pts[at - 1];
        const dir = Math.atan2(y - y0, x - x0) + (j % 2 ? 1 : -1) * (0.9 + r() * 0.5);
        grow(x, y, dir, 70 + r() * 90, 1, sp.t0 + at * 14 / 900);
      }
    });
    paths.forEach(p => { p.cum = [0]; for (let i = 1; i < p.pts.length; i++) p.cum.push(p.cum[i - 1] + Math.hypot(p.pts[i][0] - p.pts[i - 1][0], p.pts[i][1] - p.pts[i - 1][1])); });
    return { wrap, cv, ctx: cv.getContext("2d"), paths };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const live = lt < d;
    vis(s.wrap, live); if (!live) return;
    // mask the drawing to his silhouette (this frame's cut-out alpha)
    const mu = L.cutUrl(k.ft); L.need(mu);
    const mv = `url("${mu}")`;
    if (s.wrap.dataset.m !== mu) { s.wrap.style.webkitMaskImage = mv; s.wrap.style.maskImage = mv; s.wrap.dataset.m = mu; }
    const c = s.ctx; c.clearRect(0, 0, 1080, 1920);
    // follow him: offset by the head track relative to frame 0
    const [hx, ht] = k.head;
    const dx = (hx - 428) * 0.8, dy = (ht - 694) * 0.8;
    c.save(); c.translate(dx, dy);
    const crackP = (p) => clamp((lt - 0.02 - p.t0) / 0.28);          // crack propagation
    const goldP = (p) => clamp((lt - 0.36 - p.t0) / 0.32);       // gold flow
    const heal = ioCubic(clamp((lt - (d - 0.24)) / 0.24));
    const seg = (p, frac, fn) => { // walk the polyline up to frac of its length
      const target = p.len * frac;
      for (let i = 1; i < p.pts.length; i++) {
        if (p.cum[i - 1] >= target) break;
        const a = p.pts[i - 1], b = p.pts[i];
        const u = clamp((target - p.cum[i - 1]) / (p.cum[i] - p.cum[i - 1]));
        fn(a, [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], u >= 1);
      }
    };
    c.lineCap = "round"; c.lineJoin = "round";
    // 1) dark hairline cracks with a chipped light edge
    const crackA = 1 - clamp((lt - 0.5) / 0.3) * 0.6 - heal * 0.4;
    s.paths.forEach(p => {
      const f = crackP(p); if (f <= 0) return;
      const w = p.depth ? 1.5 : 2.4;
      seg(p, f, (a, b) => {
        c.strokeStyle = `rgba(255,246,230,${(0.35 * crackA).toFixed(3)})`; c.lineWidth = w + 1.4;
        c.beginPath(); c.moveTo(a[0] + 1, a[1] + 1); c.lineTo(b[0] + 1, b[1] + 1); c.stroke();
        c.strokeStyle = `rgba(28,16,8,${(0.9 * crackA).toFixed(3)})`; c.lineWidth = w;
        c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
      });
    });
    // 2) gold lacquer: variable width, metallic across its width, specular on the window side; hot bead only at the tip
    const ga = 1 - heal;
    const wAt = (p, d0) => { const n = Math.sin(d0 * 0.045 + p.wseed) * 0.5 + Math.sin(d0 * 0.11 + p.wseed * 2) * 0.3;
      return (p.depth ? 1.1 : 1.7) + (p.depth ? 1.3 : 2.6) * clamp(0.5 + 0.7 * n); };
    if (ga > 0.01) s.paths.forEach(p => {
      const f = goldP(p); if (f <= 0) return;
      const layers = [["rgba(34,18,6,", 1.6, 0, 0.75], ["rgba(120,84,30,", 0, 0, 1], ["rgba(176,132,60,", -0.35, 0.25, 1], ["rgba(214,172,104,", -0.65, 0.8, 1], ["rgba(255,236,200,", -0.88, 1.4, 0.9]];
      layers.forEach(([col, dw, off, al]) => {
        let walked = 0;
        seg(p, f, (a, b) => {
          const L1 = Math.hypot(b[0] - a[0], b[1] - a[1]); walked += L1;
          const w = wAt(p, walked);
          const ww = dw > 0 ? w + dw : w * (1 + dw);
          // normal pointing up-right (toward the window)
          let nx = -(b[1] - a[1]) / (L1 || 1), ny = (b[0] - a[0]) / (L1 || 1);
          if (nx - ny < 0) { nx = -nx; ny = -ny; }
          const ox = nx * off * w * 0.3, oy = ny * off * w * 0.3;
          c.strokeStyle = col + (al * ga).toFixed(3) + ")"; c.lineWidth = Math.max(0.6, ww);
          c.beginPath(); c.moveTo(a[0] + ox, a[1] + oy); c.lineTo(b[0] + ox, b[1] + oy); c.stroke();
        });
      });
      // white-hot bead at the advancing tip, cooling to brass behind it
      if (f < 1 && !p.depth) {
        let tip = p.pts[0]; seg(p, f, (a, b) => { tip = b; });
        const g = c.createRadialGradient(tip[0], tip[1], 0, tip[0], tip[1], 9);
        g.addColorStop(0, `rgba(255,250,232,${ga.toFixed(3)})`); g.addColorStop(0.45, `rgba(255,186,96,${(0.8 * ga).toFixed(3)})`); g.addColorStop(1, "rgba(228,120,40,0)");
        c.fillStyle = g; c.beginPath(); c.arc(tip[0], tip[1], 9, 0, 7); c.fill();
      }
    });
    c.restore();
    // a breath of warm light on him while the gold is hot
    const warm = Math.sin(Math.PI * clamp((lt - 0.36) / (d - 0.36))) * (1 - heal);
    L.video({ filter: `brightness(${(1 - 0.06 * clamp(lt / 0.2) * (1 - heal) + 0.04 * warm).toFixed(3)}) contrast(${(1 + 0.05 * warm).toFixed(3)})` });
  },
});
