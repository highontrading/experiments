// Negative Split: a slanted ivory hairline sweeps across; everything on its left flips into a warm photo negative.
FX.def("rd_negative-split", {
  name: "Negative Split", cat: "camera",
  desc: "A slanted ivory hairline with a slider handle sweeps across the frame and flips everything on one side into a warm monochrome photo negative, then whips back out.",
  use: "Before/after, two sides of a story, 'the other side of me': a graphic split that keeps him in frame.",
  needs: [],
  params: { slant: 8 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whip", 0.0, -16, -0.4], ["pv-thump", 0.3, -15], ["pv-tick2", 0.62, -23], ["pv-whoosh", 0.92, -19, -0.4]],
  setup(L) {
    const neg = el("div", "abs", L.IF);
    neg.style.cssText = "left:0;top:0;width:1080px;height:1920px;background-size:1080px 1920px;";
    const line = el("div", "abs", L.IF);
    line.style.cssText = "left:-1px;top:-200px;width:2px;height:2320px;background:var(--ivory);box-shadow:0 0 18px rgba(242,237,227,.55);transform-origin:50% 50%";
    const handle = el("div", "abs", L.IF);
    handle.style.cssText = "left:-38px;top:-38px;width:76px;height:76px;border-radius:50%;background:rgba(11,7,8,.82);border:1.5px solid var(--ivory);box-shadow:0 16px 40px rgba(20,0,4,.5);display:flex;align-items:center;justify-content:center;gap:10px";
    handle.innerHTML = `<svg width="40" height="20" viewBox="0 0 40 20"><path d="M12 3 L4 10 L12 17 M28 3 L36 10 L28 17" fill="none" stroke="#E6CF9F" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    const mk = (t) => { const d = el("div", "abs", L.IF); d.style.cssText = "top:0;left:0;font:500 22px var(--mono);letter-spacing:.26em;white-space:nowrap;"; d.textContent = t; return d; };
    const ln = mk("NEGATIVE"), lp = mk("POSITIVE");
    ln.style.color = "var(--ink)"; lp.style.color = "var(--ivory)";
    return { neg, line, handle, ln, lp };
  },
  frame(k, L, s) {
    const P = this.params, tn = Math.tan(P.slant * Math.PI / 180);
    // line x at y = 960: springs in from the left, drifts, then whips back out
    const inP = spring(k.lt - 0.02, 0.72, 11);
    const outP = iCubic(clamp((k.lt - (k.d - 0.26)) / 0.24));
    const drift = ioSine(clamp((k.lt - 0.35) / 0.55));
    let xc = lerp(-160, 600, inP) - 90 * drift;
    xc = lerp(xc, -200, outP);
    // negative copy of the live frame, clipped to the left of the slanted line
    L.frameEl(s.neg);
    s.neg.style.filter = "grayscale(1) invert(1) contrast(1.3) brightness(.62) sepia(.42)";
    const xt = xc - 960 * tn, xb = xc + 960 * tn;      // x at y = 0 and y = 1920 (line leans right going down)
    s.neg.style.clipPath = `polygon(-40px 0, ${xt.toFixed(1)}px 0, ${xb.toFixed(1)}px 1920px, -40px 1920px)`;
    vis(s.neg, xc > -150);
    // hairline + handle
    s.line.style.transform = `translate(${xc.toFixed(1)}px, 0) rotate(${(-P.slant).toFixed(2)}deg)`;
    const hy = 1180, hx = xc + (hy - 960) * tn;
    const hs = spring(k.lt - 0.12, 0.6, 16) * (1 - outP);
    s.handle.style.transform = `translate(${hx.toFixed(1)}px, ${hy}px) scale(${hs.toFixed(3)})`;
    s.handle.style.opacity = clamp(hs * 2).toFixed(3);
    // side labels ride with the line
    const la = clamp((k.lt - 0.22) / 0.2) * (1 - outP);
    const ly = 1306, lx = xc + (ly - 960) * tn;
    fx(s.ln, la, 0, `translate(${(lx - 22 - 196 - (1 - la) * 20).toFixed(1)}px, ${ly}px)`);
    fx(s.lp, la, 0, `translate(${(lx + 26 + (1 - la) * 20).toFixed(1)}px, ${ly}px)`);
    // camera: a firm push on the hit, released on the way out
    L.cam({ s: 1 + 0.03 * clamp(inP) * (1 - outP), ox: 540, oy: 960 });
  },
});
