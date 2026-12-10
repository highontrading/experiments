// Rug Bloom: the camera dips toward the floor and the Persian rug's medallion grows out of its centre as a line-drawn
// arabesque (rosette, scrolling vines with leaves, lobed medallion and pendants), laid flat in the rug's perspective
// and passing under his legs, then it sinks back into the weave.
FX.def("cs_rug-bloom", {
  name: "Rug Bloom", cat: "decor",
  desc: "The camera dips toward the floor and the Persian rug's medallion blooms out of its centre as a cream and brass line-drawn arabesque, rosette, scrolling vines, leaves, a lobed medallion and pendants, lying flat in the rug's perspective and passing under his legs before it sinks back into the weave.",
  use: "Growth, 'it all unfolds', craft and heritage stories, or simply an elegant decorative beat in a calm moment.",
  needs: ["cut"],
  pre: 0.0, post: 0.1,
  sfx: [["pv-pad", 0.0, -22], ["pv-shimmer", 0.12, -20, 0.3], ["pv-glow", 0.3, -21, 0.3], ["pv-chime", 0.56, -21, 0.3], ["pv-reverse", 0.92, -22, 0.3]],
  setup(L) {
    const cv = el("canvas", "", L.IB); cv.width = 1080; cv.height = 1920;
    // build the arabesque as Path2D pieces in rug-local units (radius ~ 300), each with a start time and length
    const P = [];
    const add = (d, t0, len, w, col) => P.push({ p: new Path2D(d), t0, len, w, col });
    const pol = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
    const f = (n) => n.toFixed(1);
    // centre rosette (8 petals)
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2, [x1, y1] = pol(46, a - 0.3), [x2, y2] = pol(46, a + 0.3), [xt, yt] = pol(70, a);
      add(`M0 0 Q${f(x1)} ${f(y1)} ${f(xt)} ${f(yt)} Q${f(x2)} ${f(y2)} 0 0`, 0.0 + i * 0.01, 160, 2.2, 0);
    }
    add(`M 34 0 A 34 34 0 1 1 -34 0 A 34 34 0 1 1 34 0`, 0.02, 220, 1.6, 1);
    // scrolling vines (8): S-curves spiralling outward with a curl and two leaves
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2 + Math.PI / 8;
      const p0 = pol(80, a), c1 = pol(150, a - 0.5), c2 = pol(170, a + 0.4), p1 = pol(215, a + 0.1);
      const c3 = pol(250, a - 0.25), p2 = pol(236, a - 0.32), cr = pol(212, a - 0.36);
      add(`M${f(p0[0])} ${f(p0[1])} C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p1[0])} ${f(p1[1])} Q${f(c3[0])} ${f(c3[1])} ${f(p2[0])} ${f(p2[1])} Q${f(cr[0])} ${f(cr[1])} ${f(pol(224, a - 0.2)[0])} ${f(pol(224, a - 0.2)[1])}`, 0.2 + i * 0.012, 260, 2, 0);
      [[140, a - 0.18, 1], [182, a + 0.18, -1]].forEach(([r, b, sgn]) => {
        const q = pol(r, b), tip = pol(r + 34, b + 0.22 * sgn), s1 = pol(r + 20, b + 0.02 * sgn), s2 = pol(r + 12, b + 0.3 * sgn);
        add(`M${f(q[0])} ${f(q[1])} Q${f(s1[0])} ${f(s1[1])} ${f(tip[0])} ${f(tip[1])} Q${f(s2[0])} ${f(s2[1])} ${f(q[0])} ${f(q[1])}`, 0.3 + i * 0.012, 100, 1.6, 1);
      });
    }
    // lobed medallion outline (16 lobes)
    let d = "";
    for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI * 2, [x, y] = pol(272, a), [cx, cy] = pol(318, a - Math.PI / 16);
      d += i ? ` Q${f(cx)} ${f(cy)} ${f(x)} ${f(y)}` : `M${f(x)} ${f(y)}`; }
    add(d, 0.08, 1900, 2.4, 0);
    d = ""; for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI * 2, [x, y] = pol(258, a), [cx, cy] = pol(298, a - Math.PI / 16);
      d += i ? ` Q${f(cx)} ${f(cy)} ${f(x)} ${f(y)}` : `M${f(x)} ${f(y)}`; }
    add(d, 0.13, 1800, 1.2, 1);
    // pendants on the long axis (x)
    [1, -1].forEach(sg => {
      add(`M${f(sg * 300)} -40 Q${f(sg * 380)} -46 ${f(sg * 430)} 0 Q${f(sg * 380)} 46 ${f(sg * 300)} 40`, 0.36, 300, 2.2, 0);
      add(`M${f(sg * 430)} 0 L${f(sg * 480)} 0 M${f(sg * 470)} -12 L${f(sg * 494)} 0 L${f(sg * 470)} 12`, 0.44, 120, 1.8, 1);
      add(`M${f(sg * 360)} 0 m-12 0 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0`, 0.42, 80, 1.6, 2);
    });
    return { cv, ctx: cv.getContext("2d"), P };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const live = lt < d + 0.1;
    vis(s.cv, live); if (!live) return;
    L.cut(true);
    // the camera tilts down onto the rug (a 2x push anchored low and right keeps the frame covered)
    const z = ioCubic(clamp(lt / 0.3)) * (1 - ioCubic(clamp((lt - (d - 0.26)) / 0.26)));
    L.cam({ s: 1 + 1.0 * z, ox: 950, oy: 1920 });
    const c = s.ctx; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 1080, 1920);
    // rug plane (world coords): rotate into the rug's long axis, then squash for the camera's look-down angle
    const th = -63 * Math.PI / 180, sq = 0.45, SC = 0.5;
    const CX = 800, CY = 1694;
    const grow = (t0) => clamp((lt - 0.06 - t0) / 0.36);
    const fade = 1 - oCubic(clamp((lt - (d - 0.22)) / 0.22));
    const sink = ioCubic(clamp((lt - (d - 0.22)) / 0.22));
    c.setTransform(Math.cos(th) * SC, Math.sin(th) * sq * SC, -Math.sin(th) * SC, Math.cos(th) * sq * SC, CX, CY);
    c.lineCap = "round"; c.lineJoin = "round";
    const COL = ["rgba(246,236,218,", "rgba(227,192,138,", "rgba(227,192,138,"];
    // pass 0: dark under-stroke so the lines read on the busy rug; 1: the line; 2: the hot growth front
    [0, 1, 2].forEach(pass => {
      s.P.forEach(it => {
        const g = oCubic(grow(it.t0)); if (g <= 0) return;
        const w = it.w * 2.1 * (1 + 0.5 * sink);
        if (pass === 2) {
          if (g >= 1) return;
          const head = it.len * g, seg = Math.min(head, 60);
          c.setLineDash([0, head - seg, seg, it.len * 3]); c.lineDashOffset = 0;
          c.save(); c.filter = "blur(2px)"; c.strokeStyle = `rgba(255,206,140,${(0.95 * fade).toFixed(3)})`; c.lineWidth = w + 3; c.stroke(it.p); c.restore();
          return;
        }
        c.setLineDash([it.len * g, it.len * 3]); c.lineDashOffset = 0;
        if (pass === 0) { c.strokeStyle = `rgba(30,16,6,${(0.55 * fade).toFixed(3)})`; c.lineWidth = w + 6; c.save(); c.translate(-4, 7); c.stroke(it.p); c.restore(); }
        else { c.strokeStyle = COL[it.col] + (0.95 * fade).toFixed(3) + ")"; c.lineWidth = w + (it.col === 0 ? 1 : 0); c.stroke(it.p); }
      });
    });
    c.setLineDash([]);
    // centre jewel (the one vermilion hit)
    const j = spring(lt - 0.08, 0.5, 18) * fade;
    if (j > 0.01) { c.fillStyle = `rgba(228,87,46,${clamp(j).toFixed(3)})`; c.beginPath(); c.arc(0, 0, 16 * j, 0, 7); c.fill();
      c.strokeStyle = `rgba(246,236,218,${clamp(j).toFixed(3)})`; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 26 * j, 0, 7); c.stroke(); }
    // window sheen across the pile: a soft warm band that drifts over the medallion
    c.globalCompositeOperation = "soft-light";
    const sx = lerp(-420, 420, ioSine(clamp(lt / d)));
    const rg = c.createRadialGradient(sx, 0, 0, sx, 0, 280);
    rg.addColorStop(0, `rgba(255,226,180,${(0.5 * fade * clamp(lt / 0.3)).toFixed(3)})`); rg.addColorStop(1, "rgba(255,226,180,0)");
    c.fillStyle = rg; c.fillRect(sx - 290, -290, 580, 580);
    c.globalCompositeOperation = "source-over";
    c.setTransform(1, 0, 0, 1, 0, 0);
  },

});
