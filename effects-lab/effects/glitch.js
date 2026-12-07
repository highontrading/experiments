// Glitch: three short, precise digital hits: true RGB channel split, displaced slice bands and a time-slipped strip, with a decaying aftershock.
FX.def("glitch", {
  name: "Glitch", cat: "camera",
  desc: "Three short digital hits tear through the shot: true red/green/blue channel separation, sliced bands that shear sideways (one slipping back in time) and a decaying chromatic aftershock, each lasting only a few frames.",
  use: "Transitions, tension, 'wait, what?' beats and tech or AI topics; use it sparingly as punctuation.",
  needs: [],
  pre: 0.0, post: 0.0,
  sfx: [["glitch", 0.04, -16], ["pv-tick2", 0.05, -20], ["glitch", 0.62, -20, -0.3], ["glitch", 1.16, -15, 0.3], ["pv-thump", 1.2, -16]],
  setup(L) {
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("width", "0"); svg.setAttribute("height", "0"); svg.style.position = "absolute";
    svg.innerHTML = `<defs><filter id="glRGB" x="0" y="0" width="1080" height="1920" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
      <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r"/>
      <feOffset class="or" in="r" dx="0" dy="0" result="ro"/>
      <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g"/>
      <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b"/>
      <feOffset class="ob" in="b" dx="0" dy="0" result="bo"/>
      <feComposite in="ro" in2="g" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" result="rg"/>
      <feComposite in="rg" in2="bo" operator="arithmetic" k1="0" k2="1" k3="1" k4="0"/>
    </filter></defs>`;
    L.BG.appendChild(svg);
    const base = el("div", "abs", L.BG);
    base.style.cssText = "left:0;top:0;width:1080px;height:1920px;filter:url(#glRGB);transform:scale(1.02);transform-origin:50% 50%;";
    const bands = [...Array(7)].map(() => { const b = el("div", "abs", L.BG);
      b.style.cssText = "left:0;top:0;width:1080px;height:1920px;filter:url(#glRGB);"; return b; });
    const line = el("div", "abs", L.OV);
    line.style.cssText = "left:0;width:1080px;height:2px;background:rgba(242,237,227,.85);mix-blend-mode:screen;";
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:72px;top:1500px;font:500 22px var(--mono);letter-spacing:.24em;color:var(--ivory);white-space:nowrap;";
    lab.innerHTML = `<span style="display:inline-block;width:9px;height:9px;background:var(--ember);margin-right:14px;vertical-align:2px"></span><span class="v">RESYNC</span>`;
    return { svg, or: svg.querySelector(".or"), ob: svg.querySelector(".ob"), base, bands, line, lab, v: lab.querySelector(".v") };
  },
  frame(k, L, s) {
    const lt = k.lt, F = k.F;
    // bursts: [start (s), frames, strength]
    const B = [[0.04, 5, 1.0], [0.62, 3, 0.55], [1.16, 4, 0.9]];
    let hit = 0, after = 0, bi = -1;
    B.forEach(([t0, n, st], i) => {
      const fIn = (lt - t0) * 30;
      if (fIn >= 0 && fIn < n) { const r = rng(F * 7 + i * 101); hit = st * (0.6 + 0.4 * r()); bi = i; }
      if (fIn >= n) after = Math.max(after, st * Math.exp(-(fIn - n) / 5));
    });
    const split = hit > 0 ? 4 + 11 * hit : 4 * after;
    const active = (hit > 0 || split > 0.4) && lt < k.d;
    vis(s.base, active);
    s.bands.forEach(b => vis(b, false));
    vis(s.line, hit > 0); fx(s.lab, 0);
    if (!active) return;
    const r = rng(F * 13 + 3);
    L.video({ hide: true });
    L.frameEl(s.base);
    s.or.setAttribute("dx", split.toFixed(2)); s.ob.setAttribute("dx", (-split * 0.8).toFixed(2));
    s.or.setAttribute("dy", (hit > 0 ? (r() - 0.5) * 6 : 0).toFixed(2));
    if (hit > 0) {
      // camera jolt
      L.cam({ x: (r() - 0.5) * 22 * hit, y: (r() - 0.5) * 10 * hit, s: 1 + 0.02 * hit * r() });
      // sheared slice bands; one slips back in time
      const nb = 3 + Math.floor(r() * 4);
      for (let i = 0; i < nb; i++) {
        const b = s.bands[i]; vis(b, true);
        const y = 380 + r() * 1300, h = 8 + Math.pow(r(), 2) * 150, dx = (r() < 0.5 ? -1 : 1) * (18 + r() * 150) * hit;
        L.frameEl(b, i === 0 ? Math.max(0, k.ft - 7) : k.ft);
        b.style.clipPath = `inset(${y.toFixed(0)}px 0 ${(1920 - y - h).toFixed(0)}px 0)`;
        b.style.transform = `translateX(${dx.toFixed(1)}px)`;
      }
      s.line.style.top = (420 + r() * 1200).toFixed(0) + "px";
      s.line.style.opacity = (0.4 + 0.6 * r()).toFixed(3);
      fx(s.lab, 1, 0, `translateX(${((r() - 0.5) * 16 * hit).toFixed(1)}px)`);
      txt(s.v, bi === 2 ? "RESYNC · OK" : `RESYNC · ${String(Math.floor(r() * 9000 + 1000))}`);
    }
  },
});
