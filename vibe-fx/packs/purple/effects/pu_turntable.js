// Turntable: he is lifted onto a lit product turntable and spins a full 360, then settles facing camera.
FX.def("pu_turntable", {
  name: "Turntable", cat: "person",
  desc: "A glossy plum turntable rises under his feet and spins him a full 360° like a product on display, with a rotating degree readout, then settles back facing camera.",
  use: "Outfit reveals, 'look at this fit' and product-style intros: any beat where the whole look deserves a full turn.",
  needs: ["cut", "plate"],
  params: { label: "Product view" },
  pre: 0.0, post: 0.1,
  sfx: [["pv-thump", 0.02, -15], ["pv-riser", 0.06, -22], ["pv-whoosh", 0.22, -15, 0.2], ["pv-whip", 0.5, -18, -0.2], ["pv-click", 0.86, -18]],
  setup(L) {
    // platform (behind the person, in front of the plate)
    const plat = el("div", "abs", L.IB);
    plat.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:540px 1840px;";
    plat.innerHTML = `<svg width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;left:0;top:0;overflow:visible">
      <defs>
        <radialGradient id="tt-glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#B9A8F2" stop-opacity=".34"/><stop offset="1" stop-color="#B9A8F2" stop-opacity="0"/></radialGradient>
        <linearGradient id="tt-side" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stop-color="#120E28"/><stop offset=".42" stop-color="#3A2F74"/><stop offset=".55" stop-color="#4A3D8C"/><stop offset="1" stop-color="#120E28"/></linearGradient>
        <radialGradient id="tt-top" cx="50%" cy="32%" r="70%"><stop offset="0" stop-color="#3B3175"/><stop offset=".65" stop-color="#221B45"/><stop offset="1" stop-color="#161130"/></radialGradient>
        <radialGradient id="tt-shadow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#08041C" stop-opacity=".75"/><stop offset="1" stop-color="#08041C" stop-opacity="0"/></radialGradient>
      </defs>
      <ellipse class="glow" cx="0" cy="0" rx="520" ry="150" fill="url(#tt-glow)"/>
      <g class="disc">
        <path class="side" fill="url(#tt-side)"/>
        <ellipse class="top" fill="url(#tt-top)" stroke="rgba(245,241,250,.38)" stroke-width="2"/>
        <ellipse class="inner" fill="none" stroke="rgba(185,168,242,.28)" stroke-width="1.5"/>
        <g class="ticks"></g>
        <ellipse class="shadow" fill="url(#tt-shadow)"/>
      </g></svg>`;
    const svg = plat.querySelector("svg");
    const ticks = svg.querySelector(".ticks");
    const tk = [...Array(48)].map((_, i) => { const l = document.createElementNS("http://www.w3.org/2000/svg", "line");
      l.setAttribute("stroke-linecap", "round"); ticks.appendChild(l); return l; });
    const mark = document.createElementNS("http://www.w3.org/2000/svg", "circle"); mark.setAttribute("r", "7"); mark.setAttribute("fill", "#FFB547");
    ticks.appendChild(mark);
    // ghosts (motion trail) + the person
    const ghosts = [0, 1].map(() => el("div", "person", L.IB));
    const per = el("div", "person", L.IB);
    // readout
    const rd = el("div", "abs", L.OV);
    rd.style.cssText = "left:72px;top:1268px;width:300px;";
    rd.innerHTML = `<div class="label" style="color:var(--bone);font-size:21px;letter-spacing:.22em">Product view</div>
      <div class="num serif" style="font-size:132px;line-height:1;margin-top:10px;color:var(--ivory);font-variant-numeric:tabular-nums;letter-spacing:-.02em">0°</div>
      <div style="position:relative;margin-top:18px;width:230px;height:2px;background:rgba(245,241,250,.18);border-radius:2px;overflow:hidden">
        <div class="bar" style="position:absolute;inset:0;background:var(--ivory);transform-origin:0 50%"></div></div>
      <div class="label" style="margin-top:14px;font-size:20px;color:var(--muted)">Axis · Y &nbsp; 360°</div>`;
    return { plat, svg, tk, mark, ghosts, per, rd, num: rd.querySelector(".num"), bar: rd.querySelector(".bar") };
  },
  frame(k, L, s) {
    const lt = k.lt, hx = k.head[0];
    const ex = k.out(0.2, iCubic);
    // angle: spring-driven full turn with a small settle overshoot
    const A = (u) => { const p = clamp((u - 0.08) / 0.86); return 360 * ioCubic(p) + 9 * Math.sin(Math.PI * clamp((u - 0.78) / 0.34)) * (1 - clamp((u - 0.78) / 0.34)); };
    const ang = A(lt), sp = clamp(ang / 360);
    const vel = (A(lt + 0.016) - A(lt - 0.016)) / 0.033; // deg/s
    const lift = spring(lt, 0.72, 15);                  // platform rise
    const sink = ex;
    L.plate(true); L.video({ hide: true });
    // person: fake volumetric turn (never thinner than a side profile), darker when facing away
    const apply = (d, a, op) => {
      const c = Math.cos(a * Math.PI / 180);
      const sx = Math.sign(c || 1) * Math.max(Math.abs(c), 0.34);
      const shade = c >= 0 ? 0.5 + 0.5 * c * c : 0.16 + 0.06 * -c;
      const lift2 = (1 - Math.min(1, lift)) * 0 - 14 * Math.min(1, lift) * (1 - sink);
      d.style.transformOrigin = `${hx.toFixed(1)}px 1840px`;
      d.style.transform = `translateY(${lift2.toFixed(1)}px) scaleX(${sx.toFixed(4)})`;
      d.style.filter = c >= 0 ? `brightness(${shade.toFixed(3)}) contrast(1.04)` : `brightness(${shade.toFixed(3)}) sepia(.6) hue-rotate(205deg) saturate(2.2) contrast(1.1)`;
      d.style.opacity = op.toFixed(3);
      L.person(d);
    };
    apply(s.per, ang, 1);
    const fast = clamp(Math.abs(vel) / 900);
    s.ghosts.forEach((g, i) => { const on = fast > 0.05; vis(g, on); if (on) apply(g, ang - (i + 1) * 16 * Math.sign(vel), fast * (i ? 0.16 : 0.3)); });
    // platform geometry
    const cx = hx, cy = 1846 + (1 - Math.min(1, lift)) * 130 + sink * 120;
    const rx = 360 * (0.82 + 0.18 * Math.min(1.05, lift)) * (1 - 0.1 * sink), ry = rx * 0.16, th = 40;
    const sv = s.svg;
    sv.querySelector(".glow").setAttribute("cx", cx); sv.querySelector(".glow").setAttribute("cy", cy - 10);
    const top = sv.querySelector(".top"); top.setAttribute("cx", cx); top.setAttribute("cy", cy); top.setAttribute("rx", rx); top.setAttribute("ry", ry);
    const inn = sv.querySelector(".inner"); inn.setAttribute("cx", cx); inn.setAttribute("cy", cy); inn.setAttribute("rx", rx * 0.72); inn.setAttribute("ry", ry * 0.72);
    const sh = sv.querySelector(".shadow"); sh.setAttribute("cx", cx); sh.setAttribute("cy", cy - 4); sh.setAttribute("rx", rx * 0.5); sh.setAttribute("ry", ry * 0.62);
    sv.querySelector(".side").setAttribute("d", `M${cx - rx} ${cy} A${rx} ${ry} 0 0 0 ${cx + rx} ${cy} L${cx + rx} ${cy + th} A${rx} ${ry} 0 0 1 ${cx - rx} ${cy + th} Z`);
    s.tk.forEach((l, i) => {
      const ph = (i / s.tk.length) * Math.PI * 2 + ang * Math.PI / 180;
      const sx = Math.sin(ph), cz = Math.cos(ph);   // cz>0: front
      const r0 = 0.86, r1 = i % 4 ? 0.92 : 0.97;
      l.setAttribute("x1", cx + rx * r0 * sx); l.setAttribute("y1", cy + ry * r0 * cz);
      l.setAttribute("x2", cx + rx * r1 * sx); l.setAttribute("y2", cy + ry * r1 * cz);
      l.setAttribute("stroke", i % 4 ? "rgba(185,168,242,.55)" : "rgba(245,241,250,.85)");
      l.setAttribute("stroke-width", i % 4 ? "1.6" : "2.4");
      l.setAttribute("opacity", (0.35 + 0.65 * (cz * 0.5 + 0.5)).toFixed(3));
    });
    const mp = ang * Math.PI / 180;
    s.mark.setAttribute("cx", cx + rx * 0.79 * Math.sin(mp)); s.mark.setAttribute("cy", cy + ry * 0.79 * Math.cos(mp));
    s.mark.setAttribute("opacity", (0.25 + 0.75 * (Math.cos(mp) * 0.5 + 0.5)).toFixed(3));
    s.plat.style.opacity = (Math.min(clamp(lift * 2), 1 - sink)).toFixed(3);
    // readout
    const ea = k.env(0.26, 0.18, oExpo);
    txt(s.num, `${Math.round(clamp(ang, 0, 360))}°`);
    s.bar.style.transform = `scaleX(${clamp(sp).toFixed(4)})`;
    fx(s.rd, ea, (1 - ea) * 6, `translateY(${((1 - k.inn(0.3, oExpo)) * 40 + ex * 24).toFixed(1)}px)`);
    if (k.t >= k.t1 + 0.06) { L.plate(false); L.video({ hide: false }); }
  },
});
