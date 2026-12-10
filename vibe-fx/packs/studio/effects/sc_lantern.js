// Paper Lantern: a round rice-paper lantern lowers on its cord from a small ceiling rose beside him, unfolding
// accordion-style as it drops (ribs spreading, paper puffing out between them); then the bulb flickers on and the
// lantern glows from inside, ribs silhouetted through the paper, with only a soft local halo on the wall.
FX.def("sc_lantern", {
  name: "Paper Lantern", cat: "decor",
  desc: "A round rice-paper lantern lowers on its cord beside him, unfolding accordion-style as it drops, then flickers on and glows warm from within, its wire ribs silhouetted through the fibrous paper and a soft halo blooming on the wall.",
  use: "Warm, cosy or idea moments: interiors, slow-living and design content, or a gentle 'lightbulb' beat.",
  needs: [],
  params: {},
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -21, -0.4], ["paper", 0.08, -18, -0.4], ["paper", 0.3, -22, -0.4], ["pv-click", 0.5, -17, -0.4], ["pv-glow", 0.52, -15, -0.4], ["pv-pad", 0.6, -24, -0.4], ["pv-reverse", 0.98, -20, -0.4]],
  setup(L) {
    const halo = el("div", "abs", L.IB);
    halo.style.cssText = "left:0;top:0;width:760px;height:760px;margin:-380px 0 0 -380px;border-radius:50%;background:radial-gradient(circle,rgba(255,240,218,.95) 0%,rgba(255,238,214,.62) 26%,rgba(250,232,210,.26) 48%,rgba(250,232,210,0) 70%);";
    const wrap = el("div", "abs", L.IB);
    wrap.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    wrap.innerHTML = `<svg width="1080" height="1920" style="position:absolute;left:0;top:0;overflow:visible">
      <defs>
        <radialGradient id="scLnOff" cx="38%" cy="34%" r="70%"><stop offset="0" stop-color="#FBFBF8"/><stop offset=".65" stop-color="#E6EAEA"/><stop offset="1" stop-color="#C9D1D4"/></radialGradient>
        <radialGradient id="scLnOn" cx="50%" cy="54%" r="62%"><stop offset="0" stop-color="#FFFDF6"/><stop offset=".35" stop-color="#FFF1DC"/><stop offset=".8" stop-color="#F6D9B6"/><stop offset="1" stop-color="#E4BC94"/></radialGradient>
        <filter id="scLnFib" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".012 .22" numOctaves="3" seed="8"/>
          <feColorMatrix values="0 0 0 0 .45  0 0 0 0 .4  0 0 0 0 .34  0 0 0 -1.4 .78"/></filter>
        <filter id="scLnBl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18"/></filter>
        <radialGradient id="scLnShade" cx="34%" cy="30%" r="80%"><stop offset=".45" stop-color="#27323C" stop-opacity="0"/><stop offset="1" stop-color="#3A2A1E" stop-opacity=".32"/></radialGradient>
        <clipPath id="scLnClip"><path class="cp"/></clipPath>
      </defs>
      <ellipse class="sh" fill="rgba(38,56,70,.22)" filter="url(#scLnBl)"/>
      <line class="cord" stroke="#27323C" stroke-width="2.2"/>
      <rect class="rose" width="54" height="12" rx="6" fill="#27323C"/>
      <g class="body">
        <path class="off" fill="url(#scLnOff)"/>
        <path class="on" fill="url(#scLnOn)"/>
        <g clip-path="url(#scLnClip)"><rect class="fib" filter="url(#scLnFib)"/><ellipse class="bulb" fill="#FFFFFF" filter="url(#scLnBl)"/><rect class="shd" fill="url(#scLnShade)"/></g>
        <g class="ribs" fill="none"></g>
        <path class="rim" fill="none" stroke="rgba(39,50,60,.3)" stroke-width="1.4"/>
        <rect class="cap" rx="4" fill="#27323C"/><rect class="cap2" rx="4" fill="var(--copper)"/>
      </g></svg>`;
    const q = (c) => wrap.querySelector(c);
    return { halo, wrap, sh: q(".sh"), cord: q(".cord"), rose: q(".rose"), body: q(".body"), off: q(".off"), on: q(".on"), cp: q(".cp"), fib: q(".fib"), bulb: q(".bulb"),
      ribs: q(".ribs"), shd: q(".shd"), rim: q(".rim"), cap: q(".cap"), cap2: q(".cap2") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const X = 300, TOP = 362, R = 150, CY1 = 660;
    // lower + unfold; exit = light off, fold and rise
    const lo = ioCubic(clamp(lt / 0.46)), xo = iCubic(clamp((lt - (d - 0.24)) / 0.22));
    const un = clamp(spring(lt - 0.06, 0.62, 13)) * (1 - xo) + 0.06;
    const u = Math.min(1.04, un);                                    // vertical opening of the accordion
    const cy = lerp(lerp(TOP + 30, CY1, lo), TOP + 40, xo);
    const sw = 2.2 * Math.sin((lt - 0.4) * 6.5) * Math.exp(-(lt - 0.4) * 2.5) * (lt > 0.4 ? 1 : 0);
    const cx = X + sw * 6;
    const ry = R * u, rx = R * (0.94 + 0.06 * u);
    // accordion silhouette: scalloped between ribs (paper puffs out between the wires)
    const N = 14, lat = (i) => -Math.PI / 2 + Math.PI * (i / N);
    const pt = (a, puff) => [cx + Math.cos(a) * rx * puff, cy + Math.sin(a) * ry];
    let lp = `M ${cx.toFixed(1)} ${(cy - ry).toFixed(1)}`;
    for (let i = 0; i < N; i++) { const a1 = lat(i + 1), am = (lat(i) + a1) / 2, p1 = pt(a1, 1), pm = pt(am, 1.05 + 0.025 * u);
      lp += ` Q ${pm[0].toFixed(1)} ${pm[1].toFixed(1)} ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}`; }
    for (let i = N; i > 0; i--) { const a0 = lat(i - 1), am = (lat(i) + a0) / 2, p0 = pt(a0, 1), pm = pt(am, 1.05 + 0.025 * u);
      lp += ` Q ${(2 * cx - pm[0]).toFixed(1)} ${pm[1].toFixed(1)} ${(2 * cx - p0[0]).toFixed(1)} ${p0[1].toFixed(1)}`; }
    lp += " Z";
    [s.off, s.on, s.cp, s.rim].forEach(e => e.setAttribute("d", lp));
    // ribs: horizontal wire hoops (front arcs), drawn as half-ellipses
    const lit = clamp((lt - 0.5) / 0.12) * (lt < 0.56 ? (Math.floor(lt * 60) % 3 ? 1 : 0.3) : 1) * (1 - clamp((lt - (d - 0.26)) / 0.06));
    let rb = "";
    for (let i = 1; i < N; i++) {
      const a = lat(i), y = cy + Math.sin(a) * ry, w = Math.cos(a) * rx, h = Math.max(1, w * 0.09 * u);
      rb += `<path d="M ${(cx - w).toFixed(1)} ${y.toFixed(1)} A ${w.toFixed(1)} ${h.toFixed(1)} 0 0 0 ${(cx + w).toFixed(1)} ${y.toFixed(1)}" stroke="rgba(${lit > 0.5 ? "110,65,38" : "39,50,60"},${(0.22 + 0.28 * lit).toFixed(2)})" stroke-width="${(1.3 + 0.5 * lit).toFixed(2)}"/>`;
    }
    if (s.ribs.dataset.h !== rb) { s.ribs.innerHTML = rb; s.ribs.dataset.h = rb; }
    s.on.setAttribute("opacity", lit.toFixed(3));
    s.fib.setAttribute("x", cx - rx - 10); s.fib.setAttribute("y", cy - ry - 10); s.fib.setAttribute("width", 2 * rx + 20); s.fib.setAttribute("height", 2 * ry + 20);
    s.fib.setAttribute("opacity", (0.55 + 0.25 * lit).toFixed(3));
    ["x", "y", "width", "height"].forEach((a, i) => s.shd.setAttribute(a, [cx - rx - 12, cy - ry - 12, 2 * rx + 24, 2 * ry + 24][i]));
    s.bulb.setAttribute("cx", cx); s.bulb.setAttribute("cy", cy + ry * 0.05); s.bulb.setAttribute("rx", 70 * u); s.bulb.setAttribute("ry", 60 * u); s.bulb.setAttribute("opacity", (0.9 * lit).toFixed(3));
    // caps, cord, rose
    s.cap.setAttribute("x", cx - 34); s.cap.setAttribute("y", cy - ry - 8); s.cap.setAttribute("width", 68); s.cap.setAttribute("height", 12);
    s.cap2.setAttribute("x", cx - 24); s.cap2.setAttribute("y", cy + ry - 3); s.cap2.setAttribute("width", 48); s.cap2.setAttribute("height", 9);
    s.cord.setAttribute("x1", X); s.cord.setAttribute("y1", TOP + 6); s.cord.setAttribute("x2", cx.toFixed(1)); s.cord.setAttribute("y2", (cy - ry - 4).toFixed(1));
    s.rose.setAttribute("x", X - 27); s.rose.setAttribute("y", TOP - 2);
    const ap = clamp(lt / 0.08) * (1 - clamp((lt - (d - 0.06)) / 0.06));
    s.wrap.style.opacity = ap.toFixed(3);
    // wall shadow (offset right, key from screen-left) fades as the light comes on
    s.sh.setAttribute("cx", cx + 46); s.sh.setAttribute("cy", cy + 40); s.sh.setAttribute("rx", rx * 0.9); s.sh.setAttribute("ry", ry * 0.9);
    s.sh.setAttribute("opacity", (0.8 * (1 - 0.6 * lit)).toFixed(3));
    // halo on the wall: local only
    s.halo.style.transform = `translate(${cx.toFixed(1)}px,${cy.toFixed(1)}px) scale(${(0.6 + 0.4 * lit).toFixed(3)})`;
    s.halo.style.opacity = (lit * ap).toFixed(3);
  },
});
