// Map Pin: a dark vector city map tilts up in 3D perspective, its streets draw on, an ember pin drops and bounces, and a location label rises.
FX.def("map-pin", {
  name: "Map Pin", cat: "data",
  desc: "A dark vector city map tilts up in 3D perspective below them, streets and the river draw themselves on, an ember pin drops in with a bounce and ripple, and a glass location label rises above it.",
  use: "Locations and travel: 'we shot this in Paris', store openings, event venues, 'where I'm from'.",
  needs: [],
  params: { place: "Maison Studio", area: "Paris", coords: "48.8625° N · 2.3622° E", street: "RUE DE TURENNE", river: "LA SEINE" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -18], ["pv-shimmer", 0.06, -24], ["pv-thump", 0.36, -13], ["pv-pop2", 0.4, -18], ["pv-pop", 0.5, -20], ["pv-whoosh", 1.0, -20]],
  setup(L) {
    const PP = this.params, esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const MW = 780, MH = 580;
    const stage = el("div", "abs", L.OV);
    stage.style.cssText = `left:0;top:0;width:1080px;height:1920px;perspective:1300px;perspective-origin:540px 900px;`;
    const plane = el("div", "abs", stage);
    plane.style.cssText = `left:${(1080 - MW) / 2}px;top:${1010}px;width:${MW}px;height:${MH}px;transform-style:preserve-3d;transform-origin:50% 60%;`;
    const card = el("div", "abs", plane);
    card.style.cssText = `left:0;top:0;width:${MW}px;height:${MH}px;border-radius:34px;overflow:hidden;background:#101012;border:1px solid rgba(242,237,227,.18);box-shadow:0 60px 120px rgba(0,0,0,.7);`;
    // streets
    const r = rng(2026);
    let paths = "";
    const line = (x1, y1, x2, y2, w, o, cls = "st") => { paths += `<path class="${cls}" pathLength="1" d="M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="rgba(242,237,227,${o})" stroke-width="${w}" fill="none" stroke-linecap="round"/>`; };
    // rotated grid of minor streets
    const ang = -0.38, ca = Math.cos(ang), sa = Math.sin(ang);
    const P = (u, v) => [MW / 2 + u * ca - v * sa, MH / 2 + u * sa + v * ca];
    for (let i = -9; i <= 9; i++) { const u = i * 62 + (r() - 0.5) * 18; const a = P(u, -700), b = P(u, 700); line(a[0], a[1], b[0], b[1], i % 4 === 0 ? 4.5 : 1.6, i % 4 === 0 ? 0.36 : 0.13); }
    for (let j = -9; j <= 9; j++) { const v = j * 74 + (r() - 0.5) * 20; const a = P(-700, v), b = P(700, v); line(a[0], a[1], b[0], b[1], j % 3 === 0 ? 4 : 1.6, j % 3 === 0 ? 0.32 : 0.12); }
    // boulevards
    line(-40, 540, 840, 60, 7, 0.5); line(60, -40, 500, 640, 6, 0.42);
    const svg = `<svg width="${MW}" height="${MH}" viewBox="0 0 ${MW} ${MH}" style="position:absolute;left:0;top:0">
      <defs><pattern id="mpG" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0 H0 V22" fill="none" stroke="rgba(242,237,227,.035)" stroke-width="1"/></pattern></defs>
      <rect width="${MW}" height="${MH}" fill="url(#mpG)"/>
      <path d="M160 300 L330 210 L410 330 L250 410 Z" fill="rgba(242,237,227,.05)"/>
      <path d="M560 520 L700 450 L760 560 L620 630 Z" fill="rgba(242,237,227,.04)"/>
      <path class="riv" pathLength="1" d="M-40 440 C 120 400, 240 520, 400 480 S 640 330, 840 370" stroke="#202024" stroke-width="54" fill="none" stroke-linecap="round"/>
      <path class="riv2" pathLength="1" d="M-40 440 C 120 400, 240 520, 400 480 S 640 330, 840 370" stroke="rgba(242,237,227,.12)" stroke-width="1.5" fill="none"/>
      ${paths}
      <text x="96" y="128" fill="rgba(242,237,227,.42)" font-family="Mono" font-size="20" letter-spacing="3" transform="rotate(-21 96 128)">${esc(PP.street)}</text>
      <text x="470" y="520" fill="rgba(242,237,227,.32)" font-family="Mono" font-size="20" letter-spacing="3" transform="rotate(-14 470 520)">${esc(PP.river)}</text>
    </svg>`;
    card.innerHTML = svg;
    // pin anchor on the plane; the pin itself stands upright out of the map
    const PX = 410, PY = 260;
    const shadow = el("div", "abs", plane);
    shadow.style.cssText = `left:${PX - 40}px;top:${PY - 14}px;width:80px;height:28px;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.75),transparent);`;
    const rings = [0, 1].map(() => { const d = el("div", "abs", plane);
      d.style.cssText = `left:${PX - 60}px;top:${PY - 60}px;width:120px;height:120px;border-radius:50%;border:2px solid #FF5A1F;`; return d; });
    const mark = el("div", "abs", plane);
    mark.style.cssText = `left:${PX - 1}px;top:${PY - 1}px;width:2px;height:2px;`;
    const pinW = el("div", "abs", L.OV);
    pinW.style.cssText = `left:0;top:0;width:0;height:0;`;
    const pin = el("div", "abs", pinW);
    pin.style.cssText = "left:-36px;top:-104px;width:72px;height:104px;transform-origin:50% 100%;";
    pin.innerHTML = `<svg width="72" height="104" viewBox="0 0 72 104" style="filter:drop-shadow(0 10px 14px rgba(0,0,0,.5))">
      <path d="M36 102 C 30 80, 4 60, 4 36 A32 32 0 1 1 68 36 C 68 60, 42 80, 36 102 Z" fill="#FF5A1F"/>
      <path d="M36 102 C 30 80, 4 60, 4 36 A32 32 0 0 1 36 4" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2"/>
      <circle cx="36" cy="36" r="12" fill="#0A0A0B"/></svg>`;
    const lab = el("div", "abs", pin);
    lab.style.cssText = "border:1px solid var(--hair);box-shadow:var(--shadow);left:36px;top:-118px;transform:translateX(-50%);padding:16px 26px 16px 22px;border-radius:22px;white-space:nowrap;background:linear-gradient(180deg,#26262a,#1a1a1d);";
    lab.innerHTML = `<div style="font:600 30px var(--sans);color:var(--ivory)">${esc(PP.place)} <span style="font-family:var(--serif);font-style:italic;font-weight:400;color:var(--bone)">${esc(PP.area)}</span></div>
      <div style="margin-top:4px;font:500 20px var(--mono);letter-spacing:.12em;color:var(--muted)">${esc(PP.coords)}</div>`;
    return { stage, plane, card, st: [...card.querySelectorAll(".st")], riv: card.querySelector(".riv"), riv2: card.querySelector(".riv2"),
      shadow, rings, mark, pinW, pin, lab };
  },
  frame(k, L, s) {
    if (!s.fit && s.lab.offsetWidth > 0) {  // long place / coords: shrink the label to stay inside the frame (default is narrower: unchanged)
      s.fit = 1; const w = s.lab.offsetWidth - 48;
      if (w > 812) [...s.lab.children].forEach((c, i) => { c.style.fontSize = ((i ? 20 : 30) * 812 / w).toFixed(2) + "px"; });
    }
    const lt = k.lt, d = k.d;
    const sp = spring(lt - 0.01, 0.72, 11);
    const ex = k.out(0.22, iCubic);
    const rx = lerp(72, 50, sp) + 26 * ex;
    const zoom = 1 + 0.07 * ioSine(clamp((lt - 0.3) / 0.8));
    const rz = lerp(-10, -3, sp) + 3 * ioSine(clamp((lt - 0.3) / 0.8));
    s.plane.style.transform = `translateY(${((1 - sp) * 260 + ex * 200).toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${(zoom * (0.9 + 0.1 * sp)).toFixed(4)})`;
    s.stage.style.opacity = Math.min(clamp((lt + 0.02) / 0.12), 1 - clamp((ex - 0.3) / 0.7)).toFixed(3);
    // streets draw on, staggered
    s.st.forEach((p, i) => { const q = oCubic(clamp((lt - 0.04 - (i % 9) * 0.018) / 0.36)); p.setAttribute("stroke-dasharray", "1 1"); p.setAttribute("stroke-dashoffset", (1 - q).toFixed(4)); });
    const rq = ioCubic(clamp((lt - 0.02) / 0.4));
    [s.riv, s.riv2].forEach(p => { p.setAttribute("stroke-dasharray", "1 1"); p.setAttribute("stroke-dashoffset", (1 - rq).toFixed(4)); });
    // pin drops with a bounce (stands up out of the plane)
    const dp = lt - 0.28;
    const fall = dp < 0 ? 0 : spring(dp, 0.38, 18);
    const up = rx;   // counter-rotate so the pin stands upright
    vis(s.pinW, dp > -0.02);
    const sq = dp > 0 ? 1 + 0.18 * Math.exp(-14 * Math.max(0, dp - 0.08)) * Math.sin(Math.max(0, dp - 0.08) * 30) : 1;
    const mr = s.mark.getBoundingClientRect();   // projected anchor of the pin on the tilted map
    s.pinW.style.transform = `translate(${(mr.left + mr.width / 2).toFixed(1)}px,${(mr.top + mr.height / 2).toFixed(1)}px)`;
    s.pinW.style.opacity = s.stage.style.opacity;
    s.pin.style.transform = `translateY(${((1 - fall) * -420).toFixed(1)}px) scale(${(1 / sq).toFixed(3)},${sq.toFixed(3)})`;
    s.pin.style.opacity = clamp(dp / 0.05).toFixed(3);
    s.shadow.style.opacity = (clamp(fall) * 0.9).toFixed(3);
    s.shadow.style.transform = `scale(${(0.4 + 0.6 * clamp(fall)).toFixed(3)})`;
    s.rings.forEach((rg, i) => { const p = clamp((lt - 0.36 - i * 0.16) / 0.6); vis(rg, p > 0 && p < 1);
      rg.style.transform = `scale(${(0.2 + 2.4 * oExpo(p)).toFixed(3)})`; rg.style.opacity = ((1 - p) * 0.85).toFixed(3); });
    // label rises out of the pin
    const la = spring(lt - 0.46, 0.68, 15);
    s.lab.style.opacity = clamp((lt - 0.46) / 0.08).toFixed(3);
    s.lab.style.transform = `translateX(-50%) translateY(${((1 - la) * 30).toFixed(1)}px) scale(${(0.9 + 0.1 * la).toFixed(3)})`;
  },
});
