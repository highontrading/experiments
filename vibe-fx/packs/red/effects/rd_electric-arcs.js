// Electric Arcs: fine ivory lightning crawls out of both hands across the crimson wall to the frame edges, lighting the paper as it strikes.
// rng() seeded with small ints gives a tiny first value: warm it up
const rdArcR = (sd) => { const r = rng(sd * 7919 + 104729); r(); r(); r(); return r; };
FX.def("rd_electric-arcs", {
  name: "Electric Arcs", cat: "decor",
  desc: "Hair-fine ivory lightning crawls out of both hands across the crimson wall to the frame edges, flickering and branching, lighting the paper around him, then snaps back into his palms.",
  use: "Power moves, energy and 'charged' openers: when the subject should feel like he is holding the room.",
  needs: ["cut"],
  params: { label: "Discharge|40 000 V" },
  pre: 0.0, post: 0.08,
  sfx: [["glitch", 0.02, -22, 0], ["pv-shimmer", 0.06, -19], ["pv-thump", 0.08, -15], ["pv-tick2", 0.42, -22, -0.5], ["pv-tick2", 0.66, -22, 0.5], ["pv-reverse", 0.98, -21]],
  setup(L) {
    const P = this.params, [a, b] = P.label.split("|");
    const cap = el("div", "abs", L.OV);
    cap.style.cssText = "right:120px;top:400px;text-align:right;font:500 22px/1.7 var(--mono);letter-spacing:.24em;color:var(--ivory);text-transform:uppercase;white-space:nowrap";
    cap.innerHTML = `<div class="rule" style="width:56px;height:1px;background:var(--ember);margin:0 0 18px auto;transform-origin:100% 50%"></div>${a}<br><span style="color:var(--muted)">${b}</span>`;
    return { cap, rule: cap.firstChild };
  },
  // hands (world px) through the first 32 footage frames: left hand hangs free, right hand slides out of the pocket
  hands(ft) {
    const u = clamp(ft / 30);
    return [[lerp(372, 360, u), lerp(1292, 1300, u)], [lerp(700, 732, ioSine(u)), lerp(1128, 1176, ioSine(u))]];
  },
  bolt(r, A, B, rough, depth) {
    // midpoint displacement: returns a polyline
    let pts = [A, B];
    for (let d = 0; d < depth; d++) {
      const out = [pts[0]];
      for (let i = 1; i < pts.length; i++) {
        const p = pts[i - 1], q = pts[i], dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy);
        const off = (r() - 0.5) * len * rough;
        out.push([(p[0] + q[0]) / 2 - dy / len * off, (p[1] + q[1]) / 2 + dx / len * off], q);
      }
      pts = out;
    }
    return pts;
  },
  stroke(g, pts, upto, w, col, blur) {
    const n = Math.max(2, Math.floor(pts.length * upto));
    g.filter = blur ? `blur(${blur}px)` : "none";
    g.strokeStyle = col; g.lineWidth = w; g.lineJoin = "round"; g.lineCap = "round";
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < n; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.stroke();
  },
  frame(k, L, s) {
    L.cut(true);
    const g = L.cb, gf = L.cf;
    const H2 = this.hands(k.ft);
    const grow = oExpo(clamp((k.lt - 0.02) / 0.26));
    const ret = iCubic(clamp((k.lt - (k.d - 0.24)) / 0.22));       // arcs pull back into the palms
    const live = grow * (1 - ret);
    const tick = Math.floor(k.F / 2);                                 // lightning re-strikes every other frame
    let flash = 0;
    if (live > 0.01) {
      // each hand: two arcs to its own edge, endpoints crawling along the edge
      const arcs = [];
      [[0, -1], [1, 1]].forEach(([hi, side]) => {
        const [hx, hy] = H2[hi];
        for (let j = 0; j < 3; j++) {
          const r = rdArcR(tick * 97 + hi * 31 + j * 7 + 11);
          const crawl = Math.sin(k.lt * (2.2 + j) + j * 2 + hi) * 120;
          const ex = side < 0 ? -20 : 1100;
          const ey = hy + [-380, 60, 330][j] + crawl + (r() - 0.5) * 60;
          const reach = j === 2 ? 0.62 : 1;                                // the third arc fades out mid-wall (a feeler)
          const bx = hx + (ex - hx) * reach, by = hy + (ey - hy) * reach;
          arcs.push({ pts: this.bolt(r, [hx + side * 6, hy], [bx, by], 0.46, 6), r, side, j, hx, hy });
        }
      });
      // wall glow around each hand (behind him)
      H2.forEach(([hx, hy], i) => {
        const fl = 0.75 + 0.25 * rdArcR(tick * 13 + i)();
        const gr = g.createRadialGradient(hx, hy, 0, hx, hy, 380);
        gr.addColorStop(0, `rgba(242,226,200,${(0.32 * live * fl).toFixed(3)})`);
        gr.addColorStop(0.4, `rgba(230,207,159,${(0.10 * live * fl).toFixed(3)})`);
        gr.addColorStop(1, "rgba(230,207,159,0)");
        g.fillStyle = gr; g.fillRect(hx - 400, hy - 400, 800, 800);
      });
      g.globalCompositeOperation = "lighter";
      arcs.forEach(a => {
        const upto = live * (a.j === 2 ? 1 : 1);
        const on = rdArcR(tick * 5 + a.j * 3 + (a.side > 0 ? 1 : 0))() > (a.j === 2 ? 0.45 : 0.12); // flicker
        if (!on) return;
        const amp = a.j === 2 ? 0.55 : 1;
        this.stroke(g, a.pts, upto, 16, `rgba(230,207,159,${(0.22 * amp).toFixed(3)})`, 10);
        this.stroke(g, a.pts, upto, 4.5, `rgba(242,237,227,${(0.45 * amp).toFixed(3)})`, 1.5);
        this.stroke(g, a.pts, upto, 1.6, `rgba(255,252,246,${(0.95 * amp).toFixed(3)})`, 0);
        // branches
        const n = Math.floor(a.pts.length * upto);
        for (let b = 0; b < 2; b++) {
          const i0 = Math.floor((0.2 + a.r() * 0.6) * n);
          if (i0 < 2 || i0 >= n) continue;
          const p = a.pts[i0], ang = Math.atan2(a.pts[i0][1] - a.pts[i0 - 2][1], a.pts[i0][0] - a.pts[i0 - 2][0]) + (a.r() - 0.5) * 1.6;
          const len = 60 + a.r() * 140;
          const br = this.bolt(a.r, p, [p[0] + Math.cos(ang) * len, p[1] + Math.sin(ang) * len], 0.6, 4);
          this.stroke(g, br, 1, 6, `rgba(230,207,159,${(0.16 * amp).toFixed(3)})`, 5);
          this.stroke(g, br, 1, 1.1, `rgba(255,250,240,${(0.7 * amp).toFixed(3)})`, 0);
        }
        flash += 0.5;
      });
      g.globalCompositeOperation = "source-over"; g.filter = "none";
      // in front: tiny crackle at the fingertips, so the arcs read as coming FROM the hands
      gf.globalCompositeOperation = "lighter";
      H2.forEach(([hx, hy], i) => {
        const r = rdArcR(tick * 41 + i * 9 + 3);
        const gr = gf.createRadialGradient(hx, hy, 0, hx, hy, 70);
        gr.addColorStop(0, `rgba(255,246,230,${(0.55 * live).toFixed(3)})`); gr.addColorStop(1, "rgba(230,207,159,0)");
        gf.fillStyle = gr; gf.fillRect(hx - 80, hy - 80, 160, 160);
        for (let c = 0; c < 3; c++) {
          const ang = r() * Math.PI * 2, len = 22 + r() * 34;
          const pts = this.bolt(r, [hx, hy], [hx + Math.cos(ang) * len, hy + Math.sin(ang) * len], 0.7, 3);
          this.stroke(gf, pts, live, 3.5, "rgba(230,207,159,.35)", 2);
          this.stroke(gf, pts, live, 1.1, "rgba(255,251,244,.95)", 0);
        }
      });
      gf.globalCompositeOperation = "source-over"; gf.filter = "none";
    }
    // the strikes light the whole set a touch (warm, never white-out)
    const fl = live * (0.03 + 0.05 * rdArcR(tick * 3 + 1)());
    L.video({ filter: `brightness(${(1 + fl).toFixed(3)})` });
    const ca = k.env(0.3, 0.2, oExpo);
    fx(s.cap, ca, 0, `translateY(${((1 - ca) * 24).toFixed(1)}px)`);
    s.rule.style.transform = `scaleX(${oExpo(clamp((k.lt - 0.1) / 0.4)).toFixed(3)})`;
  },
});
