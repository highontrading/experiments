// Circle Type: two counter-rotating rings of type orbit his head like a spinning badge, set behind him on the paper.
FX.def("pu_circle-type", {
  name: "Circle Type", cat: "text",
  desc: "Two counter-rotating rings of type, an italic serif line and a tracked mono line, spin in around his head like a badge stamped on the backdrop, passing behind his shoulders.",
  use: "Names, handles, slogans and brand lines: any short phrase that should feel like a logo or a seal around the speaker.",
  needs: ["cut", "head"],
  params: { outer: "Circle Type • Set in the round •", inner: "VIBE FX • VOL.08 • NO.03 • TEXT & TITLES •" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -16], ["pv-shimmer", 0.08, -20], ["pv-tick2", 0.3, -22], ["pv-reverse", 0.94, -19]],
  setup(L) {
    const NS = "http://www.w3.org/2000/svg";
    const R1 = 232, R2 = 178;
    const circ = (r) => `M0 ${-r} a${r} ${r} 0 1 1 0 ${2 * r} a${r} ${r} 0 1 1 0 ${-2 * r}`;
    const wrap = el("div", "abs", L.IB);
    wrap.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    wrap.innerHTML = `<svg width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;left:0;top:0;overflow:visible">
      <defs>
        <path id="ct-p1" d="${circ(R1)}"/><path id="ct-p2" d="${circ(R2)}"/>
        <radialGradient id="ct-shade" r="50%"><stop offset=".45" stop-color="#0D0A1C" stop-opacity="0"/><stop offset=".72" stop-color="#0D0A1C" stop-opacity=".26"/><stop offset="1" stop-color="#0D0A1C" stop-opacity="0"/></radialGradient>
        <radialGradient id="ct-glow" r="50%"><stop offset="0" stop-color="#F5F1FA" stop-opacity=".16"/><stop offset="1" stop-color="#F5F1FA" stop-opacity="0"/></radialGradient>
      </defs>
      <g class="ring">
        <circle r="330" fill="url(#ct-shade)"/>
        <circle r="250" fill="url(#ct-glow)"/>
        <circle class="h1" r="270" fill="none" stroke="#F5F1FA" stroke-opacity=".34" stroke-width="1.5"/>
        <circle class="h2" r="205" fill="none" stroke="#B9A8F2" stroke-opacity=".45" stroke-width="1.2"/>
        <circle class="h3" r="152" fill="none" stroke="#F5F1FA" stroke-opacity=".22" stroke-width="1" stroke-dasharray="2 9"/>
        <g class="o"><text style="font-family:Serif;font-style:italic;font-size:52px" fill="#F5F1FA">
          <textPath href="#ct-p1" textLength="${(2 * Math.PI * R1 - 6).toFixed(1)}" lengthAdjust="spacing">Circle Type <tspan fill="#FFB547">•</tspan> Set in the round • Circle Type • Set in the round •</textPath></text></g>
        <g class="i"><text style="font-family:Mono;font-weight:500;font-size:20px;letter-spacing:.2em" fill="#B9A8F2">
          <textPath href="#ct-p2" textLength="${(2 * Math.PI * R2 - 4).toFixed(1)}" lengthAdjust="spacing">VIBE FX • VOL.08 • NO.03 • TEXT &amp; TITLES • VIBE FX • VOL.08 • NO.03 • TEXT &amp; TITLES •</textPath></text></g>
      </g></svg>`;
    const g = wrap.querySelector(".ring");
    // dash-draw lengths for the hairlines
    const hs = [[".h1", 270], [".h2", 205]].map(([c, r]) => { const e = g.querySelector(c); const len = 2 * Math.PI * r;
      e.setAttribute("stroke-dasharray", `${len} ${len}`); return [e, len]; });
    return { wrap, g, o: g.querySelector(".o"), i: g.querySelector(".i"), h3: g.querySelector(".h3"), hs };
  },
  frame(k, L, s) {
    L.cut(true);
    L.hud("min");     // the ring needs the space under the top row
    const lt = k.lt, [hx, ht, hw, chin] = k.head;
    const cx = hx, cy = (ht + chin) / 2 + 8;
    const sp = spring(lt - 0.02, 0.7, 12);
    const ex = k.out(0.22, iCubic);
    const sc = (0.72 + 0.28 * sp) * (1 + 0.14 * ex);
    // spin: fast arrival that decelerates into a steady cruise, then accelerates out
    const base = lt * 72;
    const arrive = (1 - oExpo(clamp(lt / 0.55))) * 150;
    const leave = ex * ex * 120;
    const a1 = base - arrive + leave, a2 = -base * 1.3 + arrive * 0.8 - leave;
    s.g.setAttribute("transform", `translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(${sc.toFixed(4)})`);
    s.o.setAttribute("transform", `rotate(${a1.toFixed(2)})`);
    s.i.setAttribute("transform", `rotate(${a2.toFixed(2)})`);
    s.h3.setAttribute("transform", `rotate(${(base * 0.6).toFixed(2)})`);
    const draw = ioCubic(clamp((lt - 0.04) / 0.5));
    s.hs.forEach(([e, len], j) => e.setAttribute("stroke-dashoffset", (len * (1 - draw) * (j ? -1 : 1)).toFixed(1)));
    const op = Math.min(clamp(sp * 1.4), 1 - ex);
    s.wrap.style.opacity = op.toFixed(3);
    s.wrap.style.filter = (ex > 0.01 || sp < 0.7) ? `blur(${((1 - clamp(sp * 1.3)) * 8 + ex * 10).toFixed(2)}px)` : "none";
  },
});
