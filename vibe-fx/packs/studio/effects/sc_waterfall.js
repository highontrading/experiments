// Waterfall Chart: a frosted card beside him; floating bars step up and down from a start value, dashed connectors carry the
// running level across, and the final total bar rises in copper with its value.
FX.def("sc_waterfall", {
  name: "Waterfall Chart", cat: "data",
  desc: "A frosted card springs in beside him; a waterfall chart builds step by step, floating graphite gains and hollow losses hanging off dashed connectors, until the total bar rises from the baseline in copper and its value counts up.",
  use: "Budgets, revenue bridges, 'where the time went' or any breakdown of how you got from a start number to a final one.",
  needs: [],
  params: { title: "Studio year", unit: "k", steps: [["Start", 40], ["Clients", 28], ["Gear", -14], ["Brand", 22], ["Rent", -10]], total: "Total" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-glass", 0.0, -19, -0.4], ["pv-tick", 0.14, -24, -0.5], ["pv-tick2", 0.22, -24, -0.4], ["pv-tick", 0.3, -24, -0.3], ["pv-tick2", 0.38, -24, -0.3], ["pv-tick", 0.46, -24, -0.2], ["pv-pop2", 0.6, -16, -0.2], ["pv-whip", 1.0, -21, -0.3]],
  setup(L) {
    const P = this.params;
    const n = P.steps.length + 1, CW = 436, CH = 560, X0 = 26, PW = CW - 52, BW = 42, Y0 = 470, SC = 3.9;
    let run = 0; const B = P.steps.map(([l, v], i) => { const a = i === 0 ? 0 : run, b = (i === 0 ? v : run + v); run = b; return { l, v, a, b, i }; });
    B.push({ l: P.total, v: run, a: 0, b: run, i: n - 1, tot: true });
    const cx = (i) => X0 + (i + 0.5) * PW / n;
    const cd = el("div", "abs", L.OV);
    cd.style.cssText = `left:60px;top:392px;width:${CW}px;height:${CH}px;border-radius:30px;background:rgba(248,250,251,.8);border:1px solid rgba(255,255,255,.9);backdrop-filter:blur(26px) saturate(1.15);-webkit-backdrop-filter:blur(26px) saturate(1.15);box-shadow:0 34px 80px rgba(38,56,70,.26),0 8px 22px rgba(38,56,70,.14),inset 0 1px 0 #fff;transform-origin:0 0`;
    let h = `<div style="position:absolute;left:28px;top:26px;right:28px;display:flex;justify-content:space-between;align-items:baseline">
      <span style="font:400 46px var(--serif);letter-spacing:-.01em;color:var(--ink)">${P.title}</span><span style="font:500 20px var(--mono);letter-spacing:.16em;color:var(--slate)">USD · K</span></div>
      <div class="bl" style="position:absolute;left:${X0}px;top:${Y0}px;width:${PW}px;height:2px;background:rgba(18,24,32,.6);transform-origin:0 50%"></div>`;
    B.forEach((b, i) => {
      const lo = Math.min(b.a, b.b), hi = Math.max(b.a, b.b), top = Y0 - hi * SC, ht = (hi - lo) * SC, neg = b.v < 0 && !b.tot;
      const fill = b.tot ? "linear-gradient(180deg,#C98352,#B8703F)" : neg ? "rgba(248,250,251,.6)" : i === 0 ? "linear-gradient(180deg,#56656F,#3C4B57)" : "linear-gradient(180deg,#3C4B57,#1B232C)";
      h += `<div class="br" style="position:absolute;left:${cx(i) - BW / 2}px;top:${top}px;width:${BW}px;height:${ht}px;border-radius:7px;background:${fill};${neg ? "box-shadow:inset 0 0 0 2px #3C4B57;" : "box-shadow:0 6px 14px rgba(38,56,70,.18);"}transform-origin:50% ${b.v < 0 && !b.tot ? "0%" : "100%"}"></div>
        <div class="vl" style="position:absolute;left:${cx(i) - 40}px;width:80px;text-align:center;top:${top - 32}px;font:${b.tot ? 700 : 600} ${b.tot ? 24 : 20}px var(--mono);color:${b.tot ? "var(--walnut)" : "var(--ink)"}">${b.tot ? "" : (b.v > 0 && i ? "+" : b.v < 0 ? "−" : "") + Math.abs(b.v)}</div>
        <div class="lb" style="position:absolute;left:${cx(i) - 40}px;width:80px;text-align:center;top:${Y0 + 14}px;font:${b.tot ? 700 : 500} 18px var(--sans);color:${b.tot ? "var(--ink)" : "var(--slate)"}">${b.l}</div>`;
      if (i < B.length - 1) h += `<div class="cn" style="position:absolute;left:${cx(i) + BW / 2}px;top:${Y0 - b.b * SC - 1}px;width:${PW / n - BW}px;height:0;border-top:2px dashed rgba(18,24,32,.4);transform-origin:0 50%"></div>`;
    });
    cd.innerHTML = h;
    const q = (c) => [...cd.querySelectorAll(c)];
    return { B, cd, bl: q(".bl")[0], br: q(".br"), vl: q(".vl"), lb: q(".lb"), cn: q(".cn") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const pin = spring(lt, 0.8, 15), pout = iCubic(clamp((lt - (d - 0.18)) / 0.18));
    fx(s.cd, clamp(lt / 0.1) * (1 - pout), (1 - clamp(lt / 0.12)) * 5 + pout * 5,
      `translate(${(-30 * (1 - pin)).toFixed(1)}px,${(26 * (1 - pin) - 24 * pout).toFixed(1)}px) scale(${(0.95 + 0.05 * pin).toFixed(4)})`);
    s.bl.style.transform = `scaleX(${oExpo(clamp((lt - 0.06) / 0.3)).toFixed(4)})`;
    const n = s.B.length;
    s.B.forEach((b, i) => {
      const t0 = b.tot ? 0.58 : 0.12 + i * 0.08;
      const g = b.tot ? spring(lt - t0, 0.62, 15) : oBack(clamp((lt - t0) / 0.2), 1.6);
      s.br[i].style.transform = `scaleY(${Math.max(0, g).toFixed(4)})`;
      s.br[i].style.opacity = clamp((lt - t0) / 0.04).toFixed(2);
      s.lb[i].style.opacity = oCubic(clamp((lt - t0 + 0.04) / 0.16)).toFixed(3);
      const va = oCubic(clamp((lt - t0 - 0.1) / 0.14));
      s.vl[i].style.opacity = va.toFixed(3); s.vl[i].style.transform = `translateY(${((1 - va) * 8).toFixed(1)}px)`;
      if (b.tot) txt(s.vl[i], String(Math.round(b.v * oCubic(clamp((lt - t0) / 0.36)))) + "k");
      if (i < n - 1) { const c = oCubic(clamp((lt - t0 - 0.12) / 0.12)); s.cn[i].style.transform = `scaleX(${c.toFixed(4)})`; }
    });
  },
});
