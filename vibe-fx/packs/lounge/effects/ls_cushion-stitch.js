// Cushion Stitch: a wooden embroidery hoop presses into the sage velvet back cushion beside him and a word is satin-stitched
// into it, stitch by stitch, in lamp-amber thread, a needle leading the way. Then the hoop lifts away with the word.
FX.def("ls_cushion-stitch", {
  name: "Cushion Stitch", cat: "text",
  desc: "A wooden embroidery hoop presses into the sage velvet cushion beside him and a word is satin-stitched into it, stitch by stitch, in glossy lamp-amber thread, with a needle leading each stitch.",
  use: "Handmade, craft, patience or 'stitched into who I am' beats; a warm one-word title that lives inside the set.",
  needs: ["cut"],
  params: { word: "slow", cx: 194, cy: 1230 },
  pre: 0.0, post: 0.1,
  sfx: [["pv-thump", 0.04, -20, -0.6], ["pv-tick", 0.2, -26, -0.6], ["pv-tick2", 0.3, -26, -0.6], ["pv-tick", 0.4, -26, -0.6], ["pv-tick2", 0.5, -26, -0.6], ["pv-tick", 0.6, -26, -0.6], ["pv-tick2", 0.7, -26, -0.6], ["pv-shimmer", 0.82, -22, -0.5], ["pv-reverse", 0.98, -23, -0.5]],
  setup(L) {
    const P = this.params, CX = P.cx, CY = P.cy;
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("width", "1080"); svg.setAttribute("height", "1920"); svg.setAttribute("viewBox", "0 0 1080 1920");
    svg.style.cssText = "position:absolute;left:0;top:0;overflow:visible";
    svg.innerHTML = `<defs>
      <pattern id="lsCsSatin" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)">
        <rect width="5" height="5" fill="#D9741E"/><rect width="5" height="2.2" y="0.4" fill="#FFB766"/><rect width="5" height="0.9" y="0" fill="#FFE2B8" opacity=".7"/><rect width="5" height="0.8" y="4.2" fill="#8A420E"/></pattern>
      <linearGradient id="lsCsWood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E9C994"/><stop offset=".45" stop-color="#C69A5E"/><stop offset="1" stop-color="#8E6534"/></linearGradient>
      <linearGradient id="lsCsSteel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8C8278"/><stop offset=".5" stop-color="#FFF6E8"/><stop offset="1" stop-color="#7A7068"/></linearGradient>
      <radialGradient id="lsCsTaut" cx=".42" cy=".35" r=".7"><stop offset="0" stop-color="rgba(220,235,200,.16)"/><stop offset="1" stop-color="rgba(220,235,200,0)"/></radialGradient>
      <filter id="lsCsRaise" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0.8" dy="2.2" stdDeviation="1.2" flood-color="#140A03" flood-opacity=".75"/></filter>
      <clipPath id="lsCsClip"><rect class="cr" x="0" y="0" width="0" height="1920"/></clipPath></defs>
      <g class="all" style="transform-origin:${CX}px ${CY}px">
        <ellipse class="press" cx="${CX + 4}" cy="${CY + 8}" rx="136" ry="128" fill="none" stroke="rgba(20,10,3,.45)" stroke-width="12" style="filter:blur(5px)"/>
        <ellipse cx="${CX}" cy="${CY}" rx="116" ry="110" fill="url(#lsCsTaut)"/>
        <g transform="rotate(-4 ${CX} ${CY})">
          <text class="ghost" x="${CX}" y="${CY + 30}" text-anchor="middle" font-family="Serif" font-style="italic" font-size="112" fill="none" stroke="rgba(255,226,180,.18)" stroke-width="1" stroke-dasharray="3 4">${P.word}</text>
          <g clip-path="url(#lsCsClip)" filter="url(#lsCsRaise)">
            <text x="${CX}" y="${CY + 30}" text-anchor="middle" font-family="Serif" font-style="italic" font-size="112" fill="url(#lsCsSatin)" stroke="#9A4E12" stroke-width="1.2" stroke-dasharray="4 2.4">${P.word}</text>
          </g>
        </g>
        <path class="thread" d="" fill="none" stroke="#F09A48" stroke-width="1.6" stroke-linecap="round"/>
        <g class="needle"><line x1="0" y1="0" x2="62" y2="-26" stroke="url(#lsCsSteel)" stroke-width="2.6" stroke-linecap="round"/>
          <ellipse cx="56" cy="-23.5" rx="3.2" ry="1.4" transform="rotate(-23 56 -23.5)" fill="none" stroke="#5A524C" stroke-width="1"/></g>
        <ellipse cx="${CX}" cy="${CY}" rx="126" ry="119" fill="none" stroke="url(#lsCsWood)" stroke-width="13"/>
        <ellipse cx="${CX}" cy="${CY}" rx="126" ry="119" fill="none" stroke="rgba(255,240,210,.45)" stroke-width="1.2" transform="translate(-1 -2)"/>
        <ellipse cx="${CX}" cy="${CY}" rx="137" ry="130" fill="none" stroke="url(#lsCsWood)" stroke-width="8"/>
        <ellipse cx="${CX}" cy="${CY}" rx="141" ry="134" fill="none" stroke="rgba(40,20,6,.5)" stroke-width="1.2"/>
        <g transform="translate(${CX} ${CY - 136})"><rect x="-13" y="-16" width="26" height="22" rx="4" fill="url(#lsCsWood)" stroke="rgba(40,20,6,.5)"/>
          <rect x="-4" y="-34" width="8" height="22" rx="3" fill="#E3C48E" stroke="#7E5A2C"/><circle cx="0" cy="-36" r="7" fill="#E3C48E" stroke="#7E5A2C"/></g>
      </g>`;
    L.IB.appendChild(svg);
    const q = (c) => svg.querySelector(c);
    return { svg, all: q(".all"), cr: q(".cr"), needle: q(".needle"), thread: q(".thread"), ghost: q(".ghost"), CX, CY };
  },
  frame(k, L, s) {
    L.cut(true);
    const lt = k.lt, d = k.d;
    const ein = oExpo(clamp(lt / 0.24)), ex = iCubic(clamp((lt - (d - 0.2)) / 0.2));
    const sc = 1.14 - 0.14 * ein - 0.06 * ex;
    s.all.style.transform = `translateY(${(-ex * 40).toFixed(1)}px) scale(${sc.toFixed(4)})`;
    s.all.style.opacity = (Math.min(1, ein * 1.6) * (1 - ex)).toFixed(3);
    // stepped reveal: one stitch (6 px) at a time, left to right
    const X0 = s.CX - 112, X1 = s.CX + 112, STEP = 6;
    const p = clamp((lt - 0.16) / 0.66);
    const n = Math.floor(p * (X1 - X0) / STEP);
    const fx_ = X0 + n * STEP;
    s.cr.setAttribute("width", Math.max(0, fx_).toFixed(1));
    s.ghost.style.opacity = (oCubic(clamp((lt - 0.08) / 0.15)) * (1 - p)).toFixed(3);
    // the needle dips in and out each stitch
    const sub = (p * (X1 - X0) / STEP) % 1;
    const stitching = p > 0 && p < 1;
    const ny = s.CY + 6 + Math.sin((lt - 0.16) * 3) * 26 - (stitching ? 14 * Math.abs(Math.sin(Math.PI * sub)) : 0);
    const nx = fx_ + 2;
    const nOp = stitching ? 1 : p >= 1 ? 1 - clamp((lt - 0.82) / 0.1) : clamp((lt - 0.08) / 0.08);
    s.needle.setAttribute("transform", `translate(${nx.toFixed(1)} ${ny.toFixed(1)}) rotate(${(-6 + 10 * sub).toFixed(1)})`);
    s.needle.style.opacity = nOp.toFixed(3);
    // thread trailing from the needle eye back down into the last stitch
    const ex1 = nx + 56, ey1 = ny - 23;
    s.thread.setAttribute("d", `M${(nx - 2).toFixed(1)} ${(s.CY + 10).toFixed(1)} Q ${(nx + 40).toFixed(1)} ${(s.CY + 70).toFixed(1)} ${ex1.toFixed(1)} ${ey1.toFixed(1)}`);
    s.thread.style.opacity = (nOp * 0.95).toFixed(3);
  },
});
