// Sankey Flow: a glass card where one source splits into ribbon flows that pour into four outcome nodes, one in saffron.
FX.def("pu_sankey", {
  name: "Sankey Flow", cat: "data",
  desc: "A glass data card rises over his legs; from a single '100K views' source, translucent lilac ribbons pour out and split into four outcomes whose nodes fill and counters run, with a light sheen travelling along the flows and the key outcome in saffron.",
  use: "Explaining where something goes: views to follows, budget to categories, traffic to conversions, any 'one becomes many' breakdown.",
  needs: [],
  params: { source: "100K views", outcomes: "Watched 52, Saved 24, Shared 16, Followed 8" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17], ["pv-glass", 0.1, -20], ["pv-whoosh", 0.22, -19], ["pv-pop2", 0.42, -21, 0.3], ["pv-pop3", 0.48, -21, 0.35], ["pv-pop", 0.54, -21, 0.4],
        ["pv-chime", 0.62, -17, 0.45]],
  setup(L) {
    const CW = 860, CH = 452;
    const card = el("div", "abs", L.OV);
    card.style.cssText = `left:90px;top:1106px;width:${CW}px;height:${CH}px;border-radius:32px;background:linear-gradient(180deg, rgba(36,28,76,.66), rgba(16,12,38,.8));border:1px solid var(--hair);backdrop-filter:blur(26px) saturate(1.2);-webkit-backdrop-filter:blur(26px) saturate(1.2);box-shadow:0 30px 80px rgba(8,4,28,.55), 0 8px 24px rgba(8,4,28,.35), inset 0 1px 0 rgba(255,255,255,.09);overflow:hidden;`;
    const head = el("div", "abs", card);
    head.style.cssText = "left:34px;right:34px;top:26px;display:flex;justify-content:space-between;font:500 20px var(--mono);letter-spacing:.2em;color:var(--muted);text-transform:uppercase;white-space:nowrap;";
    head.innerHTML = `<span>Where the views go</span><span style="color:var(--faint)">Last 28 days</span>`;
    const cv = el("canvas", "", card); cv.width = CW; cv.height = CH;
    cv.style.cssText = `left:0;top:0;width:${CW}px;height:${CH}px;`;
    const src = el("div", "abs", card);
    src.style.cssText = "left:24px;width:160px;top:206px;text-align:right;white-space:nowrap;";
    src.innerHTML = `<div class="n" style="font:400 76px/1 var(--serif);color:var(--ivory);letter-spacing:-.02em">100K</div>
      <div style="font:500 20px var(--mono);letter-spacing:.2em;color:var(--muted);margin-top:8px">VIEWS</div>`;
    const OUT = [["Watched", 52, "#F5F1FA"], ["Saved", 24, "#B9A8F2"], ["Shared", 16, "#9C8BE8"], ["Followed", 8, "#FFB547"]];
    const labs = OUT.map(([name, v, c]) => { const d = el("div", "abs", card);
      d.style.cssText = "left:600px;white-space:nowrap;display:flex;align-items:baseline;gap:14px;";
      d.innerHTML = `<span class="v" style="font:400 46px/1 var(--serif);color:${c === "#FFB547" ? c : "var(--ivory)"};min-width:80px;letter-spacing:-.01em">0%</span><span style="font:600 24px var(--sans);color:var(--muted)">${name}</span>`;
      return { d, v: d.querySelector(".v") }; });
    return { card, g: cv.getContext("2d"), src, srcN: src.querySelector(".n"), OUT, labs, CW, CH };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const ea = k.env(0.24, 0.18, oExpo, iCubic), ex = k.out(0.18, iCubic);
    fx(s.card, Math.min(1, ea * 1.3), (1 - ea) * 10, `translateY(${((1 - ea) * 90 + ex * 20).toFixed(1)}px) scale(${(0.96 + 0.04 * ea).toFixed(4)})`);
    const g = s.g, CW = s.CW, CH = s.CH; g.clearRect(0, 0, CW, CH);
    // geometry
    const X0 = 206, X1 = 562, NW = 14, TOP = 100, AV = 316;
    const tot = s.OUT.reduce((a, o) => a + o[1], 0);
    const unit = 2.05;                                    // px per %: ribbons stay slim so the split reads
    const GP = (AV - tot * unit) / (s.OUT.length - 1);
    const srcH = tot * unit, sy0 = TOP + (AV - srcH) / 2;
    // source node grows first
    const sp = oExpo(clamp((lt - 0.08) / 0.22));
    g.fillStyle = "#F5F1FA";
    const sh = srcH * sp;
    g.beginPath(); g.roundRect(X0 - NW, sy0 + (srcH - sh) / 2, NW, sh, 4); g.fill();
    txt(s.srcN, `${Math.round(100 * oCubic(clamp((lt - 0.08) / 0.3)))}K`);
    fx(s.src, clamp((lt - 0.08) / 0.14), 0, `translateX(${((1 - oExpo(clamp((lt - 0.08) / 0.3))) * -20).toFixed(1)}px)`);
    // ribbons
    let sy = sy0, oy = TOP;
    s.OUT.forEach(([name, v, c], i) => {
      const h = v * unit;
      const t0 = 0.2 + i * 0.06, rp = ioCubic(clamp((lt - t0) / 0.34));
      const ya = sy, yb = oy;
      if (rp > 0) {
        g.save();
        g.beginPath(); g.rect(X0, 0, (X1 - X0) * rp + 1, CH); g.clip();
        const mx = (X0 + X1) / 2;
        const path = () => { g.beginPath(); g.moveTo(X0, ya); g.bezierCurveTo(mx, ya, mx, yb, X1, yb); g.lineTo(X1, yb + h);
          g.bezierCurveTo(mx, yb + h, mx, ya + h, X0, ya + h); g.closePath(); };
        const isS = c === "#FFB547";
        const gr = g.createLinearGradient(X0, 0, X1, 0);
        gr.addColorStop(0, "rgba(185,168,242,.34)");
        gr.addColorStop(1, isS ? "rgba(255,181,71,.7)" : (i === 0 ? "rgba(245,241,250,.5)" : "rgba(185,168,242,.5)"));
        path(); g.fillStyle = gr; g.fill();
        // travelling sheen along the flow
        const sx = X0 + ((lt * 520 + i * 90) % 700) - 120;
        const sg = g.createLinearGradient(sx - 90, 0, sx + 90, 0);
        sg.addColorStop(0, "rgba(255,255,255,0)"); sg.addColorStop(.5, `rgba(255,255,255,${0.16 * clamp((lt - t0 - 0.2) / 0.2)})`); sg.addColorStop(1, "rgba(255,255,255,0)");
        path(); g.fillStyle = sg; g.fill();
        // leading edge glow while drawing
        if (rp < 1) { const lx = X0 + (X1 - X0) * rp; const lg = g.createLinearGradient(lx - 40, 0, lx, 0);
          lg.addColorStop(0, "rgba(255,255,255,0)"); lg.addColorStop(1, "rgba(255,255,255,.35)"); path(); g.fillStyle = lg; g.fill(); }
        g.restore();
      }
      // outcome node fills when its ribbon lands
      const np = oExpo(clamp((lt - t0 - 0.26) / 0.2));
      if (np > 0) { g.fillStyle = c; g.beginPath(); g.roundRect(X1, yb + h / 2 - h * np / 2, NW, Math.max(2, h * np), 4); g.fill();
        if (c === "#FFB547") { g.save(); g.shadowColor = "rgba(255,181,71,.7)"; g.shadowBlur = 22; g.fill(); g.restore(); } }
      // label
      const lb = s.labs[i], la = oQuint(clamp((lt - t0 - 0.24) / 0.2));
      lb.d.style.top = (yb + h / 2 - 24).toFixed(1) + "px";
      fx(lb.d, la, (1 - la) * 5, `translateX(${((1 - la) * -16).toFixed(1)}px)`);
      txt(lb.v, `${Math.round(v * oCubic(clamp((lt - t0 - 0.22) / 0.3)))}%`);
      sy += h; oy += h + GP;
    });
  },
});
