// Radial Bars: a radial bar chart blooms around his head (behind him), bars sweeping outward in a ring;
// one copper bar runs long and earns a value label in the free backdrop.
FX.def("sc_radial-bars", {
  name: "Radial Bars", cat: "data",
  desc: "A ring of slim graphite bars sweeps outward around his head like a radial bar chart, sitting behind him on the backdrop, and one long copper bar earns a big serif value label.",
  use: "Show a stat that belongs to the speaker (a score, share or rating) with a halo-like chart framing the face.",
  needs: ["cut", "head"],
  params: { value: 92, label: "Retention", n: 48 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-riser", 0.0, -22, 0], ["pv-shimmer", 0.06, -19, 0], ["pv-pop2", 0.42, -17, -0.4], ["pv-tick", 0.5, -22, -0.4], ["pv-reverse", 0.98, -20, 0]],
  setup(L) {
    const P = this.params;
    const lab = el("div", "abs", L.IB);
    lab.style.cssText = "left:84px;top:470px;width:300px;";
    lab.innerHTML = `<div style="display:flex;align-items:flex-start;gap:4px">
        <div class="v serif" style="font-size:150px;line-height:130px;color:var(--ink);letter-spacing:-.03em">0</div>
        <div class="serif" style="font-size:64px;line-height:80px;font-style:italic;color:var(--ink)">%</div></div>
      <div style="display:flex;align-items:center;gap:12px;margin-top:10px"><span class="dot"></span>
        <span class="label" style="color:rgba(18,24,32,.72);font-size:22px">${P.label}</span></div>`;
    const lead = el("div", "abs", L.IB);
    lead.style.cssText = "left:0;top:0;height:2px;background:var(--ink);transform-origin:0 50%;opacity:.55;";
    // bar values (deterministic), the copper bar is index ci
    const r = rng(7707), vals = [...Array(P.n)].map((_, i) => 0.28 + 0.55 * (0.5 + 0.5 * Math.sin(i * 0.61 + 1.3)) * (0.6 + 0.4 * r()));
    const ci = Math.round(P.n * (290 / 360));   // left, slightly up
    vals[ci] = 1.0;
    return { lab, v: lab.querySelector(".v"), lead, vals, ci };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, P = this.params, g = L.cb;
    L.cut(true);
    const [hx, ht, , chin] = k.head, cx = hx - 4, cy = (ht + chin) / 2 + 8;
    const R0 = 150, LEN = 128, n = P.n;
    const outP = clamp((lt - (d - 0.24)) / 0.22);
    // soft halo disc behind the ring
    const hal = oCubic(clamp(lt / 0.3)) * (1 - iCubic(outP));
    const gr = g.createRadialGradient(cx, cy, R0 * 0.5, cx, cy, R0 + LEN + 40);
    gr.addColorStop(0, `rgba(245,247,246,${(0.34 * hal).toFixed(3)})`); gr.addColorStop(0.6, `rgba(245,247,246,${(0.16 * hal).toFixed(3)})`); gr.addColorStop(1, "rgba(245,247,246,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, R0 + LEN + 40, 0, 7); g.fill();
    // inner hairline ring with ticks
    const ringP = oExpo(clamp(lt / 0.32));
    g.strokeStyle = `rgba(18,24,32,${(0.32 * (1 - iCubic(outP))).toFixed(3)})`; g.lineWidth = 1.5;
    g.beginPath(); g.arc(cx, cy, R0 - 14, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ringP); g.stroke();
    // bars: sweep in clockwise from 12 o'clock, retract on exit
    const pass = (shadow) => {
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
        const st = 0.04 + (i / n) * 0.3, gp = spring(lt - st, 0.6, 16);
        const ex = iCubic(clamp((lt - (d - 0.26) - (1 - i / n) * 0.1) / 0.14));
        const breathe = 1 + 0.06 * Math.sin(lt * 7 + i * 0.9) * clamp((lt - 0.4) / 0.2);
        let len = LEN * s.vals[i] * gp * (1 - ex) * (i === s.ci ? 1 : breathe);
        if (len < 2) continue;
        const ca = Math.cos(a), sa = Math.sin(a);
        g.beginPath(); g.moveTo(cx + ca * R0, cy + sa * R0); g.lineTo(cx + ca * (R0 + len), cy + sa * (R0 + len));
        if (!shadow) {
          if (i === s.ci) { g.strokeStyle = "#B8703F"; g.lineWidth = 12; }
          else { const v = s.vals[i]; g.strokeStyle = v > 0.62 ? "#27323C" : v > 0.45 ? "#3C4B57" : "#6F8492"; g.lineWidth = 9; }
        } else { g.strokeStyle = "rgba(38,56,70,.22)"; g.lineWidth = 9; }
        g.stroke();
      }
    };
    g.lineCap = "round";
    g.save(); g.translate(9, 12); g.filter = "blur(6px)"; pass(true); g.restore(); g.filter = "none";
    pass(false);
    // copper tip: leader + label
    const a = -Math.PI / 2 + (s.ci / n) * Math.PI * 2, tipR = R0 + LEN + 14;
    const tx = cx + Math.cos(a) * tipR, ty = cy + Math.sin(a) * tipR;
    const lp = oExpo(clamp((lt - 0.36) / 0.3)), lo = iCubic(clamp((lt - (d - 0.22)) / 0.16));
    const lx = 300, ly = ty + 4;
    const dx = lx - tx, dy = ly - ty, dl = Math.hypot(dx, dy);
    s.lead.style.width = (dl * lp * (1 - lo)).toFixed(1) + "px";
    s.lead.style.transform = `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) rotate(${(Math.atan2(dy, dx) * 180 / Math.PI).toFixed(2)}deg)`;
    const vin = oQuint(clamp((lt - 0.4) / 0.3));
    fx(s.lab, vin * (1 - lo), lo * 6, `translateY(${((1 - vin) * 30 - lo * 20).toFixed(1)}px)`);
    txt(s.v, String(Math.round(P.value * oCubic(clamp((lt - 0.4) / 0.42)))));
    g.globalAlpha = 1;
  },
});
