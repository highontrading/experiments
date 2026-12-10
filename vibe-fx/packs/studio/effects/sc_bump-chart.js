// Bump Chart: a frosted card with a five-week ranking; four slate lines weave while the copper line climbs from 5th to N°1.
FX.def("sc_bump-chart", {
  name: "Bump Chart", cat: "data",
  desc: "A frosted ranking card springs in beside him; five lines weave across five weeks, crossing over each other, while the copper line climbs from fifth place to N°1 and lands with a ring and a label.",
  use: "Climbing the charts, beating competitors, 'from last to first' growth stories and leaderboards.",
  needs: [],
  params: { title: "Top woods", winner: "Walnut", weeks: 5 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-glass", 0.0, -19, -0.4], ["pv-tick", 0.2, -25, -0.5], ["pv-tick2", 0.34, -25, -0.4], ["pv-tick", 0.48, -25, -0.3], ["pv-riser", 0.36, -24, -0.3], ["pv-pop2", 0.68, -16, -0.3], ["pv-chime", 0.72, -20, -0.3], ["pv-whip", 1.0, -21, -0.3]],
  setup(L) {
    const P = this.params;
    const X0 = 92, DX = 76, Y0 = 196, DY = 64;
    const R = [
      { r: [1, 1, 2, 1, 2], c: "#27323C", w: 5, n: "Oak" },
      { r: [2, 3, 1, 3, 3], c: "#4F6170", w: 5, n: "Ash" },
      { r: [3, 2, 4, 4, 4], c: "#7E92A0", w: 5, n: "Teak" },
      { r: [4, 5, 5, 5, 5], c: "#A3B4BF", w: 5, n: "Maple" },
      { r: [5, 4, 3, 2, 1], c: "#B8703F", w: 9, n: P.winner, hero: true },
    ];
    const px = (i) => X0 + i * DX, py = (r) => Y0 + (r - 1) * DY;
    const path = (rs) => rs.map((r, i) => i === 0 ? `M${px(0)} ${py(r)}` : `C${px(i - 1) + DX * 0.5} ${py(rs[i - 1])} ${px(i) - DX * 0.5} ${py(r)} ${px(i)} ${py(r)}`).join(" ");
    const cd = el("div", "abs", L.OV);
    cd.style.cssText = "left:60px;top:392px;width:436px;height:566px;border-radius:30px;background:rgba(248,250,251,.78);border:1px solid rgba(255,255,255,.9);backdrop-filter:blur(26px) saturate(1.15);-webkit-backdrop-filter:blur(26px) saturate(1.15);box-shadow:0 34px 80px rgba(38,56,70,.26),0 8px 22px rgba(38,56,70,.14),inset 0 1px 0 #fff;transform-origin:0 0";
    let svg = `<svg width="436" height="566" viewBox="0 0 436 566" style="position:absolute;left:0;top:0;overflow:visible">`;
    for (let i = 0; i < 5; i++) svg += `<line class="gv" x1="${px(i)}" y1="${Y0 - 30}" x2="${px(i)}" y2="${py(5) + 30}" stroke="rgba(18,24,32,.09)" stroke-width="1.5"/>`;
    R.forEach((l, j) => {
      svg += `<path class="hl" d="${path(l.r)}" fill="none" stroke="rgba(246,248,249,.95)" stroke-width="${l.w + 7}" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1"/>`;
      svg += `<path class="ln" d="${path(l.r)}" fill="none" stroke="${l.c}" stroke-width="${l.w}" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1"/>`;
      l.r.forEach((r, i) => { svg += `<circle class="nd" data-l="${j}" data-i="${i}" cx="${px(i)}" cy="${py(r)}" r="${l.hero ? 10 : 7}" fill="#F8FAFB" stroke="${l.c}" stroke-width="${l.hero ? 4.5 : 3.5}" style="transform-box:fill-box;transform-origin:center"/>`; });
    });
    svg += `<circle class="ring" cx="${px(4)}" cy="${py(1)}" r="10" fill="none" stroke="#B8703F" stroke-width="2.5" style="transform-box:fill-box;transform-origin:center"/></svg>`;
    cd.innerHTML = svg + `
      <div style="position:absolute;left:30px;top:26px;display:flex;align-items:baseline;justify-content:space-between;width:378px">
        <span style="font:400 46px var(--serif);color:var(--ink);letter-spacing:-.01em">${P.title}</span>
        <span style="font:500 20px var(--mono);letter-spacing:.16em;color:var(--slate)">RANK · 5 WK</span></div>
      ${[1, 2, 3, 4, 5].map(r => `<div class="rk" style="position:absolute;left:30px;top:${py(r) - 13}px;font:600 22px var(--mono);color:${r === 1 ? "var(--ink)" : "var(--steel)"}">0${r}</div>`).join("")}
      ${[0, 1, 2, 3, 4].map(i => `<div style="position:absolute;left:${px(i) - 30}px;width:60px;text-align:center;top:${py(5) + 46}px;font:500 20px var(--mono);letter-spacing:.1em;color:var(--slate)">W${i + 1}</div>`).join("")}
      <div class="tg" style="position:absolute;left:${px(4) - 150}px;top:${py(1) - 74}px;display:flex;align-items:center;gap:10px;padding:8px 16px;border-radius:999px;background:#1B232C;color:var(--ivory);font:600 22px var(--sans);white-space:nowrap;box-shadow:0 10px 24px rgba(38,56,70,.3)">
        <span style="font:500 20px var(--mono);letter-spacing:.12em;color:rgba(245,247,246,.7)">N°1</span><span style="font:italic 400 30px var(--serif)">${P.winner}</span></div>`;
    const q = (c) => [...cd.querySelectorAll(c)];
    return { cd, R, ln: q(".ln"), hl: q(".hl"), nd: q(".nd"), ring: cd.querySelector(".ring"), tg: cd.querySelector(".tg"), rk: q(".rk"), gv: q(".gv") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const pin = spring(lt, 0.8, 15), pout = iCubic(clamp((lt - (d - 0.18)) / 0.18));
    fx(s.cd, clamp(lt / 0.1) * (1 - pout), (1 - clamp(lt / 0.12)) * 5 + pout * 5,
      `translate(${(-30 * (1 - pin)).toFixed(1)}px,${(26 * (1 - pin) - 24 * pout).toFixed(1)}px) scale(${(0.95 + 0.05 * pin).toFixed(4)})`);
    s.gv.forEach((g, i) => g.setAttribute("opacity", oCubic(clamp((lt - 0.06 - i * 0.03) / 0.18)).toFixed(3)));
    s.rk.forEach((r, i) => r.style.opacity = oCubic(clamp((lt - 0.08 - i * 0.025) / 0.15)).toFixed(3));
    // lines draw left to right; the hero line runs a touch behind so it visibly overtakes
    const draw = (j) => ioCubic(clamp((lt - (s.R[j].hero ? 0.2 : 0.14 + j * 0.02)) / (s.R[j].hero ? 0.5 : 0.46)));
    s.ln.forEach((p, j) => { const v = draw(j); p.setAttribute("stroke-dashoffset", (1 - v).toFixed(4)); s.hl[j].setAttribute("stroke-dashoffset", (1 - v).toFixed(4)); });
    s.nd.forEach(n => {
      const j = +n.dataset.l, i = +n.dataset.i, reach = draw(j) * 4 - i + 0.2;   // node pops when the line arrives
      const a = clamp(reach / 0.25 + 0.2);
      const sc = reach < 0 ? 0 : oBack(clamp(reach / 0.35 + 0.2), 2.2);
      n.setAttribute("opacity", a.toFixed(3)); n.style.transform = `scale(${sc.toFixed(3)})`;
    });
    const land = clamp((lt - 0.7) / 0.4);
    s.ring.setAttribute("opacity", land > 0 && land < 1 ? (1 - land).toFixed(3) : "0");
    s.ring.style.transform = `scale(${(1 + 3.2 * oCubic(land)).toFixed(3)})`;
    const tg = spring(lt - 0.7, 0.6, 18);
    fx(s.tg, clamp((lt - 0.7) / 0.06), 0, `translateY(${((1 - tg) * 16).toFixed(1)}px) scale(${(0.85 + 0.15 * tg).toFixed(3)})`);
    s.tg.style.transformOrigin = "100% 100%";
  },
});
