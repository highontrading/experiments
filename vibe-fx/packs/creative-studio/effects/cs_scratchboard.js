// Scratchboard: an espresso-black scratchboard covers the frame and an unseen stylus scratches his portrait out of it
// in fine cream hatching (crosshatch in the highlights), pass by pass, then the photo fades back through.
FX.def("cs_scratchboard", {
  name: "Scratchboard", cat: "person",
  desc: "An espresso-black scratchboard covers the frame and an unseen stylus scratches his portrait out in fine cream hatching, pass by pass, glinting where it cuts, then the photograph fades back up through the engraving.",
  use: "Openers, artist or craft themes, 'drawn by hand' moments, or giving a portrait an engraved, illustrated feel.",
  needs: [],
  params: {},
  pre: 0.02, post: 0.1,
  sfx: [["pv-thump", 0.0, -18], ["paper", 0.1, -20], ["pv-swipe", 0.14, -25], ["paper", 0.34, -21], ["pv-swipe", 0.46, -25], ["paper", 0.6, -22], ["pv-shimmer", 0.82, -22]],
  setup(L) {
    const tile = (fn, n = 72) => { const c = document.createElement("canvas"); c.width = c.height = n; const g = c.getContext("2d"), im = g.createImageData(n, n);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = Math.round(255 * fn(x, y)), i = (y * n + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
      g.putImageData(im, 0, 0); return c.toDataURL(); };
    const tri = (u) => 1 - Math.abs(2 * (u - Math.floor(u)) - 1);
    const A = tile((x, y) => tri((x + y + 0.5) / 8), 144), B = tile((x, y) => tri((x - y + 1440.5) / 12), 144);
    // scratch strokes: long swipes along the hatch directions, pass A (45°) over everything, pass B (crossing) later
    const r = rng(4242), strokes = [];
    const mk = (n, dir, t0, t1, wmin, wmax) => { const list = [];
      for (let i = 0; i < n; i++) { const cx = 80 + r() * 920, cy = 360 + r() * 1500 - 200 + (i / n) * 200, L2 = 300 + r() * 700, w = wmin + r() * (wmax - wmin);
        list.push({ x0: cx - dir[0] * L2 / 2, y0: cy - dir[1] * L2 / 2, x1: cx + dir[0] * L2 / 2, y1: cy + dir[1] * L2 / 2, w, len: L2, k: cy + r() * 500 }); }
      list.sort((p, q) => p.k - q.k); list.forEach((st, i) => { st.t = t0 + (i / n) * (t1 - t0) + r() * 0.03; st.dur = 0.07 + r() * 0.05; });
      return list; };
    const sA = mk(90, [0.7071, -0.7071], 0.08, 0.5, 70, 150), sB = mk(60, [0.7071, 0.7071], 0.34, 0.72, 50, 120);
    const ln = (st) => `<line x1="${st.x0.toFixed(0)}" y1="${st.y0.toFixed(0)}" x2="${st.x1.toFixed(0)}" y2="${st.y1.toFixed(0)}" stroke="#fff" stroke-width="${st.w.toFixed(0)}" stroke-linecap="round" stroke-dasharray="${st.len.toFixed(0)} ${(st.len + 10).toFixed(0)}" stroke-dashoffset="${st.len.toFixed(0)}"/>`;
    const filt = (id, k4, pat) => `<filter id="${id}" x="0" y="0" width="1080" height="1920" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
          <feColorMatrix in="SourceGraphic" type="matrix" values=".3 .59 .11 0 0  .3 .59 .11 0 0  .3 .59 .11 0 0  0 0 0 0 1"/>
          <feGaussianBlur stdDeviation=".8"/><feComponentTransfer result="lum"><feFuncR type="table" tableValues="0 .16 .42 .62 .76 .86"/><feFuncG type="table" tableValues="0 .16 .42 .62 .76 .86"/><feFuncB type="table" tableValues="0 .16 .42 .62 .76 .86"/></feComponentTransfer>
          <feImage href="${pat}" x="0" y="0" width="144" height="144" result="t"/><feTile in="t" result="p"/>
          <feComposite in="lum" in2="p" operator="arithmetic" k2="1" k3="1" k4="${k4}" result="s"/>
          <feComponentTransfer in="s"><feFuncR type="linear" slope="5" intercept="-.1"/><feFuncG type="linear" slope="5" intercept="-.1"/><feFuncB type="linear" slope="5" intercept="-.1"/><feFuncA type="linear" slope="5" intercept="-.1"/></feComponentTransfer>
          <feComponentTransfer><feFuncR type="linear" slope=".867" intercept=".09"/><feFuncG type="linear" slope=".853" intercept=".067"/><feFuncB type="linear" slope=".82" intercept=".047"/></feComponentTransfer>
        </filter>`;
    const wrap = el("div", "abs", L.IF); wrap.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    wrap.innerHTML = `<svg width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;left:0;top:0">
      <defs>${filt("csHatchA", -1, A)}${filt("csHatchB", -1.22, B)}
        <filter id="csScrSoft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="2.5"/></filter>
        <mask id="csScrMaskA" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920"><g filter="url(#csScrSoft)">${sA.map(ln).join("")}</g><rect class="fa" x="0" y="0" width="1080" height="1920" fill="#fff" opacity="0"/></mask>
        <mask id="csScrMaskB" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920"><g filter="url(#csScrSoft)">${sB.map(ln).join("")}</g><rect class="fb" x="0" y="0" width="1080" height="1920" fill="#fff" opacity="0"/></mask>
        <radialGradient id="csBoardSheen" cx="78%" cy="30%" r="80%"><stop offset="0" stop-color="#2a1f17"/><stop offset=".6" stop-color="#17110C"/><stop offset="1" stop-color="#0f0b08"/></radialGradient>
      </defs>
      <rect class="bd" x="0" y="0" width="1080" height="1920" fill="url(#csBoardSheen)"/>
      <g mask="url(#csScrMaskA)"><image class="im" x="0" y="0" width="1080" height="1920" preserveAspectRatio="none" filter="url(#csHatchA)"/></g>
      <g mask="url(#csScrMaskB)"><image class="im" x="0" y="0" width="1080" height="1920" preserveAspectRatio="none" filter="url(#csHatchB)"/></g>
      <g class="gl">${Array.from({ length: 6 }, () => `<line stroke="#FFF6E6" stroke-width="3" stroke-linecap="round"/><line stroke="rgba(255,214,160,.35)" stroke-width="9" stroke-linecap="round"/>`).join("")}</g>
    </svg>`;
    const svg = wrap.firstElementChild;
    const lA = [...svg.querySelectorAll("#csScrMaskA line")], lB = [...svg.querySelectorAll("#csScrMaskB line")];
    sA.forEach((st, i) => st.el = lA[i]); sB.forEach((st, i) => st.el = lB[i]);
    return { wrap, svg, ims: [...svg.querySelectorAll(".im")], strokes: [...sA, ...sB], fa: svg.querySelector(".fa"), fb: svg.querySelector(".fb"), gl: [...svg.querySelectorAll(".gl line")] };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const cover = oCubic(clamp(lt / 0.1)), back = ioSine(clamp((lt - (d - 0.34)) / 0.34));
    vis(s.wrap, cover > 0 && back < 1);
    if (cover <= 0 || back >= 1) return;
    s.wrap.style.opacity = (cover * (1 - back)).toFixed(3);
    const u = L.srcUrl(k.ft); L.need(u); s.ims.forEach(im => { if (im.getAttribute("href") !== u) im.setAttribute("href", u); });
    const heads = [];
    s.strokes.forEach(st => { const p = oCubic(clamp((lt - st.t) / st.dur));
      st.el.setAttribute("stroke-dashoffset", (st.len * (1 - p)).toFixed(1)); st.el.style.display = p > 0.001 ? "" : "none";
      if (p > 0.05 && p < 0.95) heads.push([lerp(st.x0, st.x1, p), lerp(st.y0, st.y1, p), (st.x1 - st.x0) / st.len, (st.y1 - st.y0) / st.len]); });
    s.fa.setAttribute("opacity", (0.9 * ioSine(clamp((lt - 0.5) / 0.22))).toFixed(3));
    s.fb.setAttribute("opacity", (0.9 * ioSine(clamp((lt - 0.68) / 0.16))).toFixed(3));
    for (let i = 0; i < 6; i++) { const h = heads[i], a = s.gl[i * 2], b = s.gl[i * 2 + 1];
      a.style.display = b.style.display = h ? "" : "none";
      if (h) [a, b].forEach(e => { e.setAttribute("x1", (h[0] - h[2] * 26).toFixed(1)); e.setAttribute("y1", (h[1] - h[3] * 26).toFixed(1)); e.setAttribute("x2", h[0].toFixed(1)); e.setAttribute("y2", h[1].toFixed(1)); }); }
  },
});
