// Number Line: a precise 0-10 number line draws across the top of the frame, ticks and labels pop in, a copper marker glides
// along it with a spring and lands on the value while an ink bar fills behind it and a big serif readout counts up.
FX.def("sc_number-line", {
  name: "Number Line", cat: "data",
  desc: "A hairline 0-to-10 number line draws across the top of the frame with ticks popping in, then a copper marker glides along it and lands on the value with a soft overshoot while a big serif readout counts up beside him.",
  use: "Ratings, scores, 'where I land on this' opinions, progress or any single value that sits on a scale.",
  needs: [],
  params: { value: 7.6, min: 0, max: 10, label: "Studio rating", meta: "Out of 10 · 2,418 votes" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -18, 0], ["pv-tick", 0.12, -23, -0.4], ["pv-tick2", 0.2, -23, 0], ["pv-tick", 0.28, -23, 0.4], ["pv-riser", 0.3, -24, 0], ["pv-pop", 0.72, -15, 0.3], ["pv-chime", 0.76, -21, 0.3], ["pv-whip", 0.96, -19, 0.4]],
  setup(L) {
    const P = this.params, X0 = 96, X1 = 984, Y = 470;
    const root = el("div", "abs", L.OV);
    root.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const line = el("div", "abs", root);
    line.style.cssText = `left:${X0}px;top:${Y - 1}px;width:${X1 - X0}px;height:2px;background:rgba(18,24,32,.78);transform-origin:0 50%;`;
    const fill = el("div", "abs", root);
    fill.style.cssText = `left:${X0}px;top:${Y - 3}px;width:${X1 - X0}px;height:6px;border-radius:3px;background:var(--ink);transform-origin:0 50%;`;
    const ticks = [], labels = [];
    const n = (P.max - P.min) * 2;
    for (let i = 0; i <= n; i++) {
      const x = X0 + (X1 - X0) * i / n, major = i % 2 === 0;
      const t = el("div", "abs", root);
      t.style.cssText = `left:${x - 1}px;top:${Y - (major ? 14 : 8)}px;width:2px;height:${major ? 28 : 16}px;background:rgba(18,24,32,${major ? .85 : .5});transform-origin:50% 50%;`;
      ticks.push(t);
      if (major) { const lb = el("div", "abs", root);
        lb.style.cssText = `left:${x - 30}px;top:${Y + 24}px;width:60px;text-align:center;font:500 21px var(--mono);color:rgba(18,24,32,.78);font-variant-numeric:tabular-nums;`;
        lb.textContent = String(P.min + i / 2); labels.push(lb); }
    }
    // end caps
    const caps = [X0, X1].map(x => { const c = el("div", "abs", root); c.style.cssText = `left:${x - 5}px;top:${Y - 5}px;width:10px;height:10px;border-radius:50%;background:var(--ink);`; return c; });
    // marker: value flag + copper pointer
    const mk = el("div", "abs", root);
    mk.style.cssText = `left:${X0}px;top:${Y}px;width:0;height:0;`;
    mk.innerHTML = `
      <div class="fl" style="position:absolute;left:-58px;top:-104px;width:116px;height:58px;border-radius:16px;background:var(--coal);color:var(--ivory);display:flex;align-items:center;justify-content:center;
        font:700 26px var(--mono);font-variant-numeric:tabular-nums;letter-spacing:.04em;box-shadow:0 12px 26px rgba(38,56,70,.3)">0.0</div>
      <div style="position:absolute;left:-9px;top:-47px;width:0;height:0;border-left:9px solid transparent;border-right:9px solid transparent;border-top:10px solid var(--coal)"></div>
      <div style="position:absolute;left:-11px;top:-11px;width:22px;height:22px;border-radius:50%;background:var(--copper);border:3px solid #F5F7F6;box-shadow:0 4px 12px rgba(38,56,70,.35)"></div>`;
    // big readout in the free area
    const rd = el("div", "abs", root);
    rd.style.cssText = "left:80px;top:590px;width:480px;color:var(--ink);";
    rd.innerHTML = `<div class="label" style="color:rgba(18,24,32,.7)">${P.meta}</div>
      <div style="display:flex;align-items:baseline;gap:14px;margin-top:4px">
        <div class="v serif" style="font-size:230px;line-height:.95;letter-spacing:-.03em;font-variant-numeric:tabular-nums">0.0</div>
        <div class="serif" style="font-size:72px;font-style:italic;color:rgba(18,24,32,.62)">/10</div></div>
      <div class="serif" style="font-size:60px;font-style:italic;line-height:1;margin-top:6px">${P.label}</div>`;
    return { root, line, fill, ticks, labels, caps, mk, fl: mk.querySelector(".fl"), rd, v: rd.querySelector(".v"), X0, X1 };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, P = this.params;
    const ex = clamp((lt - (d - 0.2)) / 0.2), exE = ioCubic(ex);
    // line draws in (and retracts to the right on exit)
    const li = oExpo(clamp(lt / 0.32));
    s.line.style.transformOrigin = ex > 0 ? "100% 50%" : "0 50%";
    s.line.style.transform = `scaleX(${(ex > 0 ? 1 - exE : li).toFixed(4)})`;
    s.caps.forEach((c, i) => { const p = spring(lt - (i ? 0.26 : 0.02), 0.55, 20); fx(c, clamp(p * 2) * (1 - exE), 0, `scale(${p.toFixed(3)})`); });
    const nT = s.ticks.length;
    s.ticks.forEach((t, i) => { const p = spring(lt - 0.06 - i * 0.012, 0.55, 22), q = clamp((lt - (d - 0.2) - (i / nT) * 0.1) / 0.08);
      fx(t, clamp(p * 2) * (1 - q), 0, `scaleY(${(p * (1 - q)).toFixed(3)})`); });
    s.labels.forEach((lb, i) => { const p = oCubic(clamp((lt - 0.12 - i * 0.025) / 0.18)), q = clamp((lt - (d - 0.2) - i * 0.01) / 0.08);
      fx(lb, p * (1 - q), 0, `translateY(${((1 - p) * 10).toFixed(1)}px)`); });
    // marker glide: ease-in-out then a spring settle on the value
    const g = clamp((lt - 0.26) / 0.46);
    let v = P.min + (P.value - P.min) * ioQuint(g);
    if (g >= 1) v = P.value + (P.value - P.min) * 0.025 * Math.exp(-(lt - 0.72) * 12) * Math.sin((lt - 0.72) * 30);
    const u = (v - P.min) / (P.max - P.min), x = s.X0 + (s.X1 - s.X0) * u;
    const mi = spring(lt - 0.18, 0.6, 18);
    fx(s.mk, clamp(mi * 2) * (1 - exE), 0, `translate(${(x - s.X0).toFixed(1)}px,${((1 - mi) * -30 - exE * 20).toFixed(1)}px)`);
    txt(s.fl, (g >= 1 ? P.value : Math.max(0, v)).toFixed(1));
    const land = spring(lt - 0.72, 0.4, 24);
    s.fl.style.transform = `scale(${(lt > 0.72 ? 1 + 0.12 * (1 - land) * Math.exp(-(lt - 0.72) * 5) : 1).toFixed(3)})`;
    s.fill.style.transform = `scaleX(${(u * (1 - exE)).toFixed(4)})`;
    s.fill.style.opacity = (lt > 0.26 ? 1 : 0).toString();
    // readout
    const ri = spring(lt - 0.2, 0.75, 14);
    fx(s.rd, clamp(ri * 2) * (1 - exE), exE * 4, `translateY(${((1 - ri) * 30 + exE * 24).toFixed(1)}px)`);
    txt(s.v, (g >= 1 ? P.value : Math.max(0, Math.min(P.value, v))).toFixed(1));
  },
});
