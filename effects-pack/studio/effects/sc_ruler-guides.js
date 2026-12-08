// Ruler Guides: design-app rulers slide in along the top and left edges; a cursor drags two guides out of the top ruler to
// his eye line and the seat line, each with its pixel value, and the gap between them is measured.
FX.def("sc_ruler-guides", {
  name: "Ruler Guides", cat: "ui",
  desc: "Frosted design-app rulers slide in along the top and left edges; a cursor drags a copper guide down to his eye line and a graphite guide to the seat line, each snapping with its pixel value, then the gap between them is measured.",
  use: "Composition, design, 'everything is intentional' or rule-of-thirds talk: show the alignment behind the shot.",
  needs: [],
  params: { eye: "EYE LINE", seat: "SEAT" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -19, -0.3], ["pv-click", 0.18, -18, -0.2], ["pv-tick", 0.44, -20, -0.2], ["pv-click", 0.46, -18, 0.1], ["pv-tick2", 0.72, -20, 0.1], ["pv-pop3", 0.78, -21, 0], ["pv-whip", 1.0, -21, 0]],
  setup(L) {
    const P = this.params;
    const RY = 352, RX = 72, T = 40;
    const rl = "position:absolute;background:rgba(248,250,251,.86);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);box-shadow:0 10px 26px rgba(38,56,70,.18);";
    const top = el("div", "abs", L.OV); top.style.cssText = `${rl}left:${RX}px;top:${RY}px;width:${1008 - RX}px;height:${T}px;border-radius:0 12px 12px 0;border-bottom:1px solid rgba(18,24,32,.25)`;
    const lef = el("div", "abs", L.OV); lef.style.cssText = `${rl}left:${RX}px;top:${RY}px;width:${T}px;height:${1580 - RY}px;border-radius:0 0 12px 12px;border-right:1px solid rgba(18,24,32,.25)`;
    let th = `<svg width="${1008 - RX}" height="${T}" style="position:absolute;left:0;top:0">`;
    for (let x = 0; x <= 1000; x += 10) { const X = x - RX; if (X < T || X > 1008 - RX) continue; const h = x % 100 === 0 ? 16 : x % 50 === 0 ? 10 : 6;
      th += `<line x1="${X + .5}" y1="${T}" x2="${X + .5}" y2="${T - h}" stroke="rgba(18,24,32,.6)" stroke-width="1"/>`;
      if (x % 100 === 0 && x < 1000) th += `<text x="${X + 4}" y="17" font-family="Mono" font-size="15" fill="#27323C">${x}</text>`; }
    top.innerHTML = th + "</svg>";
    let lh = `<svg width="${T}" height="${1580 - RY}" style="position:absolute;left:0;top:0">`;
    for (let y = 400; y <= 1580; y += 10) { const Y = y - RY; const h = y % 100 === 0 ? 16 : y % 50 === 0 ? 10 : 6;
      lh += `<line x1="${T}" y1="${Y + .5}" x2="${T - h}" y2="${Y + .5}" stroke="rgba(18,24,32,.6)" stroke-width="1"/>`;
      if (y % 100 === 0) lh += `<text transform="translate(16 ${Y + 4}) rotate(-90)" font-family="Mono" font-size="15" fill="#27323C">${y}</text>`; }
    lef.innerHTML = lh + "</svg>";
    const guide = (col, lab) => { const g = el("div", "abs", L.OV);
      g.style.cssText = "left:0;top:0;width:1080px;height:0";
      g.innerHTML = `<div style="position:absolute;left:${RX + T}px;width:${1008 - RX - T}px;top:-1px;height:2px;background:${col}"></div>
        <div class="tg" style="position:absolute;left:${RX + T + 18}px;top:-48px;display:flex;align-items:center;gap:10px;padding:8px 14px;border-radius:10px;background:${col};color:#F5F7F6;font:600 20px var(--mono);letter-spacing:.1em;white-space:nowrap;box-shadow:0 8px 20px rgba(38,56,70,.25)"><span class="v"></span><span style="opacity:.75">${lab}</span></div>
        <div style="position:absolute;left:${RX + T - 7}px;top:-7px;width:14px;height:14px;border-radius:3px;background:${col};transform:rotate(45deg)"></div>`;
      return g; };
    const g1 = guide("#B8703F", P.eye), g2 = guide("#1B232C", P.seat);
    const cur = el("div", "abs", L.OV);
    cur.style.cssText = "left:0;top:0;width:44px;height:52px;filter:drop-shadow(0 8px 12px rgba(38,56,70,.35))";
    cur.innerHTML = `<svg width="44" height="52" viewBox="0 0 44 52"><path d="M6 4 L6 40 L15 31.5 L21.5 46 L28 43 L21.6 29 L34 29 Z" fill="#121820" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>`;
    const dm = el("div", "abs", L.OV);
    dm.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    dm.innerHTML = `<svg width="1080" height="1920" style="position:absolute;left:0;top:0"><path class="dl" fill="none" stroke="#27323C" stroke-width="2" stroke-linecap="round"/></svg>
      <div class="dv" style="position:absolute;left:0;top:0;padding:8px 14px;border-radius:999px;background:rgba(248,250,251,.92);box-shadow:0 8px 20px rgba(38,56,70,.2);font:600 22px var(--mono);letter-spacing:.06em;color:var(--ink);white-space:nowrap"></div>`;
    return { RY, RX, T, top, lef, g1, g2, v1: g1.querySelector(".v"), v2: g2.querySelector(".v"), t1: g1.querySelector(".tg"), t2: g2.querySelector(".tg"), cur, dm, dl: dm.querySelector(".dl"), dv: dm.querySelector(".dv") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const rin = oExpo(clamp(lt / 0.26)), rout = iCubic(clamp((lt - (d - 0.16)) / 0.16));
    fx(s.top, 1, 0, `translateY(${((1 - rin) * -60 - rout * 60).toFixed(1)}px)`); s.top.style.opacity = (clamp(lt / 0.08) * (1 - rout)).toFixed(3);
    fx(s.lef, 1, 0, `translateX(${((1 - rin) * -60 - rout * 60).toFixed(1)}px)`); s.lef.style.opacity = (clamp(lt / 0.08) * (1 - rout)).toFixed(3);
    const EYE = 628, SEAT = 1200, Y0 = s.RY + s.T;
    // guide drags: ease to target with a soft magnetic snap
    const drag = (t0, dur, to) => { const p = clamp((lt - t0) / dur); const e = p < 1 ? ioCubic(p) : 1; const snap = p >= 1 ? 0 : 0; return [lerp(Y0, to, e) + snap, p]; };
    const [y1, p1] = drag(0.16, 0.3, EYE), [y2, p2] = drag(0.46, 0.28, SEAT);
    const a1 = (lt > 0.16 ? 1 : 0) * (1 - rout), a2 = (lt > 0.46 ? 1 : 0) * (1 - rout);
    fx(s.g1, a1, 0, `translateY(${y1.toFixed(1)}px)`); fx(s.g2, a2, 0, `translateY(${y2.toFixed(1)}px)`);
    txt(s.v1, `Y ${Math.round(y1)}`); txt(s.v2, `Y ${Math.round(y2)}`);
    const pop = (p) => p >= 1 ? 1 + 0.12 * Math.exp(-(lt) * 0) * 0 : 1;
    // cursor: grabs guide 1, then guide 2, then leaves
    let cx, cy;
    const GX = 610;
    if (lt < 0.46) { const a = ioCubic(clamp((lt - 0.04) / 0.12)); cx = lerp(760, GX, a); cy = lt < 0.16 ? lerp(520, Y0 + 4, a) : y1; }
    else if (lt < 0.76) { const a = ioCubic(clamp((lt - 0.44) / 0.06)); cx = lerp(GX, GX + 80, a); cy = lt < 0.5 ? lerp(y1, Y0 + 4, a) : y2; if (lt >= 0.46) cy = y2; }
    else { const a = ioCubic(clamp((lt - 0.76) / 0.2)); cx = lerp(GX + 80, 980, a); cy = lerp(SEAT, SEAT + 120, a); }
    if (lt >= 0.46 && lt < 0.76) cx = GX + 80;
    fx(s.cur, clamp((lt - 0.04) / 0.08) * (1 - clamp((lt - 0.86) / 0.1)), 0, `translate(${(cx - 6).toFixed(1)}px,${(cy - 4).toFixed(1)}px)`);
    // value tags pop when the guide lands
    const tg = (p) => p >= 1 ? 1 : 0.92;
    s.t1.style.transform = `scale(${(p1 >= 1 ? 1 + 0.1 * Math.exp(-(lt - 0.46) * 18) : 1).toFixed(3)})`;
    s.t2.style.transform = `scale(${(p2 >= 1 ? 1 + 0.1 * Math.exp(-(lt - 0.74) * 18) : 1).toFixed(3)})`;
    // measure the gap
    const m = oExpo(clamp((lt - 0.74) / 0.26)) * (1 - rout);
    const MX = 912, ya = EYE + 10, yb = lerp(ya, SEAT - 10, m);
    s.dm.style.opacity = (m > 0.001 ? 1 : 0) * (1 - rout) + "";
    s.dl.setAttribute("d", `M${MX - 12} ${EYE + 4}H${MX + 12}M${MX} ${ya}V${yb.toFixed(1)}` + (m > 0.9 ? `M${MX - 12} ${SEAT - 4}H${MX + 12}` : ""));
    txt(s.dv, `${Math.round((SEAT - EYE) * m)} px`);
    fx(s.dv, clamp((lt - 0.8) / 0.12) * (1 - rout), 0, `translate(${MX - 18}px,${(EYE + 40).toFixed(1)}px) translateX(-100%)`);
  },
});
