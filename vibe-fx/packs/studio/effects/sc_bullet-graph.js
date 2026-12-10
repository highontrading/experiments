// Bullet Graph: a light glass card with a Stephen Few bullet graph: grey qualitative bands, an ink performance bar that fills
// and passes the target tick (tick pulses, copper "+% over target" chip pops), plus two smaller supporting bullets.
FX.def("sc_bullet-graph", {
  name: "Bullet Graph", cat: "data",
  desc: "A frosted glass card slides in beside him with a bullet graph: an ink bar fills across three grey performance bands, passes the target tick with a pulse and a copper over-target badge, while two smaller bullets fill beneath.",
  use: "Goals, targets, KPIs, sales or growth results: any number that should be judged against a target, not just shown.",
  needs: [],
  params: { title: "Bookings vs target", label: "Q4 · Studio", value: 1240, target: 1100, max: 1600, unit: "bookings" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17, -0.4], ["pv-glass", 0.06, -22, -0.4], ["pv-riser", 0.2, -24, -0.3], ["pv-tick", 0.6, -18, -0.3], ["pv-pop2", 0.64, -16, -0.3], ["pv-chime", 0.68, -22, -0.3], ["pv-whip", 0.96, -19, -0.5]],
  setup(L) {
    const P = this.params, BW = 404;
    const card = el("div", "glass abs", L.OV);
    card.style.cssText += "left:68px;top:396px;width:476px;padding:30px 36px 28px;transform-origin:0 50%;";
    const tpos = P.target / P.max * BW;
    const bands = `<div style="position:absolute;inset:0;display:flex;border-radius:4px;overflow:hidden">
        <div style="width:50%;background:#A7B7C1"></div><div style="width:25%;background:#C3CFD6"></div><div style="width:25%;background:#DCE4E8"></div></div>`;
    const sub = (name, v, t, unit) => `
      <div class="sb" style="margin-top:20px">
        <div style="display:flex;justify-content:space-between;align-items:baseline"><span style="font:600 23px var(--sans);color:var(--ink)">${name}</span>
          <span class="sv" style="font:500 21px var(--mono);color:rgba(18,24,32,.78);font-variant-numeric:tabular-nums" data-v="${v}" data-u="${unit}">0</span></div>
        <div style="position:relative;height:26px;margin-top:10px;width:${BW}px">${bands}
          <div class="sbar" data-p="${v}" style="position:absolute;left:0;top:9px;height:8px;width:${BW}px;background:var(--slate);transform-origin:0 50%;border-radius:1px"></div>
          <div style="position:absolute;left:${t * BW - 1.5}px;top:3px;width:3px;height:20px;background:var(--ink)"></div></div></div>`;
    card.innerHTML = `
      <div class="label" style="color:rgba(18,24,32,.7)">${P.label}</div>
      <div class="serif" style="font-size:52px;line-height:1.02;margin-top:10px;color:var(--ink)">${P.title.replace("target", "<i>target</i>")}</div>
      <div style="display:flex;align-items:baseline;gap:12px;margin-top:18px">
        <div class="v serif" style="font-size:96px;line-height:.9;letter-spacing:-.02em;font-variant-numeric:tabular-nums;color:var(--ink)">0</div>
        <div style="font:500 21px var(--mono);letter-spacing:.14em;color:rgba(18,24,32,.7);text-transform:uppercase">${P.unit}</div>
        <div class="chip" style="margin-left:auto;padding:9px 14px;border-radius:999px;background:var(--copper);color:#FFF8F2;font:700 20px var(--mono);letter-spacing:.06em;white-space:nowrap;box-shadow:0 8px 18px rgba(110,65,38,.3)">+${Math.round((P.value / P.target - 1) * 100)}%</div></div>
      <div style="position:relative;height:60px;margin-top:22px;width:${BW}px">${bands}
        <div class="bar" style="position:absolute;left:0;top:20px;height:20px;width:${BW}px;background:var(--ink);transform-origin:0 50%;border-radius:2px"></div>
        <div class="tg" style="position:absolute;left:${tpos - 2.5}px;top:-6px;width:5px;height:72px;border-radius:2px;background:var(--ink);transform-origin:50% 50%"></div>
        <div class="tr" style="position:absolute;left:${tpos - 20}px;top:10px;width:40px;height:40px;border-radius:50%;border:2px solid var(--ink)"></div></div>
      <div style="position:relative;height:28px;width:${BW}px;margin-top:8px;font:500 20px var(--mono);color:rgba(18,24,32,.72)">
        ${[0, 400, 800, 1600].map(v => `<span style="position:absolute;left:${v / P.max * BW}px;transform:translateX(${v === 0 ? 0 : v === 1600 ? -100 : -50}%)">${v === 0 ? 0 : (v / 1000).toFixed(1) + "k"}</span>`).join("")}
        <span style="position:absolute;left:${tpos}px;top:0;transform:translateX(-50%);font:700 20px var(--mono);letter-spacing:.08em;color:var(--ink);white-space:nowrap">▲ ${(P.target / 1000).toFixed(1)}k</span></div>
      <div style="height:1px;background:var(--hair);margin-top:18px"></div>
      ${sub("Returning clients", 0.62, 0.78, "%")}${sub("Avg. session", 0.86, 0.8, "h")}`;
    return { card, bar: card.querySelector(".bar"), tg: card.querySelector(".tg"), tr: card.querySelector(".tr"), chip: card.querySelector(".chip"), v: card.querySelector(".v"),
      sbars: [...card.querySelectorAll(".sbar")], svs: [...card.querySelectorAll(".sv")], BW };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, P = this.params;
    const ci = spring(lt, 0.78, 15), ex = ioCubic(clamp((lt - (d - 0.2)) / 0.2));
    fx(s.card, clamp(ci * 2) * (1 - ex), ex * 6, `translateX(${((1 - ci) * -90 - ex * 70).toFixed(1)}px) scale(${(0.96 + 0.04 * ci).toFixed(4)})`);
    // main bar
    const fp = ioCubic(clamp((lt - 0.2) / 0.55));
    const val = P.value * fp;
    s.bar.style.transform = `scaleX(${(val / P.max).toFixed(4)})`;
    txt(s.v, fmt(Math.round(val)));
    const tPass = 0.2 + 0.55 * 0.62;   // approx moment the bar crosses the target
    const passed = val >= P.target;
    const tp = passed ? lt : 99;
    const pulse = passed ? spring(clamp((lt - 0.6) * 1, 0, 1), 0.35, 26) : 0;
    s.tg.style.transform = `scaleY(${(passed ? 1 + 0.25 * Math.exp(-(lt - 0.6) * 8) * Math.abs(Math.sin((lt - 0.6) * 24)) : 1).toFixed(3)})`;
    const rp = clamp((lt - 0.6) / 0.4);
    fx(s.tr, passed ? (1 - rp) * 0.6 : 0, 0, `scale(${(1 + oCubic(rp) * 1.6).toFixed(3)})`);
    const cp = spring(lt - 0.64, 0.5, 18);
    fx(s.chip, clamp(cp * 2), 0, `scale(${cp.toFixed(3)})`);
    // supporting bullets
    s.sbars.forEach((b, i) => { const p = ioCubic(clamp((lt - 0.3 - i * 0.07) / 0.5)), v = +b.dataset.p;
      b.style.transform = `scaleX(${(v * p).toFixed(4)})`;
      const sv = s.svs[i], u = sv.dataset.u, raw = +sv.dataset.v * p;
      txt(sv, u === "%" ? `${Math.round(raw * 100)}%` : `${(raw * 3).toFixed(1)} h`); });
  },
});
