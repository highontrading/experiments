// Goo Wipe: a glossy claret metaball mass oozes across the frame from the left, swallows it, then drains down and
// out with clinging drips. Liquid lacquer with real specular light; an ember bead rides the leading edge.
FX.def("pk_goo-wipe", {
  name: "Goo Wipe", cat: "frame",
  desc: "A glossy claret liquid surges across the frame from the left as a lumpy metaball front with droplets merging into it, covers everything in lacquer-like gloss, then drains downward leaving trailing drips until the shot is clean again. An ember bead leads the wave.",
  use: "A juicy transition between scenes or looks, beauty/cosmetics edits, or any 'reset' moment that should feel tactile.",
  needs: [],
  params: { color: "#8E2440" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -14, -0.6], ["bubble", 0.08, -20, -0.3], ["bubble-pop", 0.26, -22, 0.3], ["pv-thump", 0.46, -16], ["pv-reverse", 0.62, -22], ["bubble", 0.78, -22, 0.2], ["bubble-pop", 1.0, -24, -0.2]],
  setup(L) {
    const NS = "http://www.w3.org/2000/svg";
    const wrap = el("div", "abs", L.TOP);
    wrap.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    wrap.innerHTML = `<svg width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;inset:0">
      <defs>
        <linearGradient id="gw-fill" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="400" y2="1920">
          <stop offset="0" stop-color="#A42E4E"/><stop offset=".5" stop-color="#8E2440"/><stop offset="1" stop-color="#5A132A"/></linearGradient>
        <filter id="gw-goo" filterUnits="userSpaceOnUse" x="-200" y="-200" width="1480" height="2320" color-interpolation-filters="sRGB">
          <feGaussianBlur in="SourceGraphic" stdDeviation="26" result="b"/>
          <feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 46 -20" result="g"/>
          <feComposite in="SourceGraphic" in2="g" operator="atop" result="gc"/>
          <feMerge result="body"><feMergeNode in="g"/><feMergeNode in="gc"/></feMerge>
          <feGaussianBlur in="g" stdDeviation="9" result="ga"/>
          <feSpecularLighting in="ga" surfaceScale="9" specularConstant="1.1" specularExponent="26" lighting-color="#FFE6EC" result="spec">
            <feDistantLight azimuth="225" elevation="38"/></feSpecularLighting>
          <feComposite in="spec" in2="g" operator="in" result="specIn"/>
          <feComposite in="specIn" in2="body" operator="arithmetic" k1="0" k2=".55" k3="1" k4="0" result="lit"/>
          <feOffset in="g" dx="0" dy="22" result="so"/><feGaussianBlur in="so" stdDeviation="22" result="sb"/>
          <feColorMatrix in="sb" values="0 0 0 0 .43  0 0 0 0 .1  0 0 0 0 .19  0 0 0 .4 0" result="sh"/>
          <feMerge><feMergeNode in="sh"/><feMergeNode in="lit"/></feMerge>
        </filter>
        <filter id="gw-bead" filterUnits="userSpaceOnUse" x="-200" y="-200" width="1480" height="2320">
          <feGaussianBlur in="SourceAlpha" stdDeviation="5" result="a"/>
          <feSpecularLighting in="a" surfaceScale="5" specularConstant="1.2" specularExponent="30" lighting-color="#FFF1E6" result="s"><feDistantLight azimuth="225" elevation="40"/></feSpecularLighting>
          <feComposite in="s" in2="SourceAlpha" operator="in" result="si"/>
          <feComposite in="si" in2="SourceGraphic" operator="arithmetic" k1="0" k2=".7" k3="1" k4="0"/>
        </filter>
      </defs>
      <g class="goo" filter="url(#gw-goo)" fill="url(#gw-fill)"></g>
      <g filter="url(#gw-bead)"><circle class="bead" r="0" fill="#FF5A1F"/></g>
    </svg>`;
    const g = wrap.querySelector(".goo");
    const mk = (tag) => { const e = document.createElementNS(NS, tag); g.appendChild(e); return e; };
    const rect = mk("rect");
    const front = [], sats = [], top = [], drips = [];
    for (let j = 0; j < 16; j++) front.push({ e: mk("circle"), y: -80 + j * 138, ph: j * 1.73 });
    for (let j = 0; j < 9; j++) sats.push({ e: mk("circle"), y: 40 + j * 228 + (j % 2) * 60, ph: j * 2.31, r: 34 + (j % 3) * 12 });
    for (let i = 0; i < 12; i++) top.push({ e: mk("circle"), x: -40 + i * 105, ph: i * 2.07 });
    const R = rng(77);
    [80, 250, 390, 600, 760, 930].forEach((x, i) => { const len = 300 + R() * 520, rr = 20 + R() * 10;
      drips.push({ x: x + (R() - 0.5) * 40, len, r: rr, stem: mk("rect"), bulb: mk("circle") }); });
    return { wrap, rect, front, sats, top, drips, bead: wrap.querySelector(".bead") };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const A = ioCubic(clamp(lt / 0.42));                       // surge
    const F = lerp(-260, 1420, A);
    const Dp = clamp((lt - 0.42) / 0.64), D = lerp(-280, 2250, ioSine(Dp)); // drain
    const set = (e, x, y, r) => { e.setAttribute("cx", x.toFixed(1)); e.setAttribute("cy", y.toFixed(1)); e.setAttribute("r", Math.max(0, r).toFixed(1)); };
    s.rect.setAttribute("x", -200); s.rect.setAttribute("width", Math.max(0, F + 60).toFixed(1));
    s.rect.setAttribute("y", D.toFixed(1)); s.rect.setAttribute("height", Math.max(0, 2400 - D).toFixed(1));
    s.front.forEach(c => { const wob = 70 * Math.sin(c.ph + lt * 7) + 40 * Math.sin(c.ph * 2.3 + lt * 11);
      set(c.e, F + 60 + wob, c.y, c.y < D - 60 ? 0 : 128); });
    s.sats.forEach(c => { const lead = 150 + 80 * Math.sin(c.ph + lt * 9) + 60 * (1 - A);
      const alive = A > 0.04 && A < 0.97; set(c.e, F + 60 + lead, c.y + 30 * Math.sin(c.ph + lt * 5), alive ? c.r : 0); });
    // drain: wavy top surface + trailing drips
    s.top.forEach(c => { set(c.e, c.x, D + 34 * Math.sin(c.ph + lt * 8), Dp > 0 ? 110 : 0); });
    s.drips.forEach(d => { const L0 = d.len * (1 - ioSine(clamp((Dp - 0.2) / 0.75)));
      const on = Dp > 0 && L0 > 6, w = 2 * d.r + 26, x = d.x + 8 * Math.sin(lt * 4 + d.len);
      d.stem.setAttribute("x", (x - w / 2).toFixed(1)); d.stem.setAttribute("width", on ? w.toFixed(1) : 0); d.stem.setAttribute("rx", (w / 2).toFixed(1));
      d.stem.setAttribute("y", (D - L0).toFixed(1)); d.stem.setAttribute("height", on ? (L0 + 80).toFixed(1) : 0);
      set(d.bulb, x, D - L0 + 18, on ? w * 0.72 : 0); });
    // ember bead: rides just ahead of the front at eye level, then is swallowed off the right edge
    const bx = F + 260 + 40 * Math.sin(lt * 9), by = 1020 + 24 * Math.sin(lt * 6);
    set(s.bead, bx, by, A > 0.02 && bx < 1150 ? 26 : 0);
  },
});
