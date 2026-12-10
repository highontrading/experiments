// Sunburst: a smoked-glass card over his legs; a three-ring sunburst grows ring by ring from the centre, then one
// wedge (Reading) lifts out in lamp amber while its share counts up beside it.
FX.def("ls_sunburst", {
  name: "Sunburst", cat: "data",
  desc: "A three-ring sunburst chart grows ring by ring from its centre on a smoked-glass card, in parchment, sage and walnut tones, then one wedge lifts out in lamp amber as its share counts up beside it.",
  use: "Show how a whole breaks down into parts and sub-parts (time, budget, audience) and call out the one slice that matters.",
  needs: [],
  params: { title: "An evening, broken down", total: "4h", pick: "Reading", pickVal: 20 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -20, 0], ["pv-tick", 0.1, -22, -0.2], ["pv-tick2", 0.22, -22, 0], ["pv-tick", 0.34, -22, 0.2], ["pv-pop2", 0.56, -17, -0.1], ["pv-whip", 0.97, -21, 0]],
  setup(L) {
    const P = this.params;
    const w = el("div", "abs", L.OV);
    w.style.cssText = "left:96px;top:1110px;width:848px;height:384px;transform-origin:50% 100%;";
    w.innerHTML = `<div class="glass" style="position:absolute;inset:0;border-radius:32px;background:linear-gradient(165deg,rgba(43,34,25,.80),rgba(20,14,10,.78))"></div>
      <canvas class="cv" width="360" height="360" style="left:20px;top:12px"></canvas>
      <div style="position:absolute;left:404px;top:40px;font:500 20px var(--mono);letter-spacing:.2em;text-transform:uppercase;color:var(--muted)">${P.title}</div>
      <div style="position:absolute;left:402px;top:84px;display:flex;align-items:baseline;gap:16px">
        <div class="num" style="font:400 120px/1 var(--serif);color:var(--amber);letter-spacing:-.02em;min-width:150px">0%</div>
        <div class="pk" style="font:italic 400 52px/1 var(--serif);color:var(--ivory)">${P.pick}</div></div>
      <div class="ru" style="position:absolute;left:404px;top:226px;width:400px;height:1px;background:var(--hair);transform-origin:0 50%"></div>
      <div class="lg" style="position:absolute;left:404px;top:250px;width:400px;display:flex;flex-direction:column;gap:12px"></div>`;
    const fam = [["Rest", "#F1E6D2", 46], ["Make", "#B4C29C", 32], ["Social", "#B08A67", 22]];
    const lg = w.querySelector(".lg");
    const rows = fam.map(([n, c, v]) => { const r = el("div", "", lg);
      r.style.cssText = "display:flex;align-items:center;gap:14px;font:600 24px var(--sans);color:var(--ivory)";
      r.innerHTML = `<span style="width:14px;height:14px;border-radius:4px;background:${c}"></span><span>${n}</span>
        <span style="margin-left:auto;font:500 21px var(--mono);letter-spacing:.1em;color:var(--muted)">${v}%</span>`; return r; });
    // rings: [start, size, family, highlight]
    const inner = [[0, .46, 0], [.46, .32, 1], [.78, .22, 2]];
    const mid = [[0, .20, 0, 1], [.20, .14, 0], [.34, .12, 0], [.46, .14, 1], [.60, .10, 1], [.70, .08, 1], [.78, .12, 2], [.90, .10, 2]];
    const outer = []; const r = rng(77);
    mid.forEach(([a, sz, f]) => { const sp = 0.35 + r() * 0.3; outer.push([a, sz * sp, f], [a + sz * sp, sz * (1 - sp), f]); });
    return { w, cv: w.querySelector(".cv"), g: w.querySelector(".cv").getContext("2d"), num: w.querySelector(".num"), pk: w.querySelector(".pk"),
      ru: w.querySelector(".ru"), rows, fam, rings: [[44, 92, inner], [97, 136, mid], [141, 170, outer]], total: P.total, val: P.pickVal };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, g = s.g, C = 180, TAU = Math.PI * 2;
    const pin = spring(lt, 0.72, 15), ex = iCubic(clamp((lt - (d - 0.2)) / 0.2));
    fx(s.w, clamp(lt / 0.08) * (1 - ex), ex * 6, `translateY(${((1 - pin) * 60 + ex * 40).toFixed(1)}px) scale(${(lerp(0.96, 1, clamp(pin)) - ex * 0.04).toFixed(4)})`);
    g.clearRect(0, 0, 360, 360);
    const hl = ioCubic(clamp((lt - 0.56) / 0.22));
    s.rings.forEach(([r0, r1, segs], ri) => {
      const a = oExpo(clamp((lt - 0.05 - ri * 0.12) / 0.42)), rr = oCubic(clamp((lt - 0.05 - ri * 0.12) / 0.3));
      if (a <= 0) return;
      const R0 = lerp(r0 * 0.7, r0, rr), R1 = lerp(r0 * 0.7, r1, rr);
      segs.forEach(([st, sz, f, h]) => {
        const s0 = st * a, s1 = (st + sz) * a;
        const A0 = -Math.PI / 2 + s0 * TAU, A1 = -Math.PI / 2 + s1 * TAU;
        const off = h ? hl * 12 : 0, mid = (A0 + A1) / 2, ox = Math.cos(mid) * off, oy = Math.sin(mid) * off;
        const base = s.fam[f][1];
        g.globalAlpha = (h ? 1 : [1, 0.78, 0.5][ri]) * (h ? 1 : 1 - hl * 0.35);
        g.fillStyle = h ? (hl > 0 ? `rgb(${Math.round(lerp(241, 255, hl))},${Math.round(lerp(230, 154, hl))},${Math.round(lerp(210, 60, hl))})` : base) : base;
        g.beginPath(); g.arc(C + ox, C + oy, R1 + (h ? hl * 4 : 0), A0, A1); g.arc(C + ox, C + oy, R0, A1, A0, true); g.closePath(); g.fill();
        g.globalAlpha = 1; g.strokeStyle = "#1E1611"; g.lineWidth = 2.5; g.stroke();
        if (h && hl > 0) { g.save(); g.shadowColor = "rgba(255,154,60,.55)"; g.shadowBlur = 24 * hl; g.globalAlpha = 0.5 * hl; g.fill(); g.restore(); }
      });
    });
    g.globalAlpha = 1;
    // centre: total time
    const ca = clamp((lt - 0.12) / 0.2);
    g.fillStyle = `rgba(246,238,223,${ca.toFixed(3)})`; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "400 46px Serif"; g.fillText(s.total, C, C - 6);
    g.fillStyle = `rgba(246,238,223,${(ca * 0.55).toFixed(3)})`; g.font = "500 13px Mono"; g.fillText("TONIGHT", C, C + 24);
    // number + legend
    const n = Math.round(s.val * oCubic(clamp((lt - 0.5) / 0.36)));
    txt(s.num, `${n}%`);
    s.num.style.opacity = clamp((lt - 0.12) / 0.2).toFixed(3);
    s.pk.style.opacity = clamp((lt - 0.2) / 0.2).toFixed(3);
    s.pk.style.transform = `translateX(${((1 - oExpo(clamp((lt - 0.2) / 0.35))) * 20).toFixed(1)}px)`;
    s.ru.style.transform = `scaleX(${oExpo(clamp((lt - 0.22) / 0.4)).toFixed(4)})`;
    s.rows.forEach((r, i) => { const a = clamp((lt - 0.3 - i * 0.06) / 0.2);
      fx(r, oCubic(a) * (i === 0 ? 1 : 1 - hl * 0.45), 0, `translateY(${((1 - oCubic(a)) * 12).toFixed(1)}px)`); });
  },
});
