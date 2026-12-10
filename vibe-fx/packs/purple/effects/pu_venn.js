// Venn: two pearl-rimmed circles glide in from the edges and overlap behind him; the overlap lights up in saffron around his silhouette.
FX.def("pu_venn", {
  name: "Venn", cat: "data",
  desc: "Two glassy pearl-rimmed circles glide in from the frame edges and overlap behind him; the lens where they meet lights up in saffron like an aura, labelled as the sweet spot.",
  use: "'Where X meets Y' and positioning statements: show the speaker as the intersection of two ideas.",
  needs: ["cut"],
  params: { a: "Taste", b: "Craft", both: "Style" },
  pre: 0.0, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17, -0.5], ["pv-swipe", 0.04, -17, 0.5], ["pv-glow", 0.3, -16], ["pv-chime", 0.36, -19], ["pv-pop", 0.5, -18], ["pv-reverse", 0.98, -21]],
  setup(L) {
    const P = this.params;
    const mk = (t, x, al) => { const d = el("div", "abs", L.OV);
      d.style.cssText = `left:${x}px;top:1082px;width:220px;text-align:${al};white-space:nowrap;`;
      d.innerHTML = `<div style="font:500 20px var(--mono);letter-spacing:.22em;color:rgba(245,241,250,.7)">${al === "left" ? "A" : "B"}</div>
        <div style="font:italic 400 84px var(--serif);line-height:1;color:var(--ivory);letter-spacing:-.01em;margin-top:8px">${t}</div>`; return d; };
    const la = mk(P.a, 84, "left"), lb = mk(P.b, 720, "right");
    const pill = el("div", "abs", L.OV);
    pill.style.cssText = `left:540px;top:1340px;transform-origin:50% 50%;display:flex;align-items:center;gap:16px;padding:16px 30px 16px 24px;border-radius:999px;white-space:nowrap;
      background:rgba(22,16,52,.62);border:1px solid rgba(245,241,250,.2);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);box-shadow:var(--shadow);`;
    pill.innerHTML = `<span style="font:500 22px var(--mono);letter-spacing:.16em;color:rgba(245,241,250,.7)">A ∩ B</span>
      <span style="width:1px;height:30px;background:rgba(245,241,250,.25)"></span>
      <span style="font:600 38px var(--sans);letter-spacing:-.01em;color:var(--ivory)">${P.both}</span>
      <span style="width:12px;height:12px;border-radius:50%;background:var(--saffron);box-shadow:0 0 16px rgba(255,181,71,.9)"></span>`;
    return { la, lb, pill };
  },
  frame(k, L, s) {
    L.cut(true);
    const g = L.cb, lt = k.lt;
    const R = 430, CY = 890, D = 280;
    const ex = k.out(0.2, iCubic);
    const sa = spring(lt, 0.74, 10), sb = spring(lt - 0.03, 0.74, 10);
    const xa = lerp(-560, 540 - D / 2, sa) - ex * 700, xb = lerp(1640, 540 + D / 2, sb) + ex * 700;
    const circ = (x) => { g.beginPath(); g.arc(x, CY, R, 0, Math.PI * 2); };
    // overlap light (only when they truly overlap)
    const lit = oCubic(clamp((lt - 0.28) / 0.26)) * (1 - ex);
    g.save();
    // soft shadows on the paper
    g.shadowColor = "rgba(8,4,28,.35)"; g.shadowBlur = 50; g.shadowOffsetY = 20;
    [xa, xb].forEach((x) => { const gr = g.createRadialGradient(x - 120, CY - 160, 40, x, CY, R);
      gr.addColorStop(0, "rgba(220,211,240,.26)"); gr.addColorStop(1, "rgba(185,168,242,.10)");
      g.fillStyle = gr; circ(x); g.fill(); });
    g.restore();
    if (lit > 0.005) {
      g.save(); circ(xa); g.clip();
      const lg = g.createRadialGradient(540, CY, 30, 540, CY, 420);
      lg.addColorStop(0, `rgba(255,197,106,${(0.88 * lit).toFixed(3)})`); lg.addColorStop(0.6, `rgba(255,184,78,${(0.84 * lit).toFixed(3)})`);
      lg.addColorStop(1, `rgba(255,176,70,${(0.78 * lit).toFixed(3)})`);
      g.fillStyle = lg; circ(xb); g.fill();
      // bloom pulse as it lights
      const bl = Math.sin(clamp((lt - 0.28) / 0.4) * Math.PI) * (1 - ex);
      g.globalCompositeOperation = "lighter"; g.fillStyle = `rgba(255,220,160,${(0.25 * bl).toFixed(3)})`; circ(xb); g.fill();
      g.restore();
    }
    // pearl rims
    g.save(); g.lineWidth = 3; g.strokeStyle = "rgba(245,241,250,.9)";
    [xa, xb].forEach((x, i) => { const dr = oExpo(clamp((lt - i * 0.03) / 0.5)); g.beginPath();
      const a0 = i ? 0 : Math.PI; g.arc(x, CY, R, a0 - Math.PI * dr, a0 + Math.PI * dr); g.stroke(); });
    // centre ticks
    g.fillStyle = "rgba(245,241,250,.9)"; [xa, xb].forEach(x => { g.beginPath(); g.arc(x, CY, 5, 0, Math.PI * 2); g.fill(); });
    g.restore();
    // labels ride with their circles
    const ea = clamp((lt - 0.12) / 0.2), eb = clamp((lt - 0.15) / 0.2);
    fx(s.la, oCubic(ea) * (1 - ex), 0, `translateX(${(xa - (540 - D / 2) + (1 - oCubic(ea)) * -30).toFixed(1)}px)`);
    fx(s.lb, oCubic(eb) * (1 - ex), 0, `translateX(${(xb - (540 + D / 2) + (1 - oCubic(eb)) * 30).toFixed(1)}px)`);
    const ps = spring(lt - 0.46, 0.62, 16);
    fx(s.pill, clamp(ps * 1.5) * (1 - ex), 0, `translate(-50%,${((1 - ps) * 40).toFixed(1)}px) scale(${(0.9 + 0.1 * ps).toFixed(4)})`);
  },
});
