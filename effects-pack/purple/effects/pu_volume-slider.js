// Volume Slider: a phone-style glass volume HUD slides in at the left edge and the level ticks up step by step to MAX.
FX.def("pu_volume-slider", {
  name: "Volume Slider", cat: "ui",
  desc: "A frosted phone volume capsule slides in from the left edge and the level ramps up in clicking steps, speaker waves blooming, until it hits MAX with a rubber-band stretch and a saffron glow.",
  use: "'Turn it up', loud opinions, drops and hype moments, or anything about sound and attention.",
  needs: [],
  params: { from: 25, to: 100 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17, -0.6], ["pv-tick", 0.17, -20, -0.5], ["pv-tick", 0.26, -20, -0.5], ["pv-tick2", 0.35, -20, -0.5], ["pv-tick", 0.43, -19, -0.5],
    ["pv-tick2", 0.51, -19, -0.5], ["pv-tick", 0.59, -18, -0.5], ["pv-tick2", 0.66, -18, -0.5], ["pv-pop", 0.73, -14, -0.4], ["pv-glow", 0.75, -19, -0.3], ["pv-swipe", 1.0, -21, -0.6]],
  setup(L) {
    const X = 78, Y = 690, Wc = 112, Hc = 520;
    const wrap = el("div", "abs", L.OV);
    wrap.style.cssText = `left:${X}px;top:${Y}px;width:${Wc}px;height:${Hc}px;transform-origin:50% 100%;`;
    const rip = [0, 1].map(() => { const r = el("div", "abs", wrap);
      r.style.cssText = `left:0;top:0;width:${Wc}px;height:${Hc}px;border-radius:40px;border:2px solid rgba(245,241,250,.7);opacity:0;transform-origin:50% 50%`; return r; });
    const cap = el("div", "abs", wrap);
    cap.style.cssText = `left:0;top:0;width:${Wc}px;height:${Hc}px;border-radius:40px;overflow:hidden;` +
      "background:rgba(22,16,52,.5);border:1px solid rgba(245,241,250,.2);backdrop-filter:blur(26px) saturate(1.3);-webkit-backdrop-filter:blur(26px) saturate(1.3);" +
      "box-shadow:0 30px 80px rgba(8,4,28,.55), 0 8px 24px rgba(8,4,28,.35), inset 0 1px 0 rgba(255,255,255,.1);";
    const fill = el("div", "abs", cap);
    fill.style.cssText = `left:0;bottom:0;width:${Wc}px;height:${Hc}px;transform-origin:50% 100%;background:linear-gradient(180deg,#FFFFFF,#F5F1FA 30%,#DCD3F0);`;
    const edge = el("div", "abs", fill);
    edge.style.cssText = `left:0;top:0;width:${Wc}px;height:4px;background:#FFFFFF;box-shadow:0 0 26px 8px rgba(245,241,250,.75);opacity:0`;
    // speaker glyph (two layers: pearl when uncovered, ink when the fill covers it)
    const spk = (col) => `<svg width="56" height="56" viewBox="0 0 28 28" style="position:absolute;left:${(Wc - 56) / 2}px;bottom:30px">
      <path d="M4 10.5h4.2L14 5.6v16.8l-5.8-4.9H4z" fill="${col}"/>
      <path class="w1" d="M17.4 10.6a4.6 4.6 0 0 1 0 6.8" fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round"/>
      <path class="w2" d="M20.2 7.8a8.6 8.6 0 0 1 0 12.4" fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round"/>
      <path class="w3" d="M23 5a12.6 12.6 0 0 1 0 18" fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round"/></svg>`;
    const g = el("div", "abs", cap); g.style.cssText = "left:0;top:0;width:100%;height:100%"; g.innerHTML = spk("#0D0A1C");
    // tick scale on the right
    const ticks = el("div", "abs", wrap);
    ticks.style.cssText = `left:${Wc + 16}px;top:0;width:30px;height:${Hc}px;`;
    const T = [];
    for (let i = 0; i <= 16; i++) { const t = el("div", "abs", ticks); const big = i % 4 === 0;
      t.style.cssText = `left:0;top:${(Hc - 4 - i * (Hc - 8) / 16).toFixed(1)}px;width:${big ? 22 : 12}px;height:2px;border-radius:1px;background:rgba(245,241,250,.3)`; T.push(t); }
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = `left:${X}px;top:${Y - 150}px;width:260px;`;
    lab.innerHTML = `<div style="display:flex;align-items:center;gap:12px;font:500 20px var(--mono);letter-spacing:.24em;color:rgba(245,241,250,.62)">VOLUME<span class="mx" style="padding:4px 10px;border-radius:999px;background:var(--saffron);color:#0D0A1C;font-weight:700;letter-spacing:.16em;opacity:0">MAX</span></div>
      <div class="v" style="font:400 104px/1 var(--serif);color:var(--ivory);letter-spacing:-.02em;margin-top:6px;font-variant-numeric:tabular-nums"></div>`;
    return { rip, X, Y, Wc, Hc, wrap, fill, edge, waves: [...g.querySelectorAll(".w1,.w2,.w3")], T, lab, v: lab.querySelector(".v"), mx: lab.querySelector(".mx") };
  },
  frame(k, L, s) {
    const TS = [0.17, 0.26, 0.35, 0.43, 0.51, 0.59, 0.66, 0.73];
    const LV = [0.25, 0.36, 0.46, 0.55, 0.64, 0.73, 0.82, 0.91, 1.0];
    // level = sum of springy steps
    let lv = LV[0];
    TS.forEach((t, i) => { lv += (LV[i + 1] - LV[i]) * spring(k.lt - t, 0.55, 34); });
    const ex = k.out(0.22, iCubic);
    const inn = spring(k.lt, 0.78, 15);
    // slides in from the left edge
    const x = (1 - inn) * -260 - ex * 260;
    // rubber-band stretch when it hits MAX
    const hit = k.lt - 0.73, rub = hit > 0 ? Math.exp(-hit * 9) * Math.sin(hit * 30) : 0;
    const sy = 1 + 0.06 * Math.max(0, rub) + (hit > 0 ? 0.035 * Math.exp(-hit * 6) : 0);
    s.wrap.style.transform = `translateX(${x.toFixed(1)}px) scaleY(${sy.toFixed(4)})`;
    s.wrap.style.opacity = clamp(inn * 1.5 * (1 - ex)).toFixed(3);
    const shown = clamp(lv, 0, 1.04);
    s.fill.style.transform = `scaleY(${Math.min(1, shown).toFixed(4)})`;
    s.edge.style.opacity = (hit > 0 ? oCubic(clamp(hit / 0.1)) : 0).toFixed(3);
    s.edge.style.transform = `scaleY(${(1 / Math.max(0.05, Math.min(1, shown))).toFixed(3)})`;
    s.edge.style.transformOrigin = "50% 0";
    s.waves.forEach((w, i) => w.setAttribute("opacity", clamp((lv - 0.3 - i * 0.22) / 0.12).toFixed(2)));
    s.T.forEach((t, i) => { const on = i / 16 <= lv + 0.001; t.style.background = on ? "rgba(245,241,250,.9)" : "rgba(245,241,250,.25)"; });
    // ripples on MAX
    s.rip.forEach((r, i) => { const q = clamp((hit - i * 0.12) / 0.42); const on = hit > i * 0.12 && q < 1;
      vis(r, on); if (!on) return; const e = oCubic(q);
      r.style.transform = `scale(${(1 + 0.5 * e).toFixed(3)},${(1 + 0.12 * e).toFixed(3)})`; r.style.opacity = ((1 - q) * 0.7 * (1 - ex)).toFixed(3); });
    // readout
    const la = Math.min(oExpo(clamp((k.lt - 0.04) / 0.3)), 1 - ex);
    fx(s.lab, la, (1 - la) * 6, `translateX(${((1 - la) * -40).toFixed(1)}px)`);
    txt(s.v, String(Math.round(Math.min(1, lv) * 100)));
    const m = hit > 0 ? oBack(clamp(hit / 0.18), 2.2) : 0;
    s.mx.style.opacity = clamp(m).toFixed(3); s.mx.style.transform = `scale(${(0.6 + 0.4 * m).toFixed(3)})`;
    // the shot leans in a touch on MAX
    const punch = hit > 0 ? Math.sin(clamp(hit / 0.34) * Math.PI) * (1 - ex) : 0;
    L.cam({ s: 1 + 0.025 * punch });
  },
});
