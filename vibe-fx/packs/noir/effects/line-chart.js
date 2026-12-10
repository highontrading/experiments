// Line Chart: a glass analytics card; the line draws itself with a glowing ember head, the total counts up, the peak gets called out.
FX.def("line-chart", {
  name: "Line Chart", cat: "data",
  desc: "A dark glass analytics card rises in; a smooth ivory line draws itself across the grid behind a glowing ember head, the total counts up live and the peak pops a callout.",
  use: "Growth, results and 'the numbers went up' moments: any claim that is stronger with a trend line behind it.",
  needs: [],
  // total = value the counter reaches at the peak (axis labels scale with it); xLabels: any count;
  // values: your own data points (any length >= 2, relative heights); empty = the built-in growth curve
  params: { label: "Reach · 6 months", total: 2.4, unit: "M", peakLabel: "+248%", xLabels: ["JAN", "FEB", "MAR", "APR", "MAY", "JUN"], values: [] },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17], ["pv-riser", 0.08, -23], ["pv-pop2", 0.66, -15], ["pv-tick2", 0.7, -21], ["pv-swipe", 1.02, -23]],
  setup(L) {
    const P = this.params, esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const card = el("div", "abs glass", L.OV);
    card.style.cssText += ";left:80px;top:1080px;width:920px;height:480px;border-radius:32px;background:rgba(14,14,16,.74);";
    card.innerHTML = `
      <div class="label lab" style="position:absolute;left:40px;top:34px;font-size:21px;white-space:nowrap">${esc(P.label)}</div>
      <div class="num" style="position:absolute;left:36px;top:70px;font:400 104px/1 var(--serif);color:var(--ivory);letter-spacing:-.02em"></div>
      <div style="position:absolute;right:40px;top:36px;display:flex;align-items:center;gap:10px;font:500 21px var(--mono);letter-spacing:.14em;color:var(--muted)"><span class="dot" style="width:9px;height:9px"></span>LIVE</div>
      <canvas class="cv" width="920" height="480" style="position:absolute;left:0;top:0;width:920px;height:480px"></canvas>
      <div class="call" style="position:absolute;left:0;top:0;white-space:nowrap;padding:10px 18px;border-radius:999px;background:var(--ivory);color:var(--ink);font:700 24px var(--sans);box-shadow:0 12px 30px rgba(0,0,0,.45);transform-origin:50% 100%">
        <span style="color:var(--ember)">▲</span> ${esc(P.peakLabel)} <span style="font:500 18px var(--mono);letter-spacing:.12em;color:rgba(10,10,11,.55);margin-left:4px">PEAK</span></div>`;
    // data: smooth growth with texture, peak late, slight settle at the end
    let data = [];
    const vals = (Array.isArray(P.values) ? P.values : []).map(Number).filter(v => isFinite(v));
    if (vals.length >= 2) {   // user data: scaled so the highest point sits near the top of the plot
      const vm = Math.max(...vals.map(Math.abs), 1e-9); data = vals.map(v => clamp(0.92 * v / vm, 0.03, 1));
    } else {
      const r = rng(77), N = 26;
      for (let i = 0; i < N; i++) { const u = i / (N - 1);
        const trend = 0.1 + 0.66 * Math.pow(u, 1.35) + 0.2 * Math.exp(-Math.pow((u - 0.8) / 0.07, 2)) + 0.05 * Math.sin(u * 19);
        data.push(clamp(trend + (r() - 0.5) * 0.09 - (u > 0.9 ? (u - 0.9) * 1.2 : 0), 0.03, 1)); }
    }
    let pk = 0; data.forEach((v, i) => { if (v > data[pk]) pk = i; });
    // axis ticks scale with the total (default 2.4 -> 1, 2, 3); counter decimals follow the size of the total
    const total = +P.total || 0, step = Number((total / 2.4).toPrecision(2));
    const ticks = [0, 1, 2, 3].map(j => j ? `${Number((step * j).toPrecision(3))}${P.unit}` : "0");
    const dec = Math.abs(total) < 10 ? 2 : Math.abs(total) < 100 ? 1 : 0;
    return { card, num: card.querySelector(".num"), cv: card.querySelector(".cv"), call: card.querySelector(".call"), data, pk,
      lab: card.querySelector(".lab"), total, dec, ticks, xl: [].concat(P.xLabels || []).map(String), unit: esc(P.unit) };
  },
  frame(k, L, s) {
    if (!s.fit) {  // long label: shrink to leave room for LIVE (the default is narrower: unchanged)
      const w = s.lab.offsetWidth;
      if (w > 0) { s.fit = 1; if (w > 680) s.lab.style.fontSize = (21 * 680 / w).toFixed(2) + "px"; }
    }
    const lt = k.lt;
    const ex = iCubic(clamp((k.t - (k.t1 - 0.2)) / 0.18));
    const sp = spring(lt - 0.01, 0.74, 15);
    fx(s.card, Math.min(clamp(lt / 0.12), 1 - ex), (1 - clamp(lt / 0.16)) * 8 + ex * 8,
      `translateY(${((1 - sp) * 140 + ex * 60).toFixed(1)}px) scale(${(0.96 + 0.04 * sp).toFixed(4)})`);
    // geometry of the plot
    const g = s.cv.getContext("2d"), X0 = 40, X1 = 800, Y0 = 220, Y1 = 410, D = s.data, N = D.length;
    const P = (i) => [X0 + (X1 - X0) * i / (N - 1), Y1 - (Y1 - Y0) * D[i]];
    g.clearRect(0, 0, 920, 480);
    // grid + axis labels
    g.font = "500 20px Mono"; g.textBaseline = "middle";
    [0, 1, 2, 3].forEach(j => { const y = Y1 - (Y1 - Y0) * j / 3 * 1.0;
      g.strokeStyle = j ? "rgba(242,237,227,.08)" : "rgba(242,237,227,.22)"; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(X0, y); g.lineTo(X1, y); g.stroke();
      g.fillStyle = "rgba(242,237,227,.38)"; g.textAlign = "left"; g.fillText(s.ticks[j], X1 + 22, y); });
    g.textAlign = "center"; g.textBaseline = "alphabetic";
    const nx = s.xl.length;
    s.xl.forEach((m, j) => { g.fillStyle = "rgba(242,237,227,.42)"; g.fillText(m, nx > 1 ? X0 + 34 + (X1 - X0 - 68) * j / (nx - 1) : (X0 + X1) / 2, Y1 + 42); });
    // draw progress (in points), smooth Catmull-Rom curve clipped at the head
    const dp = ioSine(clamp((lt - 0.08) / 0.78));
    const pos = dp * (N - 1);
    const n = Math.min(N - 2, Math.floor(pos)), fr = pos - n;
    const Q = (i) => P(clamp(i, 0, N - 1));
    const seg = (i) => { const p0 = Q(i - 1), p1 = Q(i), p2 = Q(i + 1), p3 = Q(i + 2);
      return [p1, [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6], p2]; };
    const bz = (c, u) => { const m = 1 - u; return [0, 1].map(j => m * m * m * c[0][j] + 3 * m * m * u * c[1][j] + 3 * m * u * u * c[2][j] + u * u * u * c[3][j]); };
    const head = bz(seg(n), fr);
    const path = () => { g.beginPath(); g.moveTo(...P(0)); for (let i = 0; i < N - 1; i++) { const c = seg(i); g.bezierCurveTo(...c[1], ...c[2], ...c[3]); } };
    const drawn = dp > 0.0005;
    if (drawn) {
      g.save(); g.beginPath(); g.rect(0, 0, head[0], 480); g.clip();
      // area
      path(); g.lineTo(X1, Y1); g.lineTo(X0, Y1); g.closePath();
      const ag = g.createLinearGradient(0, Y0 - 20, 0, Y1); ag.addColorStop(0, "rgba(242,237,227,.16)"); ag.addColorStop(1, "rgba(242,237,227,0)");
      g.fillStyle = ag; g.fill();
      // line: ivory, warming to ember near the head
      const lg = g.createLinearGradient(X0, 0, head[0] + 1, 0);
      lg.addColorStop(0, "rgba(242,237,227,.85)"); lg.addColorStop(Math.max(0, 1 - 160 / Math.max(160, head[0] - X0)), "rgba(242,237,227,.95)"); lg.addColorStop(1, "#FF5A1F");
      path(); g.strokeStyle = lg; g.lineWidth = 4; g.lineJoin = "round"; g.lineCap = "round"; g.stroke();
      g.restore();
    }
    const pts = []; for (let i = 0; i <= n; i++) pts.push(P(i)); pts.push(head);
    // glowing ember head
    if (drawn) {
      const ha = 1 - clamp((lt - 0.86) / 0.2) * 0.5;
      const rg = g.createRadialGradient(head[0], head[1], 0, head[0], head[1], 46);
      rg.addColorStop(0, `rgba(255,90,31,${(0.55 * ha).toFixed(3)})`); rg.addColorStop(1, "rgba(255,90,31,0)");
      g.fillStyle = rg; g.beginPath(); g.arc(head[0], head[1], 46, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#FF5A1F"; g.beginPath(); g.arc(head[0], head[1], 8, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#FFF4EC"; g.beginPath(); g.arc(head[0], head[1], 3.2, 0, Math.PI * 2); g.fill();
      // vertical scan hairline under the head
      g.strokeStyle = `rgba(242,237,227,${(0.18 * ha).toFixed(3)})`; g.lineWidth = 1.5; g.setLineDash([3, 6]);
      g.beginPath(); g.moveTo(head[0], head[1] + 14); g.lineTo(head[0], Y1); g.stroke(); g.setLineDash([]);
    }
    // count-up total follows the line value
    // (running maximum of the drawn line, so the total never counts down)
    let mx = lerp(D[n], D[n + 1], fr); for (let i = 0; i <= n; i++) mx = Math.max(mx, D[i]);
    const val = s.total * mx / Math.max(...D);
    s.num.innerHTML = `${fmt(val, s.dec)}<span style="font-style:italic;margin-left:4px">${s.unit}</span>`;
    // peak callout
    const pkp = P(s.pk), reached = pos >= s.pk;
    const tpk = 0.08 + 0.78 * Math.acos(1 - 2 * s.pk / (N - 1)) / Math.PI;   // when the ioSine draw reaches the peak
    const cs = reached ? spring(lt - tpk, 0.55, 18) : 0;
    vis(s.call, cs > 0.001, "block");
    if (cs > 0.001) {
      // wide callouts stay on the card
      s.call.style.left = Math.min(pkp[0] - 110, 900 - s.call.offsetWidth).toFixed(1) + "px"; s.call.style.top = (pkp[1] - 78).toFixed(1) + "px";
      s.call.style.transform = `translateY(${((1 - cs) * 16).toFixed(1)}px) scale(${(0.6 + 0.4 * cs).toFixed(4)})`;
      s.call.style.opacity = clamp(cs * 2).toFixed(3);
      g.fillStyle = "#F2EDE3"; g.beginPath(); g.arc(pkp[0], pkp[1], 6 * clamp(cs * 1.5), 0, Math.PI * 2); g.fill();
    }
  },
});
