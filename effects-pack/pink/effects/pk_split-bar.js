// Split Bar: a single wine bar sweeps across a cream card, then splits into a 100%-stacked bar of labelled segments
// whose values count up; the smallest slice is the ember one.
FX.def("pk_split-bar", {
  name: "Split Bar", cat: "data",
  desc: "On a cream card over his legs a solid wine bar sweeps across, then cracks into a 100%-stacked bar: the segments pull apart, take on claret, rose and ember, and their percentages count up above hairline leaders.",
  use: "Any breakdown of a whole: budgets, time spent, outfit cost, audience split, 'where it goes' explainers.",
  needs: [],
  params: { kicker: "The fit · cost split", title: "Where the <i>money</i> went", data: "Sneakers:41,Trousers:30,Shades:21,Tee:8" },
  pre: 0.04, post: 0.12,
  sfx: [["pv-swipe", 0.0, -18], ["pv-riser", 0.08, -26], ["pv-thump", 0.4, -16], ["pv-tick", 0.48, -24, -0.5], ["pv-tick", 0.54, -24, -0.1], ["pv-tick", 0.6, -24, 0.3], ["pv-pop", 0.68, -20, 0.6], ["pv-whoosh", 1.0, -22]],
  setup(L) {
    const P = this.params;
    const data = P.data.split(",").map(x => { const [n, v] = x.split(":"); return { n, v: +v }; });
    const cols = ["#6E1A31", "#8E2440", "#C9707F", "#FF5A1F"];
    const CX = 72, CY = 1128, CW = 936, CH = 446, BX = 44, BY = 196, BW = CW - 88, BH = 88;
    const card = el("div", "abs card", L.OV);
    card.style.cssText += `;left:${CX}px;top:${CY}px;width:${CW}px;height:${CH}px;border-radius:34px;overflow:hidden;`;
    card.innerHTML = `<div style="position:absolute;left:44px;right:44px;top:38px;display:flex;justify-content:space-between;align-items:center">
        <div style="font:700 21px var(--mono);letter-spacing:.24em;text-transform:uppercase;color:var(--wine)"><span class="dot" style="width:9px;height:9px;margin-right:14px;vertical-align:3px;background:var(--wine);box-shadow:none"></span>${P.kicker}</div>
        <div style="font:500 21px var(--mono);letter-spacing:.2em;color:var(--muted)">100%</div></div>
      <div style="position:absolute;left:44px;top:80px;font:400 70px/1 var(--serif);color:var(--ink);letter-spacing:-.01em;white-space:nowrap">${P.title.replace("<i>", '<i style="color:var(--wine)">')}</div>
      <div class="track" style="position:absolute;left:${BX}px;top:${BY}px;width:${BW}px;height:${BH}px;border-radius:22px;background:rgba(110,26,49,.07);box-shadow:inset 0 1px 3px rgba(110,26,49,.1)"></div>`;
    const track = card.querySelector(".track");
    const segs = data.map((d, i) => {
      const s = el("div", "abs", track);
      s.style.cssText = `top:0;height:${BH}px;background:${cols[i]};box-shadow:inset 0 2px 0 rgba(255,255,255,.18), inset 0 -10px 18px rgba(42,11,20,.12);overflow:hidden;`;
      const w = el("div", "abs", s); w.style.cssText = `inset:0;background:#6E1A31;`;   // merged (wine) skin, fades on split
      const lab = el("div", "abs", card);
      lab.style.cssText = `top:${BY + BH + 16}px;white-space:nowrap;`;
      lab.innerHTML = `<div style="width:2px;height:22px;background:${i === 3 ? "var(--ember)" : "var(--faint)"};margin-bottom:8px"></div>
        <div class="v" style="font:800 46px/1 var(--sans);letter-spacing:-.02em;color:${i === 3 ? "var(--ember)" : "var(--ink)"}">0%</div>
        <div style="font:500 20px var(--mono);letter-spacing:.16em;text-transform:uppercase;color:var(--muted);margin-top:8px">${d.n}</div>`;
      return { s, w, lab, v: lab.querySelector(".v"), d };
    });
    const shine = el("div", "abs", track);
    shine.style.cssText = `top:0;left:0;width:160px;height:${BH}px;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.35),rgba(255,255,255,0));`;
    return { card, track, segs, shine, BW, BX };
  },
  frame(k, L, s) {
    const lt = k.lt, ex = k.out(0.2, iCubic);
    const sp = spring(lt, 0.78, 13);
    fx(s.card, clamp(lt / 0.08) * (1 - clamp((ex - 0.5) / 0.5)), ex * 4, `translateY(${((1 - sp) * 220 + ex * 260).toFixed(1)}px) scale(${(0.96 + 0.04 * sp).toFixed(4)})`);
    const fill = ioQuint(clamp((lt - 0.1) / 0.32));
    const split = oBack(clamp((lt - 0.42) / 0.24), 1.4);
    const n = s.segs.length, gap = 12 * split, avail = s.BW - gap * (n - 1), fx0 = fill * s.BW;
    let x = 0;
    s.segs.forEach((g, i) => {
      const w = avail * g.d.v / 100;
      const vis = clamp(fx0 - x, 0, w);
      const rad = 22 * clamp(split * 1.4);
      const rl = i === 0 ? 22 : rad, rr = i === n - 1 ? 22 : rad;
      g.s.style.left = `${x.toFixed(2)}px`; g.s.style.width = `${vis.toFixed(2)}px`;
      g.s.style.borderRadius = `${rl.toFixed(1)}px ${(vis >= w - 0.5 ? rr : 0).toFixed(1)}px ${(vis >= w - 0.5 ? rr : 0).toFixed(1)}px ${rl.toFixed(1)}px`;
      const lift = i === n - 1 ? Math.sin(clamp((lt - 0.66) / 0.24) * Math.PI) * 0.12 : 0;
      g.s.style.transform = `scaleY(${(1 + lift).toFixed(3)})`;
      g.w.style.opacity = (1 - clamp(split * 1.2)).toFixed(3);
      const lp = oCubic(clamp((lt - 0.46 - i * 0.06) / 0.22)), le = 0;
      fx(g.lab, lp * (1 - le), (1 - lp) * 4, `translateY(${((1 - lp) * 18).toFixed(1)}px)`);
      g.lab.style.left = `${(s.BX + x + 2).toFixed(1)}px`;
      const cnt = ioCubic(clamp((lt - 0.48 - i * 0.05) / 0.36));
      txt(g.v, `${Math.round(g.d.v * cnt)}%`);
      x += w + gap;
    });
    s.shine.style.transform = `translateX(${(fx0 - 160).toFixed(1)}px)`;
    s.shine.style.opacity = (fill > 0.02 && split < 0.05 ? 1 : 0).toFixed(2);
  },
});
