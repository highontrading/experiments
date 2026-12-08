// Glass Shatter: the opening close-up is a pane of glass. An impact cracks it from one point, then the shards tumble
// away in 3D, each with a lit ivory edge and a warm shadow, revealing the wide shot underneath.
FX.def("rd_glass-shatter", {
  name: "Glass Shatter", cat: "frame",
  desc: "The close-up cracks from a single impact point into a web of lit fractures, then the shards tumble away in depth with ivory edges and warm shadows to reveal the wide shot behind.",
  use: "Hard cuts with attitude: openers, drops and before/after reveals where the next shot should break through the last one.",
  needs: [],
  params: { zoom: 1.85, impact: [690, 1010] },
  pre: 0.0, post: 0.1,
  sfx: [["pv-thump", 0.08, -12], ["pv-glass", 0.09, -10, 0.15], ["pv-shimmer", 0.12, -22, 0.2], ["pv-whoosh", 0.36, -17, -0.1], ["pv-glass", 0.42, -20, -0.3]],
  setup(L) {
    const P = this.params, [px, py] = P.impact;
    const r = rng(4211);
    // radial-and-ring fracture pattern around the impact point
    const NR = 11, rings = [80, 200, 400, 700, 1150, 2600];
    const ang = []; for (let i = 0; i < NR; i++) ang.push((i + (r() - 0.5) * 0.55) / NR * Math.PI * 2 - 0.4);
    const pts = rings.map((R0, j) => ang.map((a, i) => { const rr = R0 * (1 + (j ? (r() - 0.5) * 0.36 : 0)), aa = a + (r() - 0.5) * 0.09 * (j > 0);
      return [px + Math.cos(aa) * rr, py + Math.sin(aa) * rr]; }));
    const center = [px, py];
    const shards = [];
    const shc = el("canvas", "", L.OV); shc.width = 1080; shc.height = 1920; shc.style.filter = "blur(16px)";
    const wrap = el("div", "abs", L.OV);
    wrap.style.cssText = "left:0;top:0;width:1080px;height:1920px;perspective:1600px;perspective-origin:50% 50%;";
    const mk = (poly, ring) => {
      const cx = poly.reduce((s, p) => s + p[0], 0) / poly.length, cy = poly.reduce((s, p) => s + p[1], 0) / poly.length;
      if (cx < -500 || cx > 1580 || cy < -500 || cy > 2420) return;
      const o = el("div", "abs", wrap);
      o.style.cssText = `left:0;top:0;width:1080px;height:1920px;transform-origin:${cx.toFixed(1)}px ${cy.toFixed(1)}px;`;
      const img = el("div", "abs", o);
      const cp = poly.map(p => `${p[0].toFixed(1)}px ${p[1].toFixed(1)}px`).join(",");
      img.style.cssText = `left:0;top:0;width:1080px;height:1920px;clip-path:polygon(${cp});`;
      const im = img;
      const sv = `<svg width="1080" height="1920" style="position:absolute;left:0;top:0;overflow:visible"><polygon points="${poly.map(p => p.map(v => v.toFixed(1)).join(",")).join(" ")}" fill="none" stroke="#F2EDE3" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
      const edge = $(`<div class="abs" style="left:0;top:0">${sv}</div>`); o.appendChild(edge);
      const dx = cx - px, dy = cy - py, dist = Math.hypot(dx, dy) || 1;
      shards.push({ o, im, img, edge, poly, cx, cy, dx: dx / dist, dy: dy / dist, dist, ring,
        rx: (r() - 0.5) * 2, ry: (r() - 0.5) * 2, rz: (r() - 0.5) * 2, sp: 0.75 + r() * 0.5, del: r() });
    };
    for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < NR; i++) {
      const i2 = (i + 1) % NR;
      if (j === 0) mk([center, pts[0][i], pts[0][i2]], 0);
      mk([pts[j][i], pts[j][i2], pts[j + 1][i2], pts[j + 1][i]], j + 1);
    }
    // crack web + impact glint drawn on top while the pane is still whole
    const cv = el("canvas", "", L.OV); cv.width = 1080; cv.height = 1920;
    const glint = el("div", "abs", L.OV);
    glint.style.cssText = `left:${px - 160}px;top:${py - 160}px;width:320px;height:320px;border-radius:50%;background:radial-gradient(circle, rgba(255,250,238,.95) 0%, rgba(230,207,159,.55) 14%, rgba(230,207,159,.12) 40%, transparent 70%);`;
    const tag = el("div", "abs", L.OV);
    tag.style.cssText = "left:72px;top:1452px;font:500 22px/1.7 var(--mono);letter-spacing:.24em;color:var(--ivory);text-transform:uppercase;white-space:nowrap;";
    tag.innerHTML = `<div style="width:56px;height:1px;background:var(--ivory);margin-bottom:18px"></div>Shot 01 <span style="color:var(--champagne)">/</span> 02<br><span style="color:var(--muted)">Break to wide</span>`;
    return { shc, sctx: shc.getContext("2d"), wrap, shards, cv, ctx: cv.getContext("2d"), glint, tag, pts, rings, NR, px, py };
  },
  frame(k, L, s) {
    const P = this.params, Z = P.zoom;
    const lt = k.lt, T_IMP = 0.09, T_FALL = 0.34;
    // close-up framing of the live frame (scaled around his chest/face)
    const fx0 = 538, fy0 = 300;
    const bs = `${(1080 * Z).toFixed(1)}px ${(1920 * Z).toFixed(1)}px`, bp = `${(fx0 - fx0 * Z).toFixed(1)}px ${(fy0 - fy0 * Z).toFixed(1)}px`;
    const src = L.srcUrl(k.ft); L.need(src);
    const sc = s.sctx; sc.clearRect(0, 0, 1080, 1920); let anyS = false;
    const fallG = lt - T_FALL;
    let any = false;
    s.shards.forEach(sh => {
      // before the fall: tiny separation along the fracture as the pane flexes
      const crack = oExpo(clamp((lt - T_IMP) / 0.16));
      const sep = crack * Math.min(10, 2 + sh.dist * 0.008);
      const t = fallG - (sh.dist / 900) * 0.16 - sh.del * 0.06;
      let tx = sh.dx * sep, ty = sh.dy * sep, tz = 0, rx = 0, ry = 0, rz = 0, op = 1;
      if (t > 0) {
        const v = 520 * sh.sp;
        tx += sh.dx * v * t * 0.9;
        ty += sh.dy * v * t * 0.6 + 0.5 * 4200 * t * t;
        tz = 260 * t * sh.sp + 80 * oExpo(clamp(t / 0.2));
        rx = sh.rx * 160 * t; ry = sh.ry * 160 * t; rz = sh.rz * 70 * t;
        op = 1 - clamp((t - 0.3) / 0.2);
      }
      const sheen = clamp(0.06 + (t > 0 ? 0.32 * Math.abs(Math.sin((sh.rx * 160 * t + sh.ry * 120 * t) * Math.PI / 180)) : 0));
      const dark = t > 0 ? 0.28 * clamp(t * 2.5) : 0;
      const bg = `linear-gradient(${(115 + sh.rz * 40).toFixed(0)}deg, rgba(255,250,240,0) 30%, rgba(255,250,240,${sheen.toFixed(3)}) 48%, rgba(255,250,240,0) 62%), linear-gradient(rgba(20,0,4,${dark.toFixed(3)}), rgba(20,0,4,${dark.toFixed(3)})), url("${src}")`;
      if (sh.img.dataset.bg !== bg) { sh.img.style.backgroundImage = bg; sh.img.dataset.bg = bg; }
      sh.img.style.backgroundSize = `100% 100%, 100% 100%, ${bs}`; sh.img.style.backgroundPosition = `0 0, 0 0, ${bp}`;
      const on = op > 0.01;
      vis(sh.o, on);
      if (!on) return;
      any = true;
      sh.o.style.transform = `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,${tz.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`;
      sh.o.style.opacity = op.toFixed(3);
      // shadow only once shards lift off the wall; edges brighten as they catch the light
      if (t > 0) {   // soft warm shadow cast on the wall below the lifted shard (2D approximation, blurred as one layer)
        anyS = true; const lift = clamp(t * 3), sz = 1 + tz / 1600;
        sc.save(); sc.globalAlpha = 0.5 * op * lift; sc.fillStyle = "#140004";
        sc.translate(sh.cx + tx * 0.92, sh.cy + ty * 0.92 + 30 + 60 * lift); sc.rotate(rz * Math.PI / 180); sc.scale(sz * Math.cos(ry * Math.PI / 180), sz * Math.cos(rx * Math.PI / 180));
        sc.beginPath(); sh.poly.forEach((p, i) => i ? sc.lineTo(p[0] - sh.cx, p[1] - sh.cy) : sc.moveTo(p[0] - sh.cx, p[1] - sh.cy)); sc.closePath(); sc.fill(); sc.restore();
      }
      const lit = t > 0 ? 0.35 + 0.6 * Math.abs(Math.sin((rx + ry) * Math.PI / 180)) : 0.0;
      sh.edge.style.opacity = lit.toFixed(3);
    });
    vis(s.wrap, any); vis(s.shc, anyS);
    // crack web: rays run out from the impact, ring segments appear as the front passes them
    const c = s.ctx; c.clearRect(0, 0, 1080, 1920);
    const cg = clamp((lt - T_IMP) / 0.15), front = oExpo(cg) * 1700;
    const webA = cg > 0 ? 1 - clamp((lt - T_FALL) / 0.06) : 0;
    vis(s.cv, webA > 0.01);
    if (webA > 0.01) {
      c.lineCap = "round"; c.lineJoin = "round";
      c.strokeStyle = `rgba(242,237,227,${(0.9 * webA).toFixed(3)})`;
      c.shadowColor = "rgba(20,0,4,.6)"; c.shadowBlur = 4;
      for (let i = 0; i < s.NR; i++) {
        c.lineWidth = 2.2; c.beginPath(); c.moveTo(s.px, s.py);
        for (let j = 0; j < s.rings.length; j++) {
          const p = s.pts[j][i], d = Math.hypot(p[0] - s.px, p[1] - s.py);
          if (d <= front) c.lineTo(p[0], p[1]);
          else { const q = j ? s.pts[j - 1][i] : [s.px, s.py], dq = Math.hypot(q[0] - s.px, q[1] - s.py), u = clamp((front - dq) / Math.max(1, d - dq));
            c.lineTo(lerp(q[0], p[0], u), lerp(q[1], p[1], u)); break; }
        }
        c.stroke();
      }
      c.lineWidth = 1.4;
      for (let j = 0; j < s.rings.length - 1; j++) for (let i = 0; i < s.NR; i++) {
        const a = s.pts[j][i], b = s.pts[j][(i + 1) % s.NR];
        const d = Math.hypot((a[0] + b[0]) / 2 - s.px, (a[1] + b[1]) / 2 - s.py);
        const u = clamp((front - d) / 140);
        if (u <= 0) continue;
        c.globalAlpha = u; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(lerp(a[0], b[0], u), lerp(a[1], b[1], u)); c.stroke();
      }
      c.globalAlpha = 1; c.shadowBlur = 0;
    }
    // impact glint (the one champagne hit)
    const g = clamp((lt - T_IMP + 0.02) / 0.3);
    const ga = g > 0 ? Math.sin(Math.min(1, g * 2.2) * Math.PI * 0.5) * (1 - iCubic(g)) : 0;
    vis(s.glint, ga > 0.01);
    fx(s.glint, ga, 0, `scale(${(0.4 + 0.8 * oExpo(g)).toFixed(3)})`);
    // impact jolt, then the wide shot settles in from a slight push as the shards clear
    const jolt = lt > T_IMP ? Math.exp(-(lt - T_IMP) * 26) * Math.sin((lt - T_IMP) * 70) : 0;
    const settle = 1 - oCubic(clamp((lt - T_FALL) / 0.7));
    L.cam({ s: 1 + 0.05 * settle * (lt > T_FALL ? 1 : 0), x: jolt * 6, y: jolt * 4 });
    // caption
    const ca = Math.min(oExpo(clamp((lt - 0.4) / 0.3)), 1 - k.out(0.18, iCubic));
    vis(s.tag, ca > 0.01);
    fx(s.tag, ca, 0, `translateY(${((1 - ca) * 22).toFixed(1)}px)`);
  },
});
