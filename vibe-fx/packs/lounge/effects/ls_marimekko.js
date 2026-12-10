// Marimekko: a mosaic chart whose columns of varying widths split into stacked segments, building left to right.
FX.def("ls_marimekko", {
  name: "Marimekko", cat: "data",
  desc: "A smoked-glass card builds a Marimekko mosaic chart left to right: columns of different widths slide open and split into stacked parchment, sage and walnut segments with their shares, one key segment glowing lamp amber.",
  use: "Market share, 'where the time / money goes' breakdowns and any two-level split where both the size of each group and its mix matter.",
  needs: [],
  params: {
    title: "Where the <i>evening</i> goes",
    cols: [["Lounge", 0.36, [0.30, 0.46, 0.24]], ["Kitchen", 0.26, [0.52, 0.28, 0.20]], ["Study", 0.22, [0.22, 0.20, 0.58]], ["Garden", 0.16, [0.40, 0.35, 0.25]]],
    series: ["Talk", "Read", "Rest"], key: [0, 1],
  },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -19], ["pv-tick", 0.18, -22, -0.5], ["pv-tick2", 0.3, -22, -0.15], ["pv-tick", 0.42, -22, 0.15], ["pv-tick2", 0.54, -22, 0.5], ["pv-glow", 0.66, -22], ["pv-whip", 1.04, -20]],
  setup(L) {
    const P = this.params;
    const w = el("div", "abs", L.OV);
    w.style.cssText = "left:100px;top:1060px;width:860px;height:436px;";
    const COL = ["#F6EEDF", "#B4C29C", "#6F8160"], TXT = ["#2B2219", "#2B2219", "#F6EEDF"];
    w.innerHTML = `
      <div class="glass" style="position:absolute;inset:0;border-radius:32px;background:rgba(26,19,13,.66)"></div>
      <div style="position:absolute;left:40px;top:30px;font:500 20px var(--mono);letter-spacing:.2em;color:var(--muted)">SHARE OF TIME · BY ROOM</div>
      <div style="position:absolute;left:40px;top:60px;font:400 48px/1.1 var(--serif);color:var(--ivory);white-space:nowrap">${P.title}</div>
      <div style="position:absolute;right:40px;top:34px;display:flex;gap:18px;font:500 18px var(--mono);letter-spacing:.14em;color:var(--bone)">
        ${P.series.map((n, i) => `<span style="display:flex;align-items:center;gap:8px"><i style="width:12px;height:12px;border-radius:3px;background:${COL[i]}"></i>${n.toUpperCase()}</span>`).join("")}</div>
      <div class="ch" style="position:absolute;left:40px;top:136px;width:780px;height:224px"></div>
      <div class="lb" style="position:absolute;left:40px;top:372px;width:780px;height:30px"></div>`;
    const ch = w.querySelector(".ch"), lb = w.querySelector(".lb");
    const GAP = 6, TW = 780 - GAP * (P.cols.length - 1);
    let x = 0; const cols = P.cols.map(([name, wf, segs], ci) => {
      const cw = TW * wf, c = el("div", "abs", ch); c.style.cssText = `left:${x.toFixed(1)}px;top:0;width:${cw.toFixed(1)}px;height:224px;`;
      let yb = 224; const S = segs.map((f, si) => { const h = 224 * f - (si < segs.length - 1 ? 0 : 0);
        const key = P.key[0] === ci && P.key[1] === si;
        const sg = el("div", "abs", c);
        sg.style.cssText = `left:0;top:${(yb - h).toFixed(1)}px;width:${cw.toFixed(1)}px;height:${(h - 3).toFixed(1)}px;border-radius:6px;transform-origin:50% 100%;
          background:${key ? "linear-gradient(180deg,#FFB061,#FF9A3C)" : COL[si]};${key ? "box-shadow:0 0 30px rgba(255,154,60,.45);" : ""}
          display:flex;align-items:flex-end;justify-content:flex-start;padding:0 0 10px 12px;font:${key ? "500 22px" : "500 18px"} var(--mono);color:${key ? "#2B2219" : TXT[si]};`;
        sg.textContent = Math.round(f * 100) + "%";
        yb -= h; return sg; });
      const l = el("div", "abs", lb, name.toUpperCase());
      l.style.cssText = `left:${x.toFixed(1)}px;top:0;width:${cw.toFixed(1)}px;font:500 18px var(--mono);letter-spacing:.14em;color:var(--bone);white-space:nowrap`;
      l.innerHTML = `${name.toUpperCase()} <span style="color:var(--faint)">${Math.round(wf * 100)}%</span>`;
      x += cw + GAP; return { c, S, l, cw };
    });
    return { w, cols };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const ex = clamp((lt - (d - 0.2)) / 0.2), exE = iCubic(ex);
    const cin = spring(lt, 0.72, 14);
    fx(s.w, clamp(cin * 1.5) * (1 - exE), exE * 6, `translateY(${((1 - cin) * 120 + exE * 60).toFixed(1)}px) scale(${(0.96 + 0.04 * cin).toFixed(3)})`);
    s.cols.forEach((c, ci) => {
      const t0 = 0.16 + ci * 0.12;
      const wo = oExpo(clamp((lt - t0) / 0.24));
      c.c.style.clipPath = `inset(-40px ${((1 - wo) * 100).toFixed(1)}% -10px 0)`;
      c.S.forEach((sg, si) => { const g = spring(lt - t0 - 0.03 - si * 0.05, 0.62, 18);
        sg.style.transform = `scaleY(${Math.max(0, g).toFixed(4)})`; sg.style.opacity = clamp(g * 3).toFixed(3); });
      const la = clamp((lt - t0 - 0.1) / 0.14);
      c.l.style.opacity = la.toFixed(3); c.l.style.transform = `translateY(${((1 - oCubic(la)) * 8).toFixed(1)}px)`;
    });
  },
});
