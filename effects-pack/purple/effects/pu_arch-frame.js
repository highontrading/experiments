// Arch Frame: the frame closes into a tall arched doorway around him; everything outside becomes a deep plum wall.
FX.def("pu_arch-frame", {
  name: "Arch Frame", cat: "frame",
  desc: "A deep plum wall closes in from the edges and cuts a tall arched window around him, casting a soft shadow into the shot, with a pearl hairline that draws around the arch and a saffron keystone; then the arch opens back out.",
  use: "Editorial, gallery or 'portrait' moments: product drops, outfit features and any shot that should feel framed like a magazine page.",
  needs: [],
  params: { caption: "PORTRAIT  ·  VELVET HOUR  ·  N°09" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -17], ["pv-thump", 0.2, -15], ["pv-shimmer", 0.3, -21], ["pv-tick2", 0.62, -20], ["pv-reverse", 0.9, -20]],
  setup(L) {
    const NS = "http://www.w3.org/2000/svg";
    const w = el("div", "abs", L.OV);
    w.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    w.innerHTML = `<svg width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;left:0;top:0;overflow:visible">
      <defs>
        <linearGradient id="puArchWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B1340"/><stop offset=".55" stop-color="#140E31"/><stop offset="1" stop-color="#0E0A24"/></linearGradient>
        <radialGradient id="puArchLift" cx=".5" cy=".3" r=".7"><stop offset="0" stop-color="#6E5BD6" stop-opacity=".12"/><stop offset="1" stop-color="#6E5BD6" stop-opacity="0"/></radialGradient>
        <filter id="puArchSh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="22" stdDeviation="22" flood-color="#08041C" flood-opacity=".7"/></filter>
      </defs>
      <g filter="url(#puArchSh)"><path class="wall" fill="url(#puArchWall)" fill-rule="evenodd"/><path class="lift" fill="url(#puArchLift)" fill-rule="evenodd"/></g>
      <path class="hair" fill="none" stroke="rgba(245,241,250,.62)" stroke-width="2" pathLength="1" stroke-dasharray="1 1"/>
      <path class="key" fill="#FFB547"/>
    </svg>
    <div class="cap" style="position:absolute;left:112px;top:1480px;transform-origin:0 0;transform:rotate(-90deg);font:500 21px var(--mono);letter-spacing:.3em;color:var(--lilac);white-space:nowrap">${this.params.caption}</div>`;
    return { wall: w.querySelector(".wall"), lift: w.querySelector(".lift"), hair: w.querySelector(".hair"), key: w.querySelector(".key"), cap: w.querySelector(".cap") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    // S = 1 is the final arch; large S pushes the wall out past the frame edges
    const close = spring(lt - 0.01, 0.8, 16), open = iCubic(clamp((lt - (d - 0.24)) / 0.24));
    const S = lerp(2.7, 1, clamp(close, 0, 1.2)) + open * 2.6;
    const R0 = 338, CY0 = 578, OX = 540, OY = 1180;
    const r = R0 * S, cy = OY + (CY0 - OY) * S, x0 = OX - r, x1 = OX + r, yb = 2600;
    const arch = (rr, ins) => `M${(OX - rr + ins).toFixed(1)} ${yb} L${(OX - rr + ins).toFixed(1)} ${cy.toFixed(1)} A${(rr - ins).toFixed(1)} ${(rr - ins).toFixed(1)} 0 0 1 ${(OX + rr - ins).toFixed(1)} ${cy.toFixed(1)} L${(OX + rr - ins).toFixed(1)} ${yb} Z`;
    const outer = "M-400 -400 H1480 V2400 H-400 Z ";
    s.wall.setAttribute("d", outer + arch(r, 0));
    s.lift.setAttribute("d", outer + arch(r, 0));
    // hairline inside the arch draws itself, then retracts on exit
    const hd = ioCubic(clamp((lt - 0.26) / 0.5)) * (1 - open * 3);
    s.hair.setAttribute("d", `M${(x0 + 22).toFixed(1)} 1940 L${(x0 + 22).toFixed(1)} ${cy.toFixed(1)} A${(r - 22).toFixed(1)} ${(r - 22).toFixed(1)} 0 0 1 ${(x1 - 22).toFixed(1)} ${cy.toFixed(1)} L${(x1 - 22).toFixed(1)} 1940`);
    s.hair.setAttribute("stroke-dashoffset", (1 - clamp(hd)).toFixed(4));
    s.hair.style.opacity = clamp(hd * 4).toFixed(3);
    // keystone: a small saffron lozenge above the apex
    const ka = spring(lt - 0.36, 0.55, 18) * (1 - clamp(open * 4));
    const ky = cy - r - 30, ks = 13 * ka;
    s.key.setAttribute("d", `M540 ${(ky - ks * 1.5).toFixed(1)} L${(540 + ks).toFixed(1)} ${ky.toFixed(1)} L540 ${(ky + ks * 1.5).toFixed(1)} L${(540 - ks).toFixed(1)} ${ky.toFixed(1)} Z`);
    // caption on the wall
    const ca = clamp((lt - 0.34) / 0.2) * (1 - clamp(open * 3));
    s.cap.style.opacity = (0.9 * ca).toFixed(3);
    s.cap.style.transform = `rotate(-90deg) translateX(${((1 - oExpo(clamp((lt - 0.34) / 0.5))) * -60).toFixed(1)}px)`;
    // slow push inside the window
    const push = ioSine(clamp(lt / d)) * (1 - open);
    if (lt < d) L.cam({ s: 1 + 0.035 * push, ox: 540, oy: 1100 });
  },
});
