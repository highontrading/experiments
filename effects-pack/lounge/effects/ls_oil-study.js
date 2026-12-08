// Oil Study: thick oil-paint brush strokes sweep across the frame, each one laying down a painterly version of the shot
// (smeared, posterised colour with lit impasto ridges on a linen weave); the finished study holds, then dissolves to footage.
FX.def("ls_oil-study", {
  name: "Oil Study", cat: "person",
  desc: "Thick oil-paint brush strokes sweep across him, each laying down a painterly version of the shot with smeared colour and lamp-lit impasto ridges on a linen weave, until a full oil study holds and then melts back into footage.",
  use: "Art, craft and creativity topics, 'the bigger picture', slow and reflective moments, or turning a moment into something timeless.",
  needs: [],
  params: { strokes: 11 },
  pre: 0.0, post: 0.08,
  sfx: [["pv-swipe", 0.02, -18, -0.5], ["pv-swipe", 0.12, -19, 0.4], ["pv-swipe", 0.22, -19, -0.2], ["pv-swipe", 0.32, -20, 0.5], ["pv-shimmer", 0.46, -22, 0], ["pv-pad", 0.5, -23, 0], ["pv-reverse", 0.86, -21, 0]],
  setup(L) {
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("width", "0"); svg.setAttribute("height", "0"); svg.style.position = "absolute";
    svg.innerHTML = `<filter id="lsOilF" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.022 0.06" numOctaves="2" seed="7" result="n"/>
      <feDisplacementMap class="dm" in="SourceGraphic" in2="n" scale="16" xChannelSelector="R" yChannelSelector="G" result="smear"/>
      <feMorphology in="smear" operator="dilate" radius="3.5 2" result="d1"/>
      <feMorphology in="d1" operator="erode" radius="3.5 2" result="daub"/>
      <feComponentTransfer in="daub" result="post">
        <feFuncR type="table" tableValues="0.04 0.3 0.62 0.95"/><feFuncG type="table" tableValues="0.03 0.28 0.6 0.93"/><feFuncB type="table" tableValues="0.03 0.25 0.55 0.88"/></feComponentTransfer>
      <feGaussianBlur in="post" stdDeviation="0.9" result="soft"/>
      <feTurbulence type="fractalNoise" baseFrequency="0.035 0.22" numOctaves="2" seed="11" result="bristle"/>
      <feDiffuseLighting in="bristle" surfaceScale="1.1" diffuseConstant="1" lighting-color="#FFF6EA" result="light">
        <feDistantLight azimuth="215" elevation="58"/></feDiffuseLighting>
      <feComposite in="soft" in2="light" operator="arithmetic" k1="1.12" k2="0" k3="0" k4="0"/></filter>`;
    L.OV.appendChild(svg);
    const paint = el("div", "abs", L.OV);
    paint.style.cssText = "inset:0;overflow:hidden;";
    const img = el("div", "abs", paint);
    img.style.cssText = "inset:0;background-size:100% 100%;filter:url(#lsOilF) saturate(.92) contrast(1.04);";
    const weave = el("div", "abs", paint);
    weave.style.cssText = `inset:0;mix-blend-mode:multiply;opacity:.28;background:
      repeating-linear-gradient(0deg,rgba(60,40,20,.16) 0 1px,rgba(0,0,0,0) 1px 4px),repeating-linear-gradient(90deg,rgba(60,40,20,.14) 0 1px,rgba(0,0,0,0) 1px 4px);`;
    const edge = el("div", "abs", paint);   // stretched-canvas edge shadow
    edge.style.cssText = "inset:0;box-shadow:inset 0 0 90px rgba(30,15,4,.45);";
    // stroke geometry: rows of slightly curved, sloped bands that cover the frame
    const r = rng(4711), N = 11, strokes = [];
    for (let i = 0; i < N; i++) {
      const yc = -60 + i * 196 + (r() - 0.5) * 40;
      const dir = i % 2 ? -1 : 1;
      const order = Math.abs(i - 5);           // centre (his face) first, outward
      const jag = [...Array(41)].map(() => (r() - 0.5));
      strokes.push({ y0: yc + (r() - 0.5) * 120, y1: yc + (r() - 0.5) * 120, bow: (r() - 0.5) * 160, w: 250 + r() * 70, dir, t: 0.03 + order * 0.045 + r() * 0.02, jag });
    }
    return { paint, img, strokes, dm: svg.querySelector(".dm") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const url = L.srcUrl(k.ft); L.need(url);
    if (s.img.dataset.u !== url) { s.img.style.backgroundImage = `url("${url}")`; s.img.dataset.u = url; }
    // union of brush-stroke polygons as the reveal
    let path = "", full = true;
    s.strokes.forEach(S => {
      const p = oCubic(clamp((lt - S.t) / 0.26));
      if (p < 1) full = false;
      if (p <= 0.002) return;
      const M = 40, pts = [], back = [];
      for (let j = 0; j <= M; j++) {
        const u = j / M * p;
        const xx = S.dir > 0 ? lerp(-140, 1220, u) : lerp(1220, -140, u);
        const yy = lerp(S.y0, S.y1, u) + S.bow * Math.sin(Math.PI * u);
        // dry-brush taper at the tail and a rounded loaded head
        const head = Math.min(1, (p - u) * 14 + 0.25), tail = Math.min(1, u * 9 + 0.35);
        const hw = S.w / 2 * Math.min(head, tail);
        const jg = S.jag[j] * 26;
        pts.push(`${xx.toFixed(1)} ${(yy - hw + jg).toFixed(1)}`);
        back.push(`${xx.toFixed(1)} ${(yy + hw - jg * 0.7).toFixed(1)}`);
      }
      const poly = S.dir > 0 ? pts.concat(back.reverse()) : back.concat(pts.reverse());
      path += `M${poly.join(" L")} Z `;
    });
    const out = ioSine(clamp((lt - (d - 0.38)) / 0.36));
    const on = path.length > 0 && out < 1;
    vis(s.paint, on);
    if (!on) return;
    s.paint.style.clipPath = full && lt > 0.7 ? "none" : `path(nonzero, '${path}')`;
    s.paint.style.opacity = (1 - out).toFixed(3);
    s.dm.setAttribute("scale", (16 * (1 - 0.7 * out)).toFixed(2));
  },
});
