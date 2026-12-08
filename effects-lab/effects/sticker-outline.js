// Sticker Outline: he becomes a die-cut vinyl sticker: thick ivory border, glossy edge, peeling up off the shot with a deep shadow.
FX.def("sticker-outline", {
  name: "Sticker Outline", cat: "person",
  desc: "The speaker pops into a die-cut vinyl sticker: a thick rounded ivory border grows around the cut-out, a glossy highlight travels along its edge and the sticker peels up off the shot on a deep soft shadow, then smooths back down.",
  use: "Playful brand moments, merch and 'stick with me' beats, or to make the speaker feel like a collectible.",
  needs: ["cut", "plate", "head"],
  params: { border: 15 },   // die-cut border thickness in px (0..40)
  pre: 0.0, post: 0.1,
  sfx: [["pv-pop", 0.03, -13], ["paper", 0.05, -21], ["pv-glow", 0.3, -22], ["paper", 0.98, -24], ["pv-pop2", 1.06, -22]],
  setup(L) {
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("width", 0); svg.setAttribute("height", 0); svg.style.position = "absolute";
    svg.innerHTML = `<defs><filter id="stk-f" filterUnits="userSpaceOnUse" x="-80" y="-80" width="1240" height="2160" color-interpolation-filters="sRGB">
        <feMorphology class="dil" in="SourceAlpha" operator="dilate" radius="12" result="d"/>
        <feGaussianBlur in="d" stdDeviation="4" result="db"/>
        <feComponentTransfer in="db" result="o"><feFuncA type="linear" slope="7" intercept="-2.6"/></feComponentTransfer>
        <feFlood flood-color="#F2EDE3" result="iv"/><feComposite in="iv" in2="o" operator="in" result="out"/>
        <feGaussianBlur in="o" stdDeviation="7" result="bump"/>
        <feSpecularLighting class="spec" in="bump" surfaceScale="5" specularConstant="1" specularExponent="26" lighting-color="#FFFFFF" result="sp">
          <fePointLight class="lt" x="200" y="300" z="260"/></feSpecularLighting>
        <feComposite in="sp" in2="o" operator="in" result="sp2"/>
        <feComponentTransfer in="sp2" result="gloss"><feFuncA class="ga" type="linear" slope=".55"/></feComponentTransfer>
        <feGaussianBlur class="sb" in="o" stdDeviation="16" result="s1"/>
        <feOffset class="so" in="s1" dx="10" dy="26" result="s2"/>
        <feFlood flood-color="#000" class="sf" flood-opacity=".6"/><feComposite in2="s2" operator="in" result="sh"/>
        <feMerge><feMergeNode in="sh"/><feMergeNode in="out"/><feMergeNode in="SourceGraphic"/><feMergeNode in="gloss"/></feMerge>
      </filter></defs>`;
    L.IB.appendChild(svg);
    const p = el("div", "person", L.IB);
    p.style.filter = "url(#stk-f)";
    const q = (c) => svg.querySelector("." + c);
    return { border: clamp(+this.params.border || 0, 0, 40), p, dil: q("dil"), lt: q("lt"), ga: q("ga"), sb: q("sb"), so: q("so"), sf: q("sf") };
  },
  frame(k, L, s) {
    const lt = k.lt, [hx, ht] = k.head;
    const ex = ioCubic(clamp((k.t - (k.t1 - 0.24)) / 0.22));        // settles back down, done just before t1
    const pop = spring(lt - 0.03, 0.42, 20) * (1 - ex);              // border: snappy with overshoot
    const lift = spring(lt - 0.05, 0.6, 13) * (1 - ex);              // peel up
    L.video({ hide: true });
    L.plate(true, `brightness(${(1 - 0.22 * lift).toFixed(3)})`);
    L.person(s.p);
    const R = Math.max(0, s.border * pop);
    s.dil.setAttribute("radius", R.toFixed(2));
    // lift: scale from below the frame, slight tilt, shadow drifts and softens as it rises
    const drift = clamp((lt - 0.25) / 0.7);
    const sc = 1 + 0.03 * lift, rot = (-1.0 - 1.0 * drift) * lift;
    s.p.style.transformOrigin = `${hx.toFixed(0)}px 720px`;
    s.p.style.transform = `scale(${sc.toFixed(4)}) rotate(${rot.toFixed(3)}deg)`;
    s.so.setAttribute("dx", (4 + 14 * lift).toFixed(2)); s.so.setAttribute("dy", (8 + 30 * lift).toFixed(2));
    s.sb.setAttribute("stdDeviation", (6 + 16 * lift).toFixed(2));
    s.sf.setAttribute("flood-opacity", (0.8 * clamp(pop * 1.2)).toFixed(3));
    // glossy light glides along the die-cut edge
    const lx = lerp(hx - 420, hx + 460, ioSine(clamp((lt - 0.1) / 0.85))), ly = lerp(ht - 200, ht + 900, ioSine(clamp((lt - 0.1) / 0.85)));
    s.lt.setAttribute("x", lx.toFixed(1)); s.lt.setAttribute("y", ly.toFixed(1));
    s.ga.setAttribute("slope", (0.6 * clamp(pop)).toFixed(3));
    if (ex >= 0.999) { vis(s.p, false); L.plate(false); L.video({ hide: false }); } else vis(s.p, true);
  },
});
