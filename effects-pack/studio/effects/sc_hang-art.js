// Hang Art: a gallery rail draws itself under the HUD, two steel cords drop, and a stretched-canvas abstract in a slim
// graphite float frame lands on them beside him (behind his shoulder), swinging on the cords and damping out
// with a soft wall shadow; then it is lifted away and the rail retracts.
FX.def("sc_hang-art", {
  name: "Hang Art", cat: "decor",
  desc: "A gallery rail draws in under the title, two fine steel cords drop and a mid-century abstract on stretched canvas, in a slim graphite float frame, lands beside him and swings on the cords until it settles, its shadow breathing on the wall.",
  use: "Dress an empty wall for interiors, design or art talk, or to signal taste and curation behind the speaker.",
  needs: ["cut"],
  params: {},
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -20, -0.3], ["pv-whoosh", 0.06, -20, -0.4], ["pv-thump", 0.24, -13, -0.4], ["pv-tick2", 0.4, -25, -0.4], ["pv-tick2", 0.62, -27, -0.4], ["pv-whip", 0.98, -19, -0.3]],
  setup(L) {
    const X = 118, Y = 450, Wd = 392, Ht = 500, RAIL = 364;
    const svg = el("div", "abs", L.IB);
    svg.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    svg.innerHTML = `<svg width="1080" height="1920" style="position:absolute;left:0;top:0">
      <rect class="rail" x="60" y="${RAIL - 3}" width="0" height="6" rx="3" fill="#27323C"/>
      <line class="c1" stroke="rgba(39,50,60,.85)" stroke-width="1.8"/><line class="c2" stroke="rgba(39,50,60,.85)" stroke-width="1.8"/>
      <rect class="h1" width="12" height="14" rx="3" fill="#3C4B57"/><rect class="h2" width="12" height="14" rx="3" fill="#3C4B57"/></svg>`;
    const g = el("div", "abs", L.IB);
    g.style.cssText = `left:${X}px;top:${Y}px;width:${Wd}px;height:${Ht}px;transform-origin:${Wd / 2}px 0;`;
    g.innerHTML = `
      <div class="sh" style="position:absolute;inset:0;background:rgba(38,56,70,.45);filter:blur(20px)"></div>
      <div style="position:absolute;inset:0;border-radius:3px;background:linear-gradient(135deg,#323E49,#1B232C 50%,#26313B);
        box-shadow:inset 0 0 0 1px rgba(255,255,255,.08),inset 1px 1px 0 rgba(255,255,255,.14),0 3px 8px rgba(38,56,70,.3)"></div>
      <div style="position:absolute;inset:8px;background:#0F1419"></div>
      <div style="position:absolute;inset:20px;overflow:hidden;box-shadow:4px 6px 10px rgba(0,0,0,.45)">
        <svg width="${Wd - 40}" height="${Ht - 40}" viewBox="0 0 352 460" preserveAspectRatio="none" style="position:absolute;inset:0">
          <defs><filter id="scHaLn" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9 .06" numOctaves="2" seed="4" result="a"/>
            <feTurbulence type="fractalNoise" baseFrequency=".06 .9" numOctaves="2" seed="9" result="b"/><feBlend in="a" in2="b" mode="multiply"/>
            <feColorMatrix values="0 0 0 0 .25  0 0 0 0 .26  0 0 0 0 .28  0 0 0 -.9 .55"/><feComposite in2="SourceGraphic" operator="in"/></filter></defs>
          <rect width="352" height="460" fill="#E9E5DA"/>
          <rect x="0" y="0" width="352" height="210" fill="#C9D3D6"/>
          <circle cx="132" cy="176" r="96" fill="#3C4B57"/>
          <rect x="210" y="70" width="92" height="210" fill="#E9E5DA"/>
          <rect x="226" y="86" width="60" height="178" fill="#A9BCC8"/>
          <path d="M 70 460 L 70 330 A 78 78 0 0 1 226 330 L 226 460 Z" fill="#1B232C"/>
          <path d="M 196 268 A 64 64 0 0 1 324 268 Z" fill="#B8703F"/>
          <line x1="30" y1="290" x2="330" y2="290" stroke="#121820" stroke-width="2.6"/>
          <circle cx="292" cy="388" r="15" fill="#121820"/>
          <rect width="352" height="460" filter="url(#scHaLn)"/>
        </svg>
        <div style="position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,.14),rgba(255,255,255,0) 40%,rgba(0,0,0,0) 70%,rgba(18,24,32,.12))"></div></div>`;
    const q = (c) => svg.querySelector(c);
    return { g, sh: g.querySelector(".sh"), rail: q(".rail"), c1: q(".c1"), c2: q(".c2"), h1: q(".h1"), h2: q(".h2"), X, Y, Wd, Ht, RAIL };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.cut(true);
    // rail draws in first, retracts last
    const ra = oExpo(clamp(lt / 0.24)), ro = ioCubic(clamp((lt - (d - 0.1)) / 0.1));
    const rw = 520 * ra * (1 - ro);
    s.rail.setAttribute("width", rw.toFixed(1)); s.rail.setAttribute("x", (60 + 520 * ro).toFixed(1));
    // drop on the cords, small bounce
    const dp = spring(lt - 0.04, 0.6, 17), up = iCubic(clamp((lt - (d - 0.24)) / 0.2));
    const y = (1 - dp) * -220 - up * 70;
    // bifilar swing: sideways pendulum plus a little roll, damping out over the hold
    const sw = Math.sin((lt - 0.2) * 7.2) * Math.exp(-(lt - 0.2) * 2.2) * (lt > 0.2 ? 1 : 0);
    const dx = 26 * sw * (1 - up), rot = 1.6 * sw * (1 - up);
    const lift = Math.abs(sw) * 4;
    s.g.style.transform = `translate(${dx.toFixed(2)}px,${(y - lift).toFixed(1)}px) rotate(${rot.toFixed(3)}deg)`;
    s.g.style.opacity = (clamp((lt - 0.04) / 0.1) * (1 - up)).toFixed(3);
    s.g.style.filter = up > 0.01 ? `blur(${(up * 6).toFixed(2)}px)` : "none";
    // cords from fixed hooks on the rail to the frame's top corners (following the swing)
    const hx1 = s.X + 34, hx2 = s.X + s.Wd - 34, top = s.Y + y - lift;
    const rr = rot * Math.PI / 180, cx = s.X + s.Wd / 2 + dx;
    const fx1 = cx + Math.cos(rr) * (-s.Wd / 2 + 34), fy1 = top + Math.sin(rr) * (-s.Wd / 2 + 34);
    const fx2 = cx + Math.cos(rr) * (s.Wd / 2 - 34), fy2 = top + Math.sin(rr) * (s.Wd / 2 - 34);
    const ca = clamp((lt - 0.06) / 0.06) * (1 - up);
    [[s.c1, hx1, fx1, fy1, s.h1], [s.c2, hx2, fx2, fy2, s.h2]].forEach(([c, hx, x2, y2, h]) => {
      const yy = Math.max(s.RAIL, y2 + 4);
      c.setAttribute("x1", hx); c.setAttribute("y1", s.RAIL); c.setAttribute("x2", x2.toFixed(1)); c.setAttribute("y2", yy.toFixed(1));
      c.setAttribute("opacity", ca.toFixed(3));
      h.setAttribute("x", (x2 - 6).toFixed(1)); h.setAttribute("y", (yy - 4).toFixed(1)); h.setAttribute("opacity", (ca * (y2 > s.RAIL ? 1 : 0)).toFixed(3));
    });
    // wall shadow: offset right/down (key light from screen-left), lags the swing
    const near = clamp(1 - Math.abs(y) / 300);
    s.sh.style.opacity = (0.3 + 0.7 * near).toFixed(3);
    s.sh.style.transform = `translate(${(24 - dx * 0.4).toFixed(1)}px,${(30 + (1 - near) * 24).toFixed(1)}px)`;
  },
});
