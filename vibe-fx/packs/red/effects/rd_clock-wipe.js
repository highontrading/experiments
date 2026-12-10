// Clock Wipe: an ivory clock hand sweeps a full turn from twelve, wiping the shot to a silver monochrome; after a
// beat it sweeps round again and brings the crimson back, over a faint ring of minute ticks.
FX.def("rd_clock-wipe", {
  name: "Clock Wipe", cat: "frame",
  desc: "An ivory clock hand sweeps a full turn from twelve o'clock, wiping the shot into a silver monochrome; after a beat it sweeps round again and brings the crimson back, over a faint ring of minute ticks.",
  use: "Time jumps, 'before and after', flashbacks and pacing beats: a classic film transition made precise and modern.",
  needs: [],
  params: { cx: 540, cy: 980 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.02, -18], ["pv-tick", 0.44, -20], ["pv-tick2", 0.6, -23], ["pv-reverse", 0.66, -20], ["pv-tick", 1.1, -21]],
  setup(L) {
    const P = this.params;
    const mono = el("div", "abs", L.IF);
    mono.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const shade = el("div", "abs", L.IF);           // a soft shadow trailing the hand
    shade.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const ring = el("div", "abs", L.OV);
    const R = 400;
    let ticks = "";
    for (let i = 0; i < 60; i++) { const a = i * 6 * Math.PI / 180, big = i % 5 === 0, r0 = big ? R - 30 : R - 14;
      ticks += `<line x1="${(P.cx + Math.sin(a) * r0).toFixed(1)}" y1="${(P.cy - Math.cos(a) * r0).toFixed(1)}" x2="${(P.cx + Math.sin(a) * R).toFixed(1)}" y2="${(P.cy - Math.cos(a) * R).toFixed(1)}" stroke="#F2EDE3" stroke-width="${big ? 2.5 : 1.4}" opacity="${big ? .85 : .45}"/>`; }
    ring.innerHTML = `<svg width="1080" height="1920" style="position:absolute;left:0;top:0">${ticks}</svg>`;
    const hand = el("div", "abs", L.OV);
    hand.style.cssText = `left:${P.cx - 2}px;top:${P.cy - 1500}px;width:4px;height:1540px;transform-origin:2px 1500px;`;
    hand.innerHTML = `<div style="position:absolute;left:0;top:0;width:4px;height:1540px;border-radius:2px;background:linear-gradient(180deg,rgba(242,237,227,.0) 0%,rgba(242,237,227,.95) 40%,#F2EDE3 100%);box-shadow:0 0 0 1px rgba(20,0,4,.08),6px 0 18px rgba(20,0,4,.45)"></div>`;
    const pin = el("div", "abs", L.OV);
    pin.style.cssText = `left:${P.cx - 13}px;top:${P.cy - 13}px;width:26px;height:26px;border-radius:50%;background:var(--champagne);box-shadow:0 0 0 6px rgba(11,7,8,.55),0 8px 18px rgba(20,0,4,.5);`;
    return { mono, shade, ring, hand, pin };
  },
  frame(k, L, s) {
    const P = this.params, lt = k.lt;
    // two full turns: colour -> mono, beat, mono -> colour
    const t1 = ioCubic(clamp((lt - 0.04) / 0.44)), t2 = ioCubic(clamp((lt - 0.66) / 0.44));
    const sector = (a0, a1) => {      // polygon covering the clockwise sector a0 -> a1 (radians from twelve)
      if (a1 - a0 <= 0.0005) return "polygon(0 0,0 0,0 0)";
      const pts = [`${P.cx}px ${P.cy}px`], Rr = 2600, n = Math.max(2, Math.ceil((a1 - a0) / 0.2));
      for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; pts.push(`${(P.cx + Math.sin(a) * Rr).toFixed(1)}px ${(P.cy - Math.cos(a) * Rr).toFixed(1)}px`); }
      return `polygon(${pts.join(",")})`;
    };
    const TAU = Math.PI * 2;
    let a0, a1, handA;
    if (lt < 0.66) { a0 = 0; a1 = t1 * TAU; handA = t1 * TAU; }
    else { a0 = t2 * TAU; a1 = TAU; handA = t2 * TAU; }
    const live = a1 - a0 > 0.0005;
    vis(s.mono, live);
    if (live) {
      L.frameEl(s.mono);
      fx(s.mono, 1, 0);
      s.mono.style.filter = "grayscale(1) contrast(1.18) brightness(1.04) sepia(.08)";
      s.mono.style.clipPath = sector(a0, a1);
    }
    // trailing shade: a narrow wedge just behind the hand while it moves
    const moving = (lt > 0.04 && lt < 0.48) || (lt > 0.66 && lt < 1.1);
    const sp = moving ? Math.sin((lt < 0.66 ? t1 : t2) * Math.PI) : 0;
    s.shade.style.background = `conic-gradient(from ${(handA * 180 / Math.PI - 24).toFixed(2)}deg at ${P.cx}px ${P.cy}px, rgba(20,0,4,0) 0deg, rgba(20,0,4,${(0.28 * sp).toFixed(3)}) 24deg, rgba(20,0,4,0) 24.5deg)`;
    s.shade.style.opacity = sp > 0.01 ? "1" : "0";
    // hand, pin, ring
    const q = lt < 0.66 ? clamp((lt - 0.04) / 0.44) : clamp((lt - 0.66) / 0.44);
    const e = clamp(q * 10) * clamp((1 - q) * 6) * (lt < 0.03 ? 0 : 1);
    fx(s.hand, e, 0, `rotate(${(handA * 180 / Math.PI).toFixed(3)}deg)`);
    const pe = spring(lt, 0.55, 18) * (1 - k.out(0.14, iCubic));
    fx(s.pin, clamp(pe * 2), 0, `scale(${pe.toFixed(3)})`);
    const re = k.env(0.3, 0.2, oCubic, iCubic);
    fx(s.ring, 0.9 * re, 0, `scale(${(0.96 + 0.04 * re).toFixed(4)})`);
    s.ring.style.transformOrigin = `${P.cx}px ${P.cy}px`;
  },
});
