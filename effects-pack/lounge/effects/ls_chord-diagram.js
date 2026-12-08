// Chord Diagram: six nodes ring a circle on a smoked-glass card; flowing ribbon chords sweep in around the circle, then
// one amber ribbon (Story <-> Craft) swells and dominates while the rest settle back.
FX.def("ls_chord-diagram", {
  name: "Chord Diagram", cat: "data",
  desc: "Six labelled nodes ring a circle and flowing ribbon chords sweep in between them, then one lamp-amber ribbon swells and dominates while the others settle back, its share called out beside it.",
  use: "Show relationships and flows between a handful of things (topics, teams, habits, ingredients) and the one connection that matters most.",
  needs: [],
  params: { a: "Story", b: "Craft", share: 42 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -20, 0], ["pv-shimmer", 0.18, -23, -0.2], ["pv-tick", 0.3, -24, 0], ["pv-tick2", 0.42, -24, 0.1], ["pv-glow", 0.62, -17, -0.1], ["pv-whip", 0.98, -21, 0]],
  setup(L) {
    const P = this.params;
    const w = el("div", "abs", L.OV);
    w.style.cssText = "left:96px;top:1100px;width:848px;height:400px;transform-origin:50% 100%;";
    w.innerHTML = `<div class="glass" style="position:absolute;inset:0;border-radius:32px;background:linear-gradient(165deg,rgba(43,34,25,.82),rgba(20,14,10,.8))"></div>
      <canvas class="cv" width="400" height="400" style="left:6px;top:0"></canvas>
      <div style="position:absolute;left:436px;top:44px;font:500 20px var(--mono);letter-spacing:.22em;color:var(--muted)">WHAT FEEDS WHAT</div>
      <div class="tt" style="position:absolute;left:434px;top:84px;font:400 66px/1 var(--serif);color:var(--ivory);white-space:nowrap">${P.a} <i style="color:var(--bone)">&amp;</i> ${P.b}</div>
      <div style="position:absolute;left:436px;top:178px;display:flex;align-items:baseline;gap:14px">
        <div class="num" style="font:400 104px/1 var(--serif);color:var(--amber);letter-spacing:-.02em">0%</div>
        <div style="font:600 22px/1.3 var(--sans);color:var(--muted)">of every link<br>runs between them</div></div>
      <div class="ru" style="position:absolute;left:436px;top:318px;width:370px;height:1px;background:var(--hair);transform-origin:0 50%"></div>
      <div class="ft" style="position:absolute;left:436px;top:336px;font:500 17px var(--mono);letter-spacing:.18em;color:var(--faint)">6 NODES · 11 LINKS</div>`;
    const N = [["Story", .2], ["Light", .14], ["Sound", .13], ["Craft", .19], ["Pace", .16], ["Mood", .18]];
    const gap = 0.035, tot = N.reduce((a, n) => a + n[1], 0), free = Math.PI * 2 - gap * N.length;
    let a = -Math.PI / 2 - 0.5; const nodes = N.map(([n, v], i) => { const s0 = a, s1 = a + free * v / tot; a = s1 + gap; return { n, s0, s1, used: 0 }; });
    // links [from, to, weight]; the first is the hero
    const LK = [[0, 3, 0.42], [0, 4, 0.12], [0, 5, 0.14], [3, 1, 0.14], [3, 2, 0.1], [1, 5, 0.12], [2, 4, 0.12], [4, 5, 0.1], [1, 2, 0.08], [3, 5, 0.1], [0, 1, 0.1]];
    const sum = nodes.map((_, i) => LK.reduce((a, [f, t, wg]) => a + (f === i || t === i ? wg : 0), 0));
    const span = (i, wgt) => { const nd = nodes[i], len = (nd.s1 - nd.s0) * wgt / sum[i]; const s0 = nd.s0 + nd.used; nd.used += len; return [s0, Math.min(nd.s1, s0 + len)]; };
    const links = LK.map(([f, t, wg]) => ({ f, t, wg, A: span(f, wg), B: span(t, wg) }));
    return { w, g: w.querySelector(".cv").getContext("2d"), nodes, links, num: w.querySelector(".num"), tt: w.querySelector(".tt"), ru: w.querySelector(".ru"), ft: w.querySelector(".ft"), share: P.share };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, g = s.g, C = 200, R = 140;
    const pin = spring(lt, 0.72, 15), ex = iCubic(clamp((lt - (d - 0.2)) / 0.2));
    fx(s.w, clamp(lt / 0.08) * (1 - ex), ex * 6, `translateY(${((1 - pin) * 60 + ex * 40).toFixed(1)}px) scale(${(lerp(0.96, 1, clamp(pin)) - ex * 0.04).toFixed(4)})`);
    g.clearRect(0, 0, 400, 400);
    // a radial sweep reveals the ring and the ribbons
    const sw = oCubic(clamp((lt - 0.04) / 0.5)), SA = -Math.PI / 2 - 0.5, SE = SA + sw * Math.PI * 2;
    const hero = ioCubic(clamp((lt - 0.58) / 0.24));
    g.save(); g.beginPath(); g.moveTo(C, C); g.arc(C, C, 200, SA, SE); g.closePath(); g.clip();
    const pt = (a, r = R - 8) => [C + Math.cos(a) * r, C + Math.sin(a) * r];
    s.links.forEach((l, i) => {
      const isHero = i === 0;
      const la = clamp((lt - 0.18 - i * 0.025) / 0.25);
      if (la <= 0) return;
      const [a0, a1] = l.A, [b0, b1] = l.B;
      g.beginPath();
      g.moveTo(...pt(a0)); g.arc(C, C, R - 8, a0, a1);
      g.quadraticCurveTo(C, C, ...pt(b0)); g.arc(C, C, R - 8, b0, b1);
      g.quadraticCurveTo(C, C, ...pt(a0)); g.closePath();
      if (isHero) {
        const col = hero > 0 ? `rgba(255,154,60,${lerp(0.55, 0.92, hero).toFixed(3)})` : "rgba(246,238,223,.5)";
        g.fillStyle = col; g.save(); if (hero > 0) { g.shadowColor = "rgba(255,154,60,.6)"; g.shadowBlur = 22 * hero; } g.globalAlpha = la; g.fill(); g.restore();
      } else {
        const base = l.f % 2 ? "180,194,156" : "228,213,188";
        g.fillStyle = `rgba(${base},${(0.42 * la * (1 - hero * 0.55)).toFixed(3)})`; g.fill();
      }
      g.strokeStyle = "rgba(18,13,9,.35)"; g.lineWidth = 1; g.stroke();
    });
    // node arcs + labels
    s.nodes.forEach((n, i) => {
      const on = i === 0 || i === 3;
      g.beginPath(); g.arc(C, C, R + 6, n.s0, n.s1); g.arc(C, C, R - 4, n.s1, n.s0, true); g.closePath();
      g.fillStyle = on && hero > 0 ? `rgb(${Math.round(lerp(246, 255, hero))},${Math.round(lerp(238, 154, hero))},${Math.round(lerp(223, 60, hero))})` : (i % 2 ? "#B4C29C" : "#E4D5BC");
      g.globalAlpha = on ? 1 : 1 - hero * 0.4; g.fill(); g.globalAlpha = 1;
      const m = (n.s0 + n.s1) / 2, [lx, ly] = [C + Math.cos(m) * (R + 30), C + Math.sin(m) * (R + 30)];
      g.font = "500 14px Mono"; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillStyle = `rgba(246,238,223,${(on ? 0.95 : 0.6 * (1 - hero * 0.3)).toFixed(3)})`;
      g.fillText(n.n.toUpperCase(), lx, ly);
    });
    g.restore();
    txt(s.num, `${Math.round(s.share * oCubic(clamp((lt - 0.56) / 0.34)))}%`);
    const ta = clamp((lt - 0.12) / 0.22);
    fx(s.tt, oCubic(ta), 0, `translateY(${((1 - oExpo(ta)) * 16).toFixed(1)}px)`);
    s.num.style.opacity = clamp((lt - 0.2) / 0.2).toFixed(3);
    s.ru.style.transform = `scaleX(${oExpo(clamp((lt - 0.3) / 0.4)).toFixed(4)})`;
    s.ft.style.opacity = clamp((lt - 0.4) / 0.2).toFixed(3);
  },
});
