// Shelf Stats: the real wire shelf becomes a bar chart. Each shelf row gets a hairline label and a brass bar laid
// along its front wire, measuring that row's share and counting up in place.
FX.def("cs_shelf-stats", {
  name: "Shelf Stats", cat: "data",
  desc: "The wire shelf behind him turns into a chart: each row gets a smoked-glass label and a brass bar that slides along its front wire, measuring its share (Design 42%, Archive 27%, Music 18%) as the numbers count up in place.",
  use: "Breakdowns of time, budget or habits ('where my week goes'), told through the room itself.",
  needs: ["cut"],
  params: { rows: "Design:42,Archive:27,Music:18" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop", 0.02, -19, 0.4], ["pv-tick", 0.12, -22, 0.4], ["pv-tick2", 0.2, -22, 0.4], ["pv-tick", 0.28, -22, 0.4], ["pv-tick2", 0.36, -22, 0.4], ["pv-click", 0.58, -20, 0.4], ["pv-swipe", 1.02, -21, 0.4]],
  setup(L) {
    const rows = this.params.rows.split(",").map(r => { const [n, v] = r.split(":"); return { n, v: +v }; });
    // shelf wires (front lips) in frame coords; row i sits above lip i
    const lips = [604, 814, 1022, 1208], tops = [412, 606, 816, 1024];
    const X0 = 676, XMAX = 1012;
    const max = Math.max(...rows.map(r => r.v));
    const items = rows.map((r, i) => {
      const box = el("div", "abs", L.IB); box.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
      const bar = el("div", "abs", box);
      const len = (XMAX - X0) * r.v / max;
      const hot = r.v === max;
      bar.style.cssText = `left:${X0}px;top:${lips[i] - 13}px;width:${len.toFixed(0)}px;height:12px;border-radius:3px;transform-origin:0 50%;
        background:${hot ? "linear-gradient(180deg,#F27A55,#E4572E 45%,#A9381A)" : "linear-gradient(180deg,#FFF0D2,#E3C08A 40%,#A97B42)"};
        box-shadow:0 6px 10px rgba(24,12,4,.55),0 1px 0 rgba(255,250,235,.6) inset;`;
      const cap = el("div", "abs", bar); cap.style.cssText = "right:-1px;top:-6px;width:3px;height:24px;border-radius:2px;background:#F4EBDD;box-shadow:0 0 8px rgba(255,230,190,.8);";
      const lead = el("div", "abs", box);
      lead.style.cssText = `left:${X0}px;top:${tops[i] + 76}px;width:1px;height:${lips[i] - tops[i] - 90}px;background:rgba(244,235,221,.55);transform-origin:50% 0;`;
      const tag = el("div", "abs", box);
      tag.style.cssText = `left:${X0 - 6}px;top:${tops[i] + 12}px;padding:10px 18px 10px 16px;border-radius:10px;background:rgba(23,17,12,.66);border:1px solid rgba(244,235,221,.2);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 14px 30px rgba(24,12,4,.45);white-space:nowrap;display:flex;align-items:baseline;gap:16px;`;
      tag.innerHTML = `<span style="font:500 21px var(--mono);letter-spacing:.2em;color:var(--muted);text-transform:uppercase">${r.n}</span><span class="n" style="font:400 46px var(--serif);line-height:1;color:${hot ? "var(--vermilion)" : "var(--cream)"}">0%</span>`;
      return { box, bar, lead, tag, n: tag.querySelector(".n"), v: r.v };
    });
    return { items };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.cut(true);
    s.items.forEach((it, i) => {
      const t0 = 0.02 + i * 0.07;
      const ti = oQuint(clamp((lt - t0) / 0.26)), bi = oExpo(clamp((lt - t0 - 0.08) / 0.5));
      const to = iCubic(clamp((lt - (d - 0.2 + i * 0.025)) / 0.14));
      const on = ti > 0 && to < 1; vis(it.box, on); if (!on) return;
      fx(it.tag, ti * (1 - to), 0, `translateY(${((1 - ti) * 18 - to * 10).toFixed(1)}px)`);
      fx(it.bar, Math.min(1, bi * 4) * (1 - to), 0, `scaleX(${(bi * (1 - to)).toFixed(4)})`);
      fx(it.lead, ti * (1 - to) * 0.8, 0, `scaleY(${oCubic(clamp((lt - t0 - 0.04) / 0.3)).toFixed(4)})`);
      txt(it.n, Math.round(it.v * bi) + "%");
    });
  },
});
