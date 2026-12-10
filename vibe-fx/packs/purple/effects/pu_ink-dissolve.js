// Ink Dissolve: he breaks apart into blooming clouds of aubergine ink and violet pigment that swirl, then pull back into him.
FX.def("pu_ink-dissolve", {
  name: "Ink Dissolve", cat: "person",
  desc: "He breaks apart like a drop of ink in water: his silhouette erodes into blooming aubergine and violet ink clouds that swirl around the empty set, then the ink draws back in and he re-forms.",
  use: "Openers, vanish-and-return beats, or any 'now you see me' moment on a clean backdrop.",
  needs: ["cut", "plate"],
  pre: 0.0, post: 0.08,
  sfx: [["pv-reverse", 0.0, -18], ["pv-shimmer", 0.12, -20, -0.2], ["pv-pad", 0.3, -22], ["pv-whoosh", 0.66, -18, 0.2], ["pv-glow", 0.98, -17]],
  setup(L) {
    const NS = "http://www.w3.org/2000/svg";
    const svg = el("div", "abs", L.IF);
    svg.innerHTML = `<svg width="0" height="0" style="position:absolute" xmlns="${NS}"><defs>
      <filter id="puInkA" x="0" y="0" width="1080" height="1920" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.0065 0.0085" numOctaves="4" seed="11" result="n"/>
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.6 0 0 0 -0.8" result="na"/>
        <feComponentTransfer in="na" result="m"><feFuncA class="fa" type="linear" slope="10" intercept="10"/></feComponentTransfer>
        <feTurbulence type="turbulence" baseFrequency="0.012" numOctaves="2" seed="4" result="d"/>
        <feDisplacementMap class="dm" in="SourceGraphic" in2="d" scale="0" xChannelSelector="R" yChannelSelector="G" result="s"/>
        <feComposite in="s" in2="m" operator="in"/>
      </filter>
      <filter id="puInkB" x="0" y="0" width="1080" height="1920" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.0065 0.0085" numOctaves="4" seed="11" result="n"/>
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.6 0 0 0 -0.8" result="na"/>
        <feComponentTransfer in="na" result="m"><feFuncA class="fa" type="linear" slope="10" intercept="10"/></feComponentTransfer>
        <feTurbulence type="turbulence" baseFrequency="0.012" numOctaves="2" seed="4" result="d"/>
        <feDisplacementMap class="dm" in="SourceAlpha" in2="d" scale="0" xChannelSelector="R" yChannelSelector="G" result="s"/>
        <feComposite in="s" in2="m" operator="in" result="sm"/>
        <feFlood flood-color="#120C30" result="c"/>
        <feComposite in="c" in2="sm" operator="in" result="ink"/>
        <feGaussianBlur in="ink" stdDeviation="4"/>
      </filter>
      <filter id="puInkSmoke" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.013 0.016" numOctaves="4" seed="23" result="t"/>
        <feDisplacementMap in="SourceGraphic" in2="t" scale="120" xChannelSelector="R" yChannelSelector="G" result="w"/>
        <feGaussianBlur in="w" stdDeviation="1.2"/>
      </filter></defs></svg>`;
    const fa = [...svg.querySelectorAll(".fa")], dm = [...svg.querySelectorAll(".dm")];
    // the ink-rim copy sits under the eroding person
    const rim = el("div", "person", L.IB); rim.style.filter = "url(#puInkB)";
    const me = el("div", "person", L.IB); me.style.filter = "url(#puInkA)";
    const cv = el("canvas", "", L.IF); cv.width = 1080; cv.height = 1920; cv.style.filter = "url(#puInkSmoke)";
    const g = cv.getContext("2d");
    // ink particles: born inside a body-shaped template, drift outward on a swirl
    const r = rng(9137), P = [];
    const zones = [[0.5, 0.075, 0.07, 0.06, 16], [0.5, 0.36, 0.33, 0.17, 56], [0.5, 0.68, 0.21, 0.2, 46], [0.5, 0.9, 0.24, 0.07, 16]];
    zones.forEach(([cx, cy, rx, ry, n]) => { for (let i = 0; i < n; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r());
      const kind = r();
      P.push({ u: cx + Math.cos(a) * rx * d, v: cy + Math.sin(a) * ry * d, dir: r() * Math.PI * 2, dist: 120 + r() * 330,
        lift: 40 + r() * 160, swirl: (r() - 0.5) * 2.4, rad: 30 + r() * 76, delay: r() * 0.18, ph: r() * 6.28,
        col: kind < 0.55 ? [13, 9, 34] : kind < 0.88 ? [110, 91, 214] : kind < 0.97 ? [185, 168, 242] : [255, 181, 71],
        al: kind < 0.55 ? 0.78 : kind < 0.88 ? 0.55 : kind < 0.97 ? 0.34 : 0.75 });
    } });
    P.forEach(p => { if (p.col[0] === 255) p.rad = 6 + p.rad * 0.08; });
    return { fa, dm, rim, me, cv, g, P };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    // u: 0 = intact, 1 = fully ink. Dissolve, swirl, re-form.
    const uin = ioCubic(clamp((lt - 0.05) / 0.42)), uout = ioCubic(clamp((lt - (d - 0.5)) / 0.42));
    const u = Math.min(uin, 1 - uout);
    const active = lt > 0.04 && lt < d - 0.06;
    vis(s.me, active); vis(s.rim, active); vis(s.cv, active);
    if (!active) return;
    L.plate(true); L.video({ hide: true });
    L.person(s.me); L.person(s.rim);
    // threshold: noise alpha above th survives. slope 10 = soft ink edge
    const th = lerp(-0.12, 1.4, u), S = 9;
    s.fa[0].setAttribute("intercept", (-th * S).toFixed(3)); s.fa[0].setAttribute("slope", S);
    s.fa[1].setAttribute("intercept", (-(th - 0.13) * S).toFixed(3)); s.fa[1].setAttribute("slope", S);
    const disp = (Math.sin(Math.PI * clamp(u * 1.05)) * 70).toFixed(1);
    s.dm.forEach(m => m.setAttribute("scale", disp));
    s.rim.style.opacity = (0.9 * clamp(u * 8)).toFixed(3);
    // clouds
    const g = s.g, [bx0, by0, bx1, by1] = k.body, bw = bx1 - bx0, bh = by1 - by0;
    g.clearRect(0, 0, 1080, 1920);
    const cx0 = (bx0 + bx1) / 2, cy0 = (by0 + by1) / 2;
    for (const p of s.P) {
      // each particle leaves a little after the noise front reaches it, and comes home a little early
      const q = Math.min(oCubic(clamp((lt - 0.06 - p.delay) / 0.5)), 1 - ioCubic(clamp((lt - (d - 0.58) + p.delay * 0.6) / 0.44)));
      if (q <= 0.002) continue;
      const ox = bx0 + p.u * bw, oy = by0 + p.v * bh;
      const sw = p.swirl * q + 0.5 * Math.sin(lt * 2.6 + p.ph) * q;
      const ang = p.dir + sw;
      let x = ox + Math.cos(ang) * p.dist * q, y = oy + Math.sin(ang) * p.dist * q * 0.7 - p.lift * q;
      // gentle rotation of the whole cloud around his centre
      const rot = 0.35 * q * Math.sin(lt * 1.6), dx = x - cx0, dy = y - cy0;
      x = cx0 + dx * Math.cos(rot) - dy * Math.sin(rot) * 0.4; y = cy0 + dy + dx * Math.sin(rot) * 0.25;
      const rad = p.rad * (0.35 + 0.9 * q), a = p.al * Math.sin(Math.PI * clamp(q * 0.98)) ** 0.6 * clamp(q * 3);
      const gr = g.createRadialGradient(x, y, 0, x, y, rad);
      const [cr, cg, cbb] = p.col;
      gr.addColorStop(0, `rgba(${cr},${cg},${cbb},${a.toFixed(3)})`);
      gr.addColorStop(0.45, `rgba(${cr},${cg},${cbb},${(a * 0.55).toFixed(3)})`);
      gr.addColorStop(1, `rgba(${cr},${cg},${cbb},0)`);
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
    }
  },
});
