// Frosted Glass: a beaded frosted pane slides across the whole frame, then a finger-wiped clear streak reveals his face (and a second, shorter one his arms).
FX.def("pu_frosted-glass", {
  name: "Frosted Glass", cat: "person",
  desc: "A pane of beaded frosted glass glides across the frame and fogs everything to soft violet light, then a finger-wiped streak clears a sharp band across his face, with wet edges and water beads, before the pane slides away.",
  use: "Mystery reveals, 'look closer' moments, weather and mood beats, or as an elegant reveal of the speaker.",
  needs: ["head"],
  pre: 0.0, post: 0.1,
  sfx: [["pv-glass", 0.0, -16, 0.5], ["pv-whoosh", 0.02, -18, 0.4], ["pv-pad", 0.2, -24], ["pv-swipe", 0.44, -16, -0.3], ["pv-shimmer", 0.62, -22, 0.3], ["pv-swipe", 0.86, -19, 0.2], ["pv-reverse", 1.42, -18, -0.4]],
  setup(L) {
    // static frost texture: fine condensation beads (pre-rendered once)
    const tx = document.createElement("canvas"); tx.width = 540; tx.height = 960;
    const g = tx.getContext("2d"), r = rng(9091);
    for (let i = 0; i < 2600; i++) { const x = r() * 540, y = r() * 960, rr = 0.4 + Math.pow(r(), 3) * 3.2;
      g.fillStyle = `rgba(255,255,255,${(0.05 + r() * 0.2).toFixed(3)})`; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill();
      if (rr > 1.6) { g.fillStyle = "rgba(255,255,255,.55)"; g.beginPath(); g.arc(x - rr * 0.35, y - rr * 0.35, rr * 0.3, 0, 7); g.fill(); } }
    const url = tx.toDataURL("image/png"); L.need(url);
    const pane = el("div", "abs", L.IF);
    pane.style.cssText = `left:0;top:0;width:1080px;height:1920px;backdrop-filter:blur(26px) saturate(1.15) brightness(1.06);-webkit-backdrop-filter:blur(26px) saturate(1.15) brightness(1.06);
      background:url("${url}") 0 0/540px 960px, linear-gradient(165deg,rgba(242,236,255,.26),rgba(185,168,242,.12) 45%,rgba(245,241,250,.2));`;
    const edge = el("div", "abs", pane);
    edge.style.cssText = "left:-2px;top:0;width:4px;height:1920px;background:linear-gradient(180deg,rgba(255,181,71,0),rgba(255,181,71,.95) 30%,rgba(255,236,200,1) 50%,rgba(255,181,71,.95) 70%,rgba(255,181,71,0));box-shadow:0 0 24px 4px rgba(255,181,71,.45);";
    const bev = el("div", "abs", pane);
    bev.style.cssText = "left:4px;top:0;width:26px;height:1920px;background:linear-gradient(90deg,rgba(255,255,255,.28),rgba(255,255,255,0));";
    const bevR = el("div", "abs", pane);
    bevR.style.cssText = "right:0;top:0;width:30px;height:1920px;background:linear-gradient(270deg,rgba(255,255,255,.3),rgba(255,255,255,0));box-shadow:inset -2px 0 0 rgba(245,241,250,.75);";
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("width", "1080"); svg.setAttribute("height", "1920"); svg.setAttribute("viewBox", "0 0 1080 1920");
    svg.style.cssText = "position:absolute;left:0;top:0;overflow:visible";
    svg.innerHTML = `<defs>
        <filter id="puFgSoft" filterUnits="userSpaceOnUse" x="-200" y="-200" width="1480" height="2320"><feGaussianBlur stdDeviation="7"/></filter>
        <filter id="puFgRim" filterUnits="userSpaceOnUse" x="-200" y="-200" width="1480" height="2320"><feGaussianBlur stdDeviation="3"/></filter>
        <radialGradient id="puFgBead" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".3" stop-color="#F5F1FA" stop-opacity=".18"/><stop offset=".8" stop-color="#F5F1FA" stop-opacity=".06"/><stop offset="1" stop-color="#F5F1FA" stop-opacity=".5"/></radialGradient>
        <mask id="puFgM" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920"><g class="mg">
          <path class="p1" fill="none" stroke="#fff" stroke-width="164" stroke-linecap="round" filter="url(#puFgSoft)"/>
          <path class="p2" fill="none" stroke="#fff" stroke-width="118" stroke-linecap="round" filter="url(#puFgSoft)"/></g></mask></defs>
      <g class="rim"><path class="r1" fill="none" stroke="rgba(255,255,255,.2)" stroke-width="176" stroke-linecap="round" filter="url(#puFgRim)"/>
        <path class="r2" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="130" stroke-linecap="round" filter="url(#puFgRim)"/></g>
      <image class="im" x="0" y="0" width="1080" height="1920" preserveAspectRatio="none" mask="url(#puFgM)"/>
      <g class="beads"></g>`;
    pane.appendChild(svg);
    const q = (c) => svg.querySelector(c);
    return { pane, edge, svg, mg: q(".mg"), p1: q(".p1"), p2: q(".p2"), r1: q(".r1"), r2: q(".r2"), rim: q(".rim"), im: q(".im"), beads: q(".beads"), url };
  },
  frame(k, L, s) {
    const lt = k.lt;
    if (lt >= k.d) { vis(s.pane, false); return; }
    vis(s.pane, true);
    L.need(s.url);
    const [hx, ht, , chin] = k.head;
    // pane travel: in from the right with a soft spring, out to the left
    const pin = spring(lt, 0.82, 12), pout = iCubic(clamp((lt - (k.d - 0.3)) / 0.3));
    const px = (1 - pin) * 1120 - pout * 1140;
    s.pane.style.transform = `translateX(${px.toFixed(1)}px)`;
    // wipe paths (built once per frame from the head track, in pane coords)
    const fy = (ht + chin) / 2 + 6;
    const d1 = `M ${hx - 270} ${fy + 58} C ${hx - 140} ${fy - 30}, ${hx + 90} ${fy + 22}, ${hx + 262} ${fy - 40}`;
    const d2 = `M ${hx - 210} ${fy + 300} C ${hx - 90} ${fy + 250}, ${hx + 70} ${fy + 300}, ${hx + 190} ${fy + 252}`;
    if (s.d1 !== d1) { [s.p1, s.r1].forEach(p => p.setAttribute("d", d1)); [s.p2, s.r2].forEach(p => p.setAttribute("d", d2)); s.d1 = d1;
      s.L1 = s.p1.getTotalLength(); s.L2 = s.p2.getTotalLength();
      // beads along the lower lip of each streak
      const r = rng(5150); let h = "";
      [[s.p1, s.L1, 90, 1], [s.p2, s.L2, 66, 2]].forEach(([p, Ln, off, w]) => { for (let i = 0; i < 9; i++) { const t = (i + 0.5 + (r() - .5) * 0.6) / 9, pt = p.getPointAtLength(t * Ln);
        const rr = 2.5 + r() * 5; h += `<circle data-w="${w}" data-t="${t.toFixed(3)}" cx="${(pt.x + (r() - .5) * 20).toFixed(1)}" cy="${(pt.y + off * (0.85 + r() * 0.3)).toFixed(1)}" r="${rr.toFixed(1)}" fill="url(#puFgBead)" stroke="rgba(13,10,28,.18)" stroke-width="0.8"/>`; } });
      s.beads.innerHTML = h; }
    const w1 = ioCubic(clamp((lt - 0.42) / 0.3)), w2 = ioCubic(clamp((lt - 0.84) / 0.24));
    const dash = (p, Ln, w) => { p.setAttribute("stroke-dasharray", `${Ln.toFixed(1)} ${(Ln + 400).toFixed(1)}`); p.setAttribute("stroke-dashoffset", (Ln * (1 - w) + (w > 0 ? 0 : 200)).toFixed(1)); };
    dash(s.p1, s.L1, w1); dash(s.r1, s.L1, w1); dash(s.p2, s.L2, w2); dash(s.r2, s.L2, w2);
    // the sharp image stays locked to the world; the mask rides with the pane
    s.mg.setAttribute("transform", "translate(0 0)");
    const u = L.srcUrl(k.ft); L.need(u);
    if (s.im.getAttribute("href") !== u) s.im.setAttribute("href", u);
    s.im.setAttribute("x", (-px).toFixed(1));
    vis(s.im, w1 > 0, "inline"); vis(s.rim, w1 > 0, "inline");
    // beads appear just after the wipe passes them
    [...s.beads.children].forEach(b => { const w = b.dataset.w === "1" ? w1 : w2, t = +b.dataset.t;
      const a = oBack(clamp((w - t) / 0.18), 2); b.setAttribute("opacity", clamp(a).toFixed(3));
      b.setAttribute("transform", `translate(${b.getAttribute("cx")} ${b.getAttribute("cy")}) scale(${Math.max(0, a).toFixed(3)}) translate(${-b.getAttribute("cx")} ${-b.getAttribute("cy")})`); });
  },
});
