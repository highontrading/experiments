// Radar Chart: he glides aside over the clean plate while a glass panel draws a six-axis style radar, vertices springing out, and a score counts up.
FX.def("pu_radar-chart", {
  name: "Radar Chart", cat: "data",
  desc: "He glides aside across the backdrop to make room for a glass panel where a six-axis spider chart of style stats draws itself: rings, spokes, then a lilac shape whose vertices spring out to their values while the overall score counts up.",
  use: "Ratings, breakdowns, comparisons or 'scoring' an outfit, product or person across several traits.",
  needs: ["cut", "plate"],
  params: { title: "Style index", axes: ["FIT", "TONE", "CUT", "FABRIC", "EDGE", "AURA"], values: [0.9, 0.76, 0.84, 0.68, 0.97, 0.86], score: 9.2 },
  pre: 0.0, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -18, 0.3], ["pv-glass", 0.1, -20, -0.5], ["pv-pop", 0.3, -22, -0.5], ["pv-pop2", 0.36, -22, -0.5], ["pv-pop3", 0.42, -22, -0.5], ["pv-chime", 0.66, -18, -0.5], ["pv-reverse", 0.92, -20]],
  setup(L) {
    const P = this.params;
    const card = el("div", "abs glass", L.OV);
    card.style.cssText += ";left:48px;top:560px;width:392px;height:760px;border-radius:32px;background:linear-gradient(180deg,rgba(34,27,69,.62),rgba(22,16,52,.55));";
    card.innerHTML = `
      <div style="position:absolute;left:34px;top:34px;font:500 21px var(--mono);letter-spacing:.22em;text-transform:uppercase;color:rgba(245,241,250,.72)">${P.title}</div>
      <div style="position:absolute;right:34px;top:34px;font:500 21px var(--mono);letter-spacing:.16em;color:var(--lilac)">06 AX</div>
      <div style="position:absolute;left:34px;right:34px;top:76px;height:1px;background:var(--hair)"></div>
      <canvas class="cv" width="784" height="840" style="position:absolute;left:0;top:90px;width:392px;height:420px"></canvas>
      <div style="position:absolute;left:34px;right:34px;top:540px;height:1px;background:var(--hair)"></div>
      <div style="position:absolute;left:34px;top:566px;font:500 20px var(--mono);letter-spacing:.2em;color:rgba(245,241,250,.6)">OVERALL</div>
      <div style="position:absolute;left:30px;top:596px;display:flex;align-items:baseline;gap:12px">
        <span class="sc" style="font:400 128px/1 var(--serif);letter-spacing:-.03em;color:var(--ivory);font-variant-numeric:tabular-nums"></span>
        <span style="font:italic 400 44px var(--serif);color:var(--lilac)">/10</span></div>
      <div style="position:absolute;right:34px;top:566px;text-align:right;font:500 20px var(--mono);letter-spacing:.16em;line-height:1.55;color:rgba(245,241,250,.6)">TOP 3%<br>SS · 26</div>`;
    const cv = card.querySelector(".cv");
    return { card, ctx: cv.getContext("2d"), sc: card.querySelector(".sc") };
  },
  frame(k, L, s) {
    const P = this.params, lt = k.lt;
    const ex = k.out(0.22, iCubic);
    // camera makes room on the left
    const camIn = ioCubic(clamp(lt / 0.34)), camOut = ioCubic(clamp((lt - (k.d - 0.3)) / 0.3));
    const shift = 150 * camIn * (1 - camOut);
    if (lt < k.d && shift > 0.05) {
      L.video({ hide: true }); L.plate(true);
      L.cut(true, { transform: `translateX(${shift.toFixed(2)}px)` });
      const fxp = k.head[0] + shift, g = L.cb.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, "rgba(8,4,28,.42)"); g.addColorStop(1, "rgba(8,4,28,0)");
      L.cb.save(); L.cb.translate(fxp, 1846); L.cb.scale(230, 34); L.cb.fillStyle = g; L.cb.beginPath(); L.cb.arc(0, 0, 1, 0, 7); L.cb.fill(); L.cb.restore();
    }
    const cp = spring(lt - 0.04, 0.74, 13);
    fx(s.card, clamp(cp * 1.8) * (1 - ex), ex * 8, `translateX(${(shift - 150 - ex * 40).toFixed(1)}px) scale(${(0.97 + 0.03 * cp).toFixed(4)})`);
    // radar
    const c = s.ctx; c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, 392, 420);
    const cx = 196, cy = 214, R = 128, n = P.axes.length;
    const ang = (i) => -Math.PI / 2 + i * Math.PI * 2 / n;
    const rp = oCubic(clamp((lt - 0.1) / 0.3));
    c.lineWidth = 1;
    for (let ring = 1; ring <= 4; ring++) {
      const rr = R * ring / 4 * rp;
      c.beginPath(); for (let i = 0; i <= n; i++) { const a = ang(i); c.lineTo(cx + rr * Math.cos(a), cy + rr * Math.sin(a)); }
      c.strokeStyle = `rgba(245,241,250,${ring === 4 ? 0.34 : 0.13})`; c.stroke();
    }
    for (let i = 0; i < n; i++) { const a = ang(i), sp = oCubic(clamp((lt - 0.14 - i * 0.02) / 0.25));
      c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + R * sp * Math.cos(a), cy + R * sp * Math.sin(a)); c.strokeStyle = "rgba(245,241,250,.16)"; c.stroke(); }
    // labels
    c.font = "500 20px Mono"; c.textAlign = "center"; c.textBaseline = "middle"; c.letterSpacing = "2px";
    P.axes.forEach((t, i) => { const a = ang(i), la = oCubic(clamp((lt - 0.2 - i * 0.03) / 0.2));
      const ca = Math.cos(a), side = Math.abs(ca) > 0.3;
      c.textAlign = side ? (ca > 0 ? "left" : "right") : "center";
      const lx = cx + (R + (side ? 16 : 0)) * ca, ly = cy + (R + (side ? 16 : 28)) * Math.sin(a);
      c.fillStyle = `rgba(245,241,250,${(0.78 * la).toFixed(3)})`; c.fillText(t, lx, ly + (1 - la) * 8); });
    c.letterSpacing = "0px";
    // data shape
    const pts = P.values.map((v, i) => { const g = spring(lt - 0.28 - i * 0.045, 0.55, 15); const a = ang(i);
      return [cx + R * v * g * Math.cos(a), cy + R * v * g * Math.sin(a), g]; });
    if (lt > 0.28) {
      c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath();
      const gr = c.createRadialGradient(cx, cy, 0, cx, cy, R);
      gr.addColorStop(0, "rgba(185,168,242,.18)"); gr.addColorStop(1, "rgba(185,168,242,.5)");
      c.fillStyle = gr; c.fill();
      c.shadowColor = "rgba(185,168,242,.6)"; c.shadowBlur = 12;
      c.strokeStyle = "#F5F1FA"; c.lineWidth = 2.2; c.lineJoin = "round"; c.stroke(); c.shadowBlur = 0;
      const top = P.values.indexOf(Math.max(...P.values));
      pts.forEach(([x, y, g], i) => {
        const hot = i === top;
        if (hot) { const pp = clamp((lt - 0.62) / 0.4); if (pp > 0 && pp < 1) { c.beginPath(); c.arc(x, y, 6 + 22 * oCubic(pp), 0, 7);
          c.strokeStyle = `rgba(255,181,71,${(0.8 * (1 - pp)).toFixed(3)})`; c.lineWidth = 2; c.stroke(); } }
        c.beginPath(); c.arc(x, y, hot ? 6.5 : 4.5, 0, 7); c.fillStyle = hot ? "#FFB547" : "#F5F1FA"; c.fill();
        if (!hot) { c.lineWidth = 2; c.strokeStyle = "rgba(34,27,69,.9)"; c.stroke(); }
      });
    }
    const v = (+P.score) * ioCubic(clamp((lt - 0.3) / 0.5));
    txt(s.sc, v.toFixed(1));
  },
});
