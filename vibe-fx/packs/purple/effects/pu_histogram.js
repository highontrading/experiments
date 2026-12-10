// Histogram: a pearl distribution rises out of the backdrop seam behind him; a density curve sweeps over it and one saffron bin in the tail is called out.
FX.def("pu_histogram", {
  name: "Histogram", cat: "data",
  desc: "Pearl histogram bars spring up from the backdrop seam behind him in a wave, a density curve sweeps across their tops and a lone saffron bin far out in the tail is called out as the top percentile.",
  use: "'Most people… but you' moments, rankings and percentiles: show where someone sits in a distribution.",
  needs: ["cut"],
  params: { value: 97, label: "Style score", n: "12,480" },
  pre: 0.0, post: 0.1,
  sfx: [["pv-riser", 0.0, -24], ["pv-pop", 0.06, -21, -0.6], ["pv-pop2", 0.14, -21, -0.2], ["pv-pop3", 0.22, -21, 0.2],
        ["pv-shimmer", 0.34, -20], ["pv-thump", 0.5, -14, 0.5], ["pv-tick2", 0.56, -20, 0.5], ["pv-reverse", 0.98, -22]],
  setup(L) {
    const P = this.params;
    const N = 22, X0 = 66, PITCH = 43, BW = 33, BASE = 1478;
    // skewed (log-normal-ish) distribution: bulk on the left, long tail to the right
    const H = [...Array(N)].map((_, i) => { const x = (i + 0.7) / 5.2; const v = Math.exp(-Math.pow(Math.log(x) - 0.12, 2) / 0.42) / x;
      return v; });
    const mx = Math.max(...H); const HB = 600;
    const hs = H.map(v => 18 + (v / mx) * HB);
    const HI = 20; hs[HI] = 62;
    const head = el("div", "abs", L.OV);
    head.style.cssText = "left:832px;top:980px;width:200px;";
    head.innerHTML = `<div style="font:500 20px var(--mono);letter-spacing:.2em;color:var(--bone);text-transform:uppercase;line-height:1.5">${P.label}</div>
      <div style="font:500 20px var(--mono);letter-spacing:.2em;color:rgba(245,241,250,.55);line-height:1.5">N = ${P.n}</div>`;
    const call = el("div", "abs", L.OV);
    call.style.cssText = "left:742px;top:1150px;width:240px;white-space:nowrap;";
    call.innerHTML = `<div style="display:flex;align-items:baseline;gap:6px"><span class="num" style="font:400 150px var(--serif);line-height:.86;letter-spacing:-.03em;color:var(--ivory)">0</span>
      <span style="font:italic 400 52px var(--serif);color:var(--ivory)">th</span></div>
      <div style="font:500 20px var(--mono);letter-spacing:.2em;color:var(--saffron);margin-top:12px">PCTL · YOU</div>`;
    const ticks = el("div", "abs", L.OV);
    ticks.style.cssText = `left:${X0}px;top:${BASE + 22}px;width:${N * PITCH}px;height:30px;`;
    ticks.innerHTML = [0, 25, 50, 75, 100].map(v => `<div style="position:absolute;left:${(v / 100) * (N * PITCH - PITCH) + BW / 2}px;transform:translateX(-50%);font:500 20px var(--mono);letter-spacing:.12em;color:rgba(245,241,250,.62)">${v}</div>`).join("");
    return { N, X0, PITCH, BW, BASE, hs, HI, head, call, num: call.querySelector(".num"), ticks, val: P.value };
  },
  frame(k, L, s) {
    L.cut(true);
    const g = L.cb, lt = k.lt;
    const exT = (i) => clamp((lt - (k.d - 0.24) - (s.N - 1 - i) * 0.004) / 0.18);   // exit: drop right to left
    const rise = (i) => { const d = 0.03 + i * 0.016 + (i === s.HI ? 0.16 : 0); return spring(lt - d, 0.58, 13); };
    // baseline hairline
    const bl = oExpo(clamp(lt / 0.3)) * (1 - k.out(0.16));
    g.save();
    g.fillStyle = `rgba(245,241,250,${(0.5 * bl).toFixed(3)})`;
    g.fillRect(s.X0 - 10, s.BASE, (s.N * s.PITCH) * bl, 2);
    const tops = [];
    for (let i = 0; i < s.N; i++) {
      const sp = rise(i) * (1 - iCubic(exT(i)));
      const h = s.hs[i] * sp, x = s.X0 + i * s.PITCH, y = s.BASE - h;
      tops.push([x + s.BW / 2, s.BASE - s.hs[i] * sp]);
      if (h < 0.5) continue;
      const hi = i === s.HI;
      // soft studio shadow cast onto the paper (light from upper left)
      g.save(); g.shadowColor = "rgba(8,4,28,.42)"; g.shadowBlur = 26; g.shadowOffsetX = 12; g.shadowOffsetY = 10;
      const gr = g.createLinearGradient(0, y, 0, s.BASE);
      if (hi) { gr.addColorStop(0, "#FFC56A"); gr.addColorStop(1, "#FFB547"); }
      else { gr.addColorStop(0, "rgba(245,241,250,.92)"); gr.addColorStop(0.55, "rgba(220,211,240,.62)"); gr.addColorStop(1, "rgba(185,168,242,.28)"); }
      g.fillStyle = gr;
      const r = Math.min(8, h / 2);
      g.beginPath(); g.moveTo(x, s.BASE); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.lineTo(x + s.BW - r, y);
      g.quadraticCurveTo(x + s.BW, y, x + s.BW, y + r); g.lineTo(x + s.BW, s.BASE); g.closePath(); g.fill();
      g.restore();
      if (hi) { g.save(); g.shadowColor = "rgba(255,181,71,.7)"; g.shadowBlur = 30; g.fillStyle = "#FFB547"; g.fillRect(x, y, s.BW, Math.min(h, 4)); g.restore(); }
    }
    // density curve sweeps across the tops
    const cv = ioCubic(clamp((lt - 0.3) / 0.42)) * (1 - k.out(0.2));
    if (cv > 0.01) {
      const pts = tops.map(([x], i) => [x, s.BASE - (i === s.HI ? (s.hs[i - 1] + s.hs[i + 1]) / 2 : s.hs[i]) * rise(i) * (1 - iCubic(exT(i))) - 26]);
      const xm = pts[0][0] + (pts[pts.length - 1][0] - pts[0][0]) * cv;
      g.save(); g.beginPath(); g.rect(0, 0, xm, 1920); g.clip();
      g.strokeStyle = "rgba(245,241,250,.95)"; g.lineWidth = 3; g.lineJoin = g.lineCap = "round";
      g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length - 1; i++) { const mxp = (pts[i][0] + pts[i + 1][0]) / 2, myp = (pts[i][1] + pts[i + 1][1]) / 2; g.quadraticCurveTo(pts[i][0], pts[i][1], mxp, myp); }
      g.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]); g.stroke(); g.restore();
      // a bead riding the curve's leading edge
      g.save(); g.fillStyle = "#F5F1FA"; let bi = 0; while (bi < pts.length - 2 && pts[bi + 1][0] < xm) bi++;
      const u = clamp((xm - pts[bi][0]) / (pts[bi + 1][0] - pts[bi][0])), by = lerp(pts[bi][1], pts[bi + 1][1], u);
      g.globalAlpha = cv < 0.98 ? 1 : 0; g.beginPath(); g.arc(xm, by, 6, 0, Math.PI * 2); g.fill(); g.restore();
    }
    // callout leader from the saffron bin to the number
    const ca = spring(lt - 0.48, 0.7, 15) * (1 - k.out(0.18));
    const hx = s.X0 + s.HI * s.PITCH + s.BW / 2, hy = s.BASE - s.hs[s.HI] * rise(s.HI) - 14;
    if (ca > 0.01) {
      g.strokeStyle = `rgba(255,181,71,${(0.9 * ca).toFixed(3)})`; g.lineWidth = 2;
      const ly = lerp(hy, 1306, clamp(ca * 1.4)); g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx, ly);
      if (ca > 0.72) g.lineTo(lerp(hx, 914, clamp((ca - 0.72) / 0.28)), 1306); g.stroke();
      g.fillStyle = `rgba(255,181,71,${ca.toFixed(3)})`; g.beginPath(); g.arc(hx, hy, 5, 0, Math.PI * 2); g.fill();
    }
    g.restore();
    fx(s.call, clamp(ca * 1.3), (1 - clamp(ca * 1.2)) * 6, `translateY(${((1 - ca) * 30).toFixed(1)}px)`);
    txt(s.num, String(Math.round(s.val * oCubic(clamp((lt - 0.48) / 0.34)))));
    const he = k.env(0.3, 0.18);
    fx(s.head, he, 0, `translateY(${((1 - he) * 18).toFixed(1)}px)`);
    fx(s.ticks, bl * 0.95, 0);
  },
});
