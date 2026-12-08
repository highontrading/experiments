// Page Curl: the shot is a printed page; its corner lifts, then the whole page turns away (shaded ivory back, cast
// shadows) to reveal the next frame underneath: a tight close-up, which hard-cuts back to the wide at t1.
FX.def("page-curl", {
  name: "Page Curl", cat: "frame",
  desc: "The shot becomes a printed page: its corner lifts with a teasing peek, then the whole page turns away on a shaded ivory back with real cast shadows, revealing a tight close-up beneath.",
  use: "Chapter changes and 'next' moments: a tactile, editorial transition from a wide to a detail shot.",
  needs: ["head"],
  params: { zoom: 1.42 },   // scale of the close-up revealed under the page (1 = no zoom)
  pre: 0.0, post: 0.08,
  sfx: [["paper", 0.02, -17], ["pv-swipe", 0.22, -15], ["paper", 0.36, -21], ["pv-thump", 0.66, -18]],
  setup(L) {
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("width", 1080); svg.setAttribute("height", 1920);
    svg.style.cssText = "position:absolute;left:0;top:0";
    svg.innerHTML = `
      <defs>
        <clipPath id="pc-keep"><polygon class="kp"/></clipPath>
        <clipPath id="pc-rev"><polygon class="rv"/></clipPath>
        <linearGradient id="pc-us" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#000" stop-opacity=".62"/><stop offset=".35" stop-color="#000" stop-opacity=".25"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
        <linearGradient id="pc-back" gradientUnits="userSpaceOnUse">
          <stop offset="0" stop-color="#8F887C"/><stop offset=".05" stop-color="#D9D2C5"/><stop offset=".2" stop-color="#FFFDF8"/>
          <stop offset=".42" stop-color="#F2EDE3"/><stop offset=".8" stop-color="#CFC7B8"/><stop offset="1" stop-color="#A79F91"/></linearGradient>
        <linearGradient id="pc-bend" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
        <filter id="pc-blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="22"/></filter>
      </defs>
      <rect class="us" x="0" y="0" width="1080" height="1920" fill="url(#pc-us)" clip-path="url(#pc-rev)"/>
      <g clip-path="url(#pc-keep)">
        <image class="im" x="0" y="0" width="1080" height="1920" preserveAspectRatio="none"/>
        <rect class="bend" x="0" y="0" width="1080" height="1920" fill="url(#pc-bend)"/>
        <polygon class="fs" fill="#000" fill-opacity=".55" filter="url(#pc-blur)"/>
      </g>
      <polygon class="fl" fill="url(#pc-back)"/>
      <line class="ed" stroke="#FFFFFF" stroke-opacity=".55" stroke-width="1.5"/>`;
    L.OV.appendChild(svg);
    const q = (c) => svg.querySelector("." + c);
    return { zoom: +this.params.zoom, svg, kp: q("kp"), rv: q("rv"), us: q("us"), im: q("im"), fs: q("fs"), fl: q("fl"), ed: q("ed"),
      gus: svg.querySelector("#pc-us"), gb: svg.querySelector("#pc-back"), gbe: svg.querySelector("#pc-bend") };
  },
  frame(k, L, s) {
    const lt = k.lt;
    if (lt >= k.d) { vis(s.svg, false); return; }   // hard cut back to the wide shot at t1
    vis(s.svg, true);
    // the "next frame" underneath: a close-up with a slow push
    const push = clamp((lt - 0.2) / (k.d - 0.2));
    L.cam({ s: s.zoom + 0.05 * ioSine(push), y: 185 });
    // fold geometry: corner C travels along u; fold line = perpendicular bisector of C and P = C + D u
    const C = [1080, 1920], ul = Math.hypot(0.55, 0.835), u = [-0.55 / ul, -0.835 / ul];
    const peek = 300 * oCubic(clamp((lt - 0.02) / 0.18));
    const turn = 4400 * ioCubic(clamp((lt - 0.17) / 0.62));
    const D = peek + turn;
    const sOf = ([x, y]) => (x - C[0]) * u[0] + (y - C[1]) * u[1];
    const h = D / 2;
    const rect = [[0, 0], [1080, 0], [1080, 1920], [0, 1920]];
    const clipPoly = (poly, keepBig) => {   // keep s >= h (keepBig) or s < h
      const out = [];
      for (let i = 0; i < poly.length; i++) {
        const A = poly[i], B = poly[(i + 1) % poly.length], sa = sOf(A) - h, sb = sOf(B) - h;
        const ina = keepBig ? sa >= 0 : sa < 0, inb = keepBig ? sb >= 0 : sb < 0;
        if (ina) out.push(A);
        if (ina !== inb) { const t = sa / (sa - sb); out.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]); }
      }
      return out;
    };
    const keep = clipPoly(rect, true), fold = clipPoly(rect, false);
    // the turned-over part rolls into a curl: reflect across the fold, then compress toward the fold line
    const CURL = 0.55;
    const refl = (X) => { const d = h - sOf(X); return [X[0] + d * (1 + CURL) * u[0], X[1] + d * (1 + CURL) * u[1]]; };
    const flap = fold.map(refl);
    const ps = (P) => P.length ? P.map(p => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ") : "0,0";
    s.kp.setAttribute("points", ps(keep)); s.rv.setAttribute("points", ps(fold));
    s.fl.setAttribute("points", ps(flap));
    // cast shadow of the flap onto the page (offset away from the fold)
    s.fs.setAttribute("points", ps(flap.map(p => [p[0] + u[0] * 30 + 8, p[1] + u[1] * 30 + 16])));
    s.fs.setAttribute("fill-opacity", (0.6 * clamp(D / 200)).toFixed(3));
    // gradients anchored on the fold line
    const F = [C[0] + u[0] * h, C[1] + u[1] * h];
    const setG = (g, a, b) => { g.setAttribute("x1", a[0].toFixed(1)); g.setAttribute("y1", a[1].toFixed(1)); g.setAttribute("x2", b[0].toFixed(1)); g.setAttribute("y2", b[1].toFixed(1)); };
    const sw = Math.min(160, h + 1);
    setG(s.gus, F, [F[0] - u[0] * sw, F[1] - u[1] * sw]);
    setG(s.gb, F, [F[0] + u[0] * Math.max(h * CURL, 30), F[1] + u[1] * Math.max(h * CURL, 30)]);
    setG(s.gbe, F, [F[0] + u[0] * 220, F[1] + u[1] * 220]);
    // bright edge along the fold
    const n = [-u[1], u[0]];
    s.ed.setAttribute("x1", (F[0] - n[0] * 3000).toFixed(1)); s.ed.setAttribute("y1", (F[1] - n[1] * 3000).toFixed(1));
    s.ed.setAttribute("x2", (F[0] + n[0] * 3000).toFixed(1)); s.ed.setAttribute("y2", (F[1] + n[1] * 3000).toFixed(1));
    s.ed.setAttribute("stroke-opacity", (D > 2 && keep.length ? 0.5 : 0).toFixed(2));
    // the page itself shows the live wide shot
    const url = L.srcUrl(k.ft); L.need(url);
    if (s.im.dataset.u !== url) { s.im.setAttribute("href", url); s.im.dataset.u = url; }
    vis(s.us, D > 1, "inline"); vis(s.fl, D > 1, "inline");
  },
});
