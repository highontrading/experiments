// Icing Script: a piping bag writes "love" across the frame in glossy buttercream, bead by bead, then drops an ember sugar pearl.
FX.def("pk_icing-script", {
  name: "Icing Script", cat: "text",
  desc: "A piping bag with a champagne nozzle sweeps in and pipes the word 'love' in thick glossy buttercream, the bead texture rippling along the stroke with soft claret shadows, finished with a single ember sugar pearl.",
  use: "Sweet, celebratory or handmade moments: birthdays, launches, 'made with love' and anything that should feel crafted.",
  needs: [],
  params: { word: "love" },
  pre: 0.04, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -19, 0.4], ["pv-typing", 0.12, -24], ["pv-pad", 0.14, -24], ["pv-pop", 0.84, -16, 0.3], ["pv-shimmer", 0.88, -22], ["pv-reverse", 1.0, -22]],
  setup(L) {
    // single-stroke cursive "love", in a 0..720 x 0..320 box (baseline y = 300)
    const P = [[0, 300], [42, 292], [92, 250], [138, 172], [166, 92], [172, 42], [156, 16], [133, 30], [122, 96], [126, 190], [140, 262], [166, 300], [202, 306], [238, 286],
      [268, 238], [300, 208], [334, 210], [350, 246], [338, 288], [304, 306], [276, 290], [270, 250], [292, 216], [330, 206], [368, 214], [400, 208],
      [416, 226], [430, 268], [446, 304], [466, 272], [488, 226], [500, 198], [492, 186], [484, 202], [506, 216], [538, 214],
      [574, 248], [618, 234], [632, 204], [612, 186], [580, 196], [562, 240], [574, 286], [610, 306], [660, 298], [712, 262]];
    // Catmull-Rom -> dense -> resample at fixed arc length
    const dense = [];
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
      for (let j = 0; j < 24; j++) { const t = j / 24, t2 = t * t, t3 = t2 * t;
        dense.push([0, 1].map(c => 0.5 * ((2 * p1[c]) + (-p0[c] + p2[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * t3))); }
    }
    dense.push(P[P.length - 1]);
    const SC = 1.06, OX = 142, OY = 1190;
    const pts = []; let acc = 0, last = null;
    dense.forEach(q => { const x = OX + q[0] * SC, y = OY + (q[1] - 18) * SC;
      if (!last) { pts.push([x, y, 0]); last = [x, y]; return; }
      const d = Math.hypot(x - last[0], y - last[1]); acc += d;
      if (acc >= 3) { pts.push([x, y, 0]); acc = 0; } last = [x, y]; });
    let s = 0; for (let i = 1; i < pts.length; i++) { s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); pts[i][2] = s; }
    // sprites: one glossy buttercream bead, one soft claret shadow
    const mk = (n, f) => { const c = document.createElement("canvas"); c.width = c.height = n; f(c.getContext("2d"), n); return c; };
    const bead = mk(96, (g, n) => {
      const r = n / 2 - 2;
      let gr = g.createRadialGradient(n * .4, n * .36, 2, n / 2, n / 2, r);
      gr.addColorStop(0, "#FFFFFF"); gr.addColorStop(.18, "#FFF9F3"); gr.addColorStop(.62, "#F8E8DF"); gr.addColorStop(.88, "#E9C7C0"); gr.addColorStop(1, "#D9A7A6");
      g.fillStyle = gr; g.beginPath(); g.arc(n / 2, n / 2, r, 0, Math.PI * 2); g.fill();
      gr = g.createRadialGradient(n * .36, n * .3, 0, n * .36, n * .3, r * .42);
      gr.addColorStop(0, "rgba(255,255,255,.95)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.beginPath(); g.arc(n * .36, n * .3, r * .42, 0, Math.PI * 2); g.fill();
    });
    const shad = mk(96, (g, n) => { const gr = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
      gr.addColorStop(0, "rgba(110,26,49,.34)"); gr.addColorStop(.55, "rgba(110,26,49,.16)"); gr.addColorStop(1, "rgba(110,26,49,0)");
      g.fillStyle = gr; g.fillRect(0, 0, n, n); });
    const pearl = mk(96, (g, n) => { const r = n / 2 - 2;
      let gr = g.createRadialGradient(n * .38, n * .34, 1, n / 2, n / 2, r);
      gr.addColorStop(0, "#FFD9C4"); gr.addColorStop(.25, "#FF7A42"); gr.addColorStop(.75, "#FF5A1F"); gr.addColorStop(1, "#C93A0C");
      g.fillStyle = gr; g.beginPath(); g.arc(n / 2, n / 2, r, 0, Math.PI * 2); g.fill();
      g.fillStyle = "rgba(255,255,255,.85)"; g.beginPath(); g.ellipse(n * .36, n * .3, r * .22, r * .14, -.6, 0, Math.PI * 2); g.fill(); });
    // label
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:66px;top:1050px;font:500 20px/1.6 var(--mono);letter-spacing:.16em;color:var(--wine);white-space:nowrap;";
    lab.innerHTML = `PIPED BY HAND<br><span style="color:var(--muted)">BUTTERCREAM Nº 07</span>`;
    const rule = el("div", "abs", L.OV);
    rule.style.cssText = "left:66px;top:1034px;width:110px;height:1px;background:var(--gold);transform-origin:0 50%;";
    return { SC, OX, OY, pts, len: s, bead, shad, pearl, lab, rule };
  },
  frame(k, L, s) {
    const g = L.cf, lt = k.lt;
    const ex = k.out(0.2, iCubic);
    const wp = clamp((lt - 0.12) / 0.66);
    const prog = (0.12 * ioSine(clamp(wp / 0.12)) * (wp < 0.12 ? 1 : 0)) + (wp >= 0.12 ? 0.12 + 0.88 * oQuad(clamp((wp - 0.12) / 0.88)) : 0);
    const head = prog * s.len;
    const pts = s.pts;
    let n = 0; while (n < pts.length && pts[n][2] <= head) n++;
    const R = 23;
    g.save();
    g.globalAlpha = 1 - clamp(ex * 1.3);
    if (ex > 0) { g.translate(540, 1330); g.scale(1 - 0.06 * ex, 1 - 0.06 * ex); g.translate(-540, -1330 + ex * 60); }
    if (n > 1 && prog > 0) {
      const path = () => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < n; i++) g.lineTo(pts[i][0], pts[i][1]);
        g.lineTo(pts[n - 1][0] + 0.01, pts[n - 1][1]); };
      g.lineCap = "round"; g.lineJoin = "round";
      const st = (w, c, dx = 0, dy = 0, blur = 0, dash = null) => { g.save(); g.translate(dx, dy); if (blur) g.filter = `blur(${blur}px)`;
        if (dash) { g.setLineDash(dash); g.lineDashOffset = 0; g.lineCap = "butt"; } path(); g.lineWidth = w; g.strokeStyle = c; g.stroke(); g.restore(); };
      st(R * 2.1, "rgba(110,26,49,.30)", 7, 13, 9);           // soft claret contact shadow
      st(R * 2, "#D9ABA8");                                     // icing body, shaded rim
      st(R * 1.72, "#EFD0C9", -1, -2);
      st(R * 1.3, "#FBEAE2", -3, -5, 1.5);
      st(R * 1.9, "rgba(150,62,78,.16)", 0, 0, 2.2, [3, 7]); // piped ridges across the tube
      st(R * 0.62, "#FFF9F4", -6, -8, 2.5);                   // satin top
      st(R * 0.2, "rgba(255,255,255,.95)", -8, -10, 1.2);       // gloss line
    }
    // ember sugar pearl after the word
    const pl = spring(lt - 0.84, 0.45, 20);
    if (lt > 0.84) { const px = s.OX + 744 * s.SC, py = s.OY + (300 - 18) * s.SC - 8, r = 23 * pl;
      g.drawImage(s.shad, px - r * 2 + 6, py - r * 2 + 10, r * 4, r * 4);
      g.drawImage(s.pearl, px - r, py - r - (1 - pl) * 70, r * 2, r * 2); }
    g.restore();
    // the piping bag rides the head of the stroke
    const bin = k.inn(0.16, oCubic), bout = iCubic(clamp((lt - 0.8) / 0.22));
    if (bin > 0 && bout < 1) {
      const i = Math.max(0, Math.min(pts.length - 1, n - 1)), p = pts[i];
      const hx = p[0] + (1 - bin) * 240 + bout * 320, hy = p[1] - (1 - bin) * 300 - bout * 380;
      g.save(); g.translate(hx, hy - 6); g.rotate(0.62 + Math.sin(lt * 9) * 0.03);
      g.globalAlpha = Math.min(bin, 1 - bout);
      // nozzle (champagne star tip)
      const ng = g.createLinearGradient(-16, 0, 16, 0);
      ng.addColorStop(0, "#9C6F35"); ng.addColorStop(.35, "#F1D9A6"); ng.addColorStop(.6, "#C99B5B"); ng.addColorStop(1, "#8A5E2A");
      g.fillStyle = ng; g.beginPath(); g.moveTo(-9, -8); g.lineTo(9, -8); g.lineTo(20, -62); g.lineTo(-20, -62); g.closePath(); g.fill();
      g.strokeStyle = "rgba(90,50,20,.35)"; g.lineWidth = 1.2;
      for (let j = -2; j <= 2; j++) { g.beginPath(); g.moveTo(j * 3.6, -8); g.lineTo(j * 7.5, -62); g.stroke(); }
      // bag: frosted cream cone with fabric folds
      const bg = g.createLinearGradient(-90, 0, 90, 0);
      bg.addColorStop(0, "rgba(232,205,196,.96)"); bg.addColorStop(.4, "rgba(255,250,246,.97)"); bg.addColorStop(1, "rgba(222,190,182,.96)");
      g.fillStyle = bg; g.beginPath(); g.moveTo(-22, -58); g.lineTo(22, -58); g.quadraticCurveTo(70, -170, 96, -330); g.lineTo(-96, -330); g.quadraticCurveTo(-70, -170, -22, -58); g.closePath(); g.fill();
      g.strokeStyle = "rgba(110,26,49,.28)"; g.lineWidth = 2; g.stroke();
      g.strokeStyle = "rgba(110,26,49,.14)"; g.lineWidth = 2;
      [[-8, -40], [10, 30], [2, -10]].forEach(([a, b]) => { g.beginPath(); g.moveTo(a, -70); g.quadraticCurveTo(a + b * .3, -200, b, -320); g.stroke(); });
      g.fillStyle = "rgba(255,255,255,.5)"; g.beginPath(); g.moveTo(-40, -120); g.quadraticCurveTo(-52, -220, -62, -320); g.lineTo(-48, -320); g.quadraticCurveTo(-38, -220, -30, -120); g.closePath(); g.fill();
      g.restore();
    }
    g.globalAlpha = 1;
    // label + rule
    const la = clamp((lt - 0.06) / 0.22);
    fx(s.lab, oCubic(la) * (1 - ex), 0, `translateY(${((1 - oCubic(la)) * 16 + ex * 30).toFixed(1)}px)`);
    s.rule.style.transform = `scaleX(${(oCubic(clamp((lt - 0.12) / 0.4)) * (1 - ex)).toFixed(3)})`;
  },
});
