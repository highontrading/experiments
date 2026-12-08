// Slope Chart: a cream card with a two-point 2025 -> 2026 slope chart; muted claret lines draw, then one ember line climbs past them all.
FX.def("pk_slope-chart", {
  name: "Slope Chart", cat: "data",
  desc: "A cream data card rises and draws an editorial two-point slope chart from 2025 to 2026: quiet claret lines settle first, then a single ember line climbs steeply past them all while its percentage counts up.",
  use: "Before/after growth, year-on-year results, 'this one metric changed everything' moments.",
  needs: [],
  params: { title: "Engagement, <i>year on year</i>", unit: "PER POST · INDEX", a: "2025", b: "2026",
    series: [["Reach", 78, 66], ["Likes", 52, 54], ["Shares", 34, 24], ["Saves", 16, 88]] },
  pre: 0.02, post: 0.12,
  sfx: [["pv-whoosh", 0.0, -19], ["pv-pop2", 0.06, -20], ["pv-tick", 0.22, -24, -0.4], ["pv-tick", 0.28, -24, 0], ["pv-tick", 0.34, -24, 0.4], ["pv-riser", 0.44, -22], ["pv-chime", 0.76, -16, 0.3], ["pv-reverse", 1.0, -22]],
  setup(L) {
    const P = this.params;
    const CW = 840, CH = 404;
    const wrap = el("div", "abs", L.OV);
    wrap.style.cssText = `left:120px;top:1126px;width:${CW}px;height:${CH}px;`;
    const card = el("div", "abs card", wrap);
    card.style.cssText += ";inset:0;border-radius:32px;overflow:hidden;";
    const X0 = 226, X1 = 540, Y0 = 134, Y1 = 338;   // plot box (card px)
    const yv = (v) => Y1 - (v / 100) * (Y1 - Y0);
    const n = P.series.length;
    let lines = "", dots = "", lbl = "";
    P.series.forEach(([nm, a, b], i) => {
      const hot = i === n - 1;
      const col = hot ? "#FF5A1F" : "rgba(142,36,64,.42)";
      if (hot) lines += `<path class="area" d="M${X0} ${yv(a)} L${X1} ${yv(b)} L${X1} ${Y1} L${X0} ${Y1} Z" fill="url(#pkScA)" opacity="0"/>`;
      lines += `<line class="ln" x1="${X0}" y1="${yv(a)}" x2="${X1}" y2="${yv(b)}" stroke="${col}" stroke-width="${hot ? 6 : 3.5}" stroke-linecap="round" pathLength="1" stroke-dasharray="0 1"/>`;
      dots += `<circle class="d0" cx="${X0}" cy="${yv(a)}" r="${hot ? 9 : 7}" fill="${hot ? "#FF5A1F" : "#FFFBF7"}" stroke="${hot ? "#FFFBF7" : "rgba(142,36,64,.6)"}" stroke-width="3"/>`;
      dots += `<circle class="d1" cx="${X1}" cy="${yv(b)}" r="${hot ? 11 : 7}" fill="${hot ? "#FF5A1F" : "#FFFBF7"}" stroke="${hot ? "#FFFBF7" : "rgba(142,36,64,.6)"}" stroke-width="3"/>`;
      lbl += `<div class="lv" style="position:absolute;right:${CW - X0 + 26}px;top:${yv(a) - 15}px;font:500 22px var(--mono);letter-spacing:.06em;color:${hot ? "var(--ink)" : "var(--muted)"};white-space:nowrap">${hot ? "<b>" : ""}${nm.toUpperCase()} ${a}${hot ? "</b>" : ""}</div>`;
      lbl += `<div class="rv" style="position:absolute;left:${X1 + 28}px;top:${yv(b) - (hot ? 26 : 15)}px;white-space:nowrap;${hot ? "font:700 40px var(--sans);color:var(--ink);letter-spacing:-.01em" : "font:500 22px var(--mono);letter-spacing:.06em;color:var(--muted)"}">${hot ? `<span class="cnt">0</span><span style="font:500 22px var(--mono);letter-spacing:.1em;color:var(--wine);margin-left:12px">${nm.toUpperCase()}</span>` : `${b}`}</div>`;
    });
    card.innerHTML = `
      <div style="position:absolute;left:44px;top:34px;font:400 46px/1 var(--serif);color:var(--ink);letter-spacing:-.01em;white-space:nowrap">${P.title.replace("<i>", '<i style="color:var(--wine)">')}</div>
      <div style="position:absolute;right:44px;top:46px;font:500 20px var(--mono);letter-spacing:.2em;color:var(--muted)">${P.unit}</div>
      <div style="position:absolute;left:44px;right:44px;top:100px;height:1px;background:var(--hair)"></div>
      <svg width="${CW}" height="${CH}" style="position:absolute;inset:0;overflow:visible">
        <defs><linearGradient id="pkScA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,90,31,.20)"/><stop offset="1" stop-color="rgba(255,90,31,0)"/></linearGradient></defs>
        <line class="ax" x1="${X0}" y1="${Y0 - 14}" x2="${X0}" y2="${Y1 + 10}" stroke="rgba(42,11,20,.22)" stroke-width="2" pathLength="1" stroke-dasharray="0 1"/>
        <line class="ax" x1="${X1}" y1="${Y0 - 14}" x2="${X1}" y2="${Y1 + 10}" stroke="rgba(42,11,20,.22)" stroke-width="2" pathLength="1" stroke-dasharray="0 1"/>
        ${lines}${dots}
      </svg>
      ${lbl}
      <div class="yr" style="position:absolute;left:${X0 - 40}px;top:${Y1 + 22}px;width:80px;text-align:center;font:700 22px var(--mono);letter-spacing:.14em;color:var(--ink)">${P.a}</div>
      <div class="yr" style="position:absolute;left:${X1 - 40}px;top:${Y1 + 22}px;width:80px;text-align:center;font:700 22px var(--mono);letter-spacing:.14em;color:var(--ink)">${P.b}</div>`;
    const q = (c) => [...card.querySelectorAll(c)];
    return { wrap, ln: q(".ln"), d0: q(".d0"), d1: q(".d1"), lv: q(".lv"), rv: q(".rv"), ax: q(".ax"), yr: q(".yr"), area: card.querySelector(".area"), cnt: card.querySelector(".cnt"), n, P };
  },
  frame(k, L, s) {
    const lt = k.lt, ex = k.out(0.2, iCubic);
    const sp = spring(lt, 0.72, 14);
    fx(s.wrap, clamp(lt / 0.1) * (1 - ex), (1 - clamp(sp * 1.4)) * 8 + ex * 6,
      `translateY(${((1 - sp) * 160 + ex * 120).toFixed(1)}px) scale(${(0.95 + 0.05 * sp).toFixed(4)})`);
    const axp = oCubic(clamp((lt - 0.1) / 0.25));
    s.ax.forEach(a => a.setAttribute("stroke-dasharray", `${axp.toFixed(4)} 1`));
    s.yr.forEach(y => { y.style.opacity = axp.toFixed(3); });
    for (let i = 0; i < s.n; i++) {
      const hot = i === s.n - 1;
      const st = hot ? 0.46 : 0.2 + i * 0.06, dur = hot ? 0.34 : 0.26;
      const p = hot ? ioCubic(clamp((lt - st) / dur)) : oCubic(clamp((lt - st) / dur));
      s.ln[i].setAttribute("stroke-dasharray", `${p.toFixed(4)} 1`);
      const a0 = spring(lt - st + 0.04, 0.5, 20), a1 = spring(lt - st - dur + 0.04, 0.5, 20);
      s.d0[i].setAttribute("r", (Math.max(0, a0) * (hot ? 9 : 7)).toFixed(2));
      s.d1[i].setAttribute("r", (Math.max(0, a1) * (hot ? 11 : 7)).toFixed(2));
      s.lv[i].style.opacity = oCubic(clamp((lt - st) / 0.2)).toFixed(3);
      const rp = clamp((lt - st - dur * 0.7) / 0.2);
      fx(s.rv[i], oCubic(rp), 0, `translateX(${((1 - oExpo(rp)) * -16).toFixed(1)}px)`);
      if (hot) {
        s.area.setAttribute("opacity", (p * 1).toFixed(3));
        const [, a, b] = s.P.series[i];
        const pct = Math.round(((b - a) / a) * 100 * oCubic(clamp((lt - st - 0.1) / 0.4)));
        txt(s.cnt, `+${pct}%`);
        // end-dot pulse during the hold
        const pu = clamp((lt - st - dur) / 0.4);
        s.d1[i].setAttribute("stroke-width", (3 + 5 * Math.sin(pu * Math.PI)).toFixed(2));
      }
    }
  },
});
