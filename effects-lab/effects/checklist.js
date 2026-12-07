// Checklist: a glass to-do card rises in and ticks off four items with drawn checks, strike-throughs and an ember progress line.
FX.def("checklist", {
  name: "Checklist", cat: "data",
  desc: "A dark glass checklist card rises over the floor and ticks off four steps in rhythm: each box pops ivory, a check mark draws itself, the line strikes through, and an ember progress bar fills to 4/4.",
  use: "Tutorials, routines and 'here is the plan' beats: any list of steps the viewer should feel getting done.",
  needs: [],
  params: { title: "Tonight's edit", items: ["Cut the dead air", "Burn in captions", "Grade it warm", "Post at 6 PM"] },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17], ["pv-click", 0.26, -15, -0.2], ["pv-click", 0.4, -15, -0.1], ["pv-click", 0.54, -15, 0.1], ["pv-click", 0.68, -14, 0.2], ["pv-chime", 0.76, -17]],
  setup(L) {
    const P = this.params;
    const card = el("div", "abs glass", L.OV);
    card.style.cssText += ";left:90px;width:900px;top:1120px;height:452px;padding:34px 44px 0 44px;background:rgba(14,14,16,.7);border-radius:32px;";
    card.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:baseline">
        <div style="font:italic 400 52px/1 var(--serif);color:var(--ivory)">${P.title}</div>
        <div class="cnt" style="font:500 24px var(--mono);letter-spacing:.18em;color:var(--muted)"></div></div>
      <div style="position:relative;height:2px;margin:24px 0 10px;background:var(--hair);border-radius:2px;overflow:hidden">
        <div class="bar" style="position:absolute;inset:0;background:var(--ember);transform-origin:0 50%;transform:scaleX(0)"></div></div>`;
    const rows = P.items.map((t) => {
      const r = el("div", "", card);
      r.style.cssText = "position:relative;height:80px;display:flex;align-items:center;gap:26px;border-bottom:1px solid rgba(242,237,227,.08);";
      r.innerHTML = `<div class="bx" style="position:relative;width:46px;height:46px;flex:none">
          <div class="ring" style="position:absolute;inset:0;border-radius:50%;border:2px solid var(--faint)"></div>
          <div class="fill" style="position:absolute;inset:0;border-radius:50%;background:var(--ivory);transform:scale(0)"></div>
          <svg width="46" height="46" viewBox="0 0 46 46" style="position:absolute;left:0;top:0"><path class="ck" d="M14 23.5 L20.5 30 L32.5 17" fill="none" stroke="#0A0A0B" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="30" stroke-dashoffset="30"/></svg></div>
        <div class="tx" style="position:relative;font:600 40px var(--sans);letter-spacing:-.005em;color:var(--ivory);white-space:nowrap">${t}
          <div class="st" style="position:absolute;left:-4px;right:-6px;top:52%;height:2.5px;background:var(--ivory);transform-origin:0 50%;transform:scaleX(0)"></div></div>`;
      return { r, ring: r.querySelector(".ring"), fill: r.querySelector(".fill"), ck: r.querySelector(".ck"), tx: r.querySelector(".tx"), st: r.querySelector(".st") };
    });
    rows[rows.length - 1].r.style.borderBottom = "none";
    return { card, rows, cnt: card.querySelector(".cnt"), bar: card.querySelector(".bar") };
  },
  frame(k, L, s) {
    const lt = k.lt, ea = k.inn(0.3, oExpo), ex = k.out(0.2, iCubic);
    const sp = spring(lt - 0.01, 0.72, 15);
    fx(s.card, Math.min(clamp(lt / 0.12), 1 - ex), (1 - clamp(sp * 1.3)) * 10 + ex * 10,
      `translateY(${((1 - sp) * 140 + ex * 70 - 14 * ioSine(clamp(lt / k.d))).toFixed(1)}px) scale(${(0.96 + 0.04 * ea - 0.03 * ex).toFixed(4)})`);
    const T0 = 0.24, DT = 0.14;
    let done = 0;
    s.rows.forEach((r, i) => {
      // rows cascade in
      const ri = spring(lt - 0.06 - i * 0.04, 0.8, 16);
      r.r.style.transform = `translateY(${((1 - ri) * 30).toFixed(1)}px)`;
      r.r.style.opacity = clamp(ri * 1.6).toFixed(3);
      const tk = lt - (T0 + i * DT);
      if (tk > 0) done = i + 1;
      const pop = tk > 0 ? spring(tk, 0.45, 22) : 0;
      r.fill.style.transform = `scale(${pop.toFixed(4)})`;
      r.ring.style.transform = `scale(${(1 + 0.25 * Math.sin(clamp(tk / 0.16) * Math.PI)).toFixed(3)})`;
      r.ring.style.opacity = (1 - clamp(tk / 0.16) * 0.6).toFixed(3);
      r.ck.setAttribute("stroke-dashoffset", (30 * (1 - oCubic(clamp((tk - 0.03) / 0.1)))).toFixed(2));
      const st = oCubic(clamp((tk - 0.05) / 0.16));
      r.st.style.transform = `scaleX(${st.toFixed(4)})`;
      r.st.style.opacity = "0.6";
      r.tx.style.color = tk > 0.05 ? `rgba(242,237,227,${lerp(1, 0.42, oCubic(clamp((tk - 0.05) / 0.2))).toFixed(3)})` : "var(--ivory)";
    });
    // ember progress follows the ticks smoothly
    const n = s.rows.length;
    let prog = 0;
    for (let i = 0; i < n; i++) prog += oExpo(clamp((lt - (T0 + i * DT)) / 0.18)) / n;
    s.bar.style.transform = `scaleX(${prog.toFixed(4)})`;
    const all = done === n && lt > T0 + (n - 1) * DT + 0.06;
    s.cnt.innerHTML = all ? `<span style="color:var(--ember)">●</span>&nbsp; ALL DONE · ${done}/${n}` : `${done}/${n}`;
    s.cnt.style.color = all ? "var(--ivory)" : "var(--muted)";
  },
});
