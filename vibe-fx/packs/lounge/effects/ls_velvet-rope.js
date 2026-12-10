// Velvet Rope: two polished brass stanchions rise into the foreground, a sage velvet rope is thrown from one to the
// other, clips on and sways in front of him with a small engraved brass tag. Then it all sinks away.
FX.def("ls_velvet-rope", {
  name: "Velvet Rope", cat: "decor",
  desc: "Two polished brass stanchions rise into the foreground and a thick sage velvet rope swings across in front of him, clips onto the far post and sways, a little engraved V.I.P. tag catching the lamp light.",
  use: "Exclusive offers, members-only content, 'not everyone gets in', launches, waitlists and any VIP or premium moment.",
  needs: [],
  params: { tag: "V.I.P." },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -19, -0.4], ["pv-thump", 0.08, -16, -0.5], ["pv-thump", 0.15, -17, 0.5], ["pv-swipe", 0.24, -18, 0], ["pv-click", 0.45, -14, 0.5],
    ["pv-glass", 0.5, -24, 0.4], ["pv-reverse", 0.98, -21, 0]],
  setup(L) {
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("width", 1080); svg.setAttribute("height", 1920); svg.setAttribute("viewBox", "0 0 1080 1920");
    svg.style.cssText = "position:absolute;left:0;top:0;overflow:visible;";
    const post = (id) => `
      <g class="${id}">
        <ellipse class="cs" cx="6" cy="362" rx="70" ry="14" fill="rgba(20,10,3,.55)" filter="url(#lsVrSoft2)"/>
        <rect x="-15" y="18" width="30" height="320" fill="url(#lsVrPost)"/>
        <path d="M-46,356 C-46,340 -24,332 -16,326 L16,326 C24,332 46,340 46,356 Z" fill="url(#lsVrPost)"/>
        <ellipse cx="0" cy="356" rx="46" ry="9" fill="url(#lsVrPost)"/>
        <ellipse cx="0" cy="353" rx="40" ry="4" fill="rgba(255,240,210,.35)"/>
        <rect x="-21" y="14" width="42" height="14" rx="5" fill="url(#lsVrPost)"/>
        <path d="M-21,16 C-21,-6 21,-6 21,16 Z" fill="url(#lsVrPost)"/>
        <circle cx="0" cy="-14" r="20" fill="url(#lsVrBall)"/>
        <circle cx="-7" cy="-21" r="5" fill="rgba(255,248,230,.85)" filter="url(#lsVrSoft)"/>
        <rect x="-21" y="42" width="42" height="18" rx="4" fill="url(#lsVrPost)"/>
        <circle cx="0" cy="51" r="6" fill="none" stroke="#6E5023" stroke-width="3"/>
      </g>`;
    svg.innerHTML = `<defs>
        <linearGradient id="lsVrPost" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stop-color="#5A3E1C"/><stop offset=".22" stop-color="#F6DDA8"/><stop offset=".38" stop-color="#E3C48E"/>
          <stop offset=".7" stop-color="#8C6631"/><stop offset="1" stop-color="#3B2812"/></linearGradient>
        <radialGradient id="lsVrBall" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#FFF0D2"/><stop offset=".35" stop-color="#E3C48E"/>
          <stop offset=".8" stop-color="#7A5627"/><stop offset="1" stop-color="#3B2812"/></radialGradient>
        <linearGradient id="lsVrFade" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".86" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>
        <mask id="lsVrMask" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920"><rect x="0" y="1000" width="1080" height="560" fill="url(#lsVrFade)"/><rect x="0" y="0" width="1080" height="1000" fill="#fff"/></mask>
        <filter id="lsVrSoft" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="2"/></filter><filter id="lsVrSoft2" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="7"/></filter>
        <filter id="lsVrShadow" x="-.2" y="-.2" width="1.4" height="1.6"><feGaussianBlur stdDeviation="9"/></filter>
        <radialGradient id="lsVrTag" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FFF0D2"/><stop offset=".45" stop-color="#E3C48E"/><stop offset="1" stop-color="#8C6631"/></radialGradient>
      </defs>
      <g>
        <g class="posts">${post("pl")}${post("pr")}</g>
      </g>
      <path class="rs" fill="none" stroke="rgba(20,10,3,.45)" stroke-width="34" stroke-linecap="round" filter="url(#lsVrShadow)"/>
      <path class="r0" fill="none" stroke="#26301F" stroke-width="32" stroke-linecap="round"/>
      <path class="r1" fill="none" stroke="#4C5C3C" stroke-width="24" stroke-linecap="round"/>
      <path class="r2" fill="none" stroke="#8FA275" stroke-width="8" stroke-linecap="round" opacity=".8" filter="url(#lsVrSoft)"/>
      <path class="r3" fill="none" stroke="rgba(246,238,223,.55)" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>
      <g class="ea"><rect x="-26" y="-13" width="40" height="26" rx="6" fill="url(#lsVrPost)"/><circle cx="20" cy="0" r="9" fill="none" stroke="#C9A66B" stroke-width="5"/></g>
      <g class="eb"><rect x="-26" y="-13" width="40" height="26" rx="6" fill="url(#lsVrPost)"/><circle cx="20" cy="0" r="9" fill="none" stroke="#C9A66B" stroke-width="5"/></g>
      <g class="tg">
        <line x1="0" y1="0" x2="0" y2="26" stroke="#B48C52" stroke-width="2.5"/>
        <ellipse cx="0" cy="58" rx="54" ry="34" fill="rgba(20,10,3,.35)" filter="url(#lsVrSoft)" transform="translate(4 6)"/>
        <ellipse cx="0" cy="58" rx="54" ry="34" fill="url(#lsVrTag)" stroke="#7A5627" stroke-width="2"/>
        <ellipse cx="0" cy="58" rx="45" ry="26" fill="none" stroke="rgba(90,62,28,.55)" stroke-width="1.2"/>
        <text x="0" y="67" text-anchor="middle" font-family="Serif" font-style="italic" font-size="30" fill="#4A3216">${this.params.tag}</text>
        <circle cx="-30" cy="44" r="3" fill="#FF9A3C" opacity=".95"/>
      </g>`;
    L.IF.appendChild(svg);
    const q = (c) => svg.querySelector(c);
    return { svg, pl: q(".pl"), pr: q(".pr"), rope: [q(".rs"), q(".r0"), q(".r1"), q(".r2"), q(".r3")], ea: q(".ea"), eb: q(".eb"), tg: q(".tg") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const XL = 150, XR = 930, TOP = 1150;
    const ex = iCubic(clamp((lt - (d - 0.2)) / 0.2));
    const upL = spring(lt + 0.03, 0.62, 16), upR = spring(lt - 0.04, 0.62, 16);
    const yl = TOP - (1 - upL) * 1100, yr = TOP - (1 - upR) * 1100;
    s.pl.setAttribute("transform", `translate(${XL} ${yl.toFixed(1)})`);
    s.pr.setAttribute("transform", `translate(${XR} ${yr.toFixed(1)})`);
    s.svg.style.filter = ex > 0.01 ? `blur(${(ex * 10).toFixed(2)}px)` : "blur(.4px)";
    s.svg.style.opacity = (clamp((lt + 0.03) / 0.08) * (1 - ex)).toFixed(3);
    s.svg.style.transformOrigin = "540px 1340px";
    s.svg.style.transform = `translateY(${(ex * 60).toFixed(1)}px) scale(${(1 - 0.08 * ex).toFixed(4)})`;
    // rope: left end on the left post ring; the free end is thrown across and clips on the right ring
    const A = [XL + 22, yl + 51];
    const tp = clamp((lt - 0.2) / 0.27);
    const te = ioCubic(tp);
    const RB = [XR - 22, yr + 51];
    let B;
    if (tp < 1) {
      const sx = XL + 60, sy = yl + 320;                     // free end starts hanging below the left post
      const cx = lerp(sx, RB[0], te), cy = lerp(sy, RB[1], te) - Math.sin(Math.PI * te) * 230;
      B = [cx, cy];
    } else B = RB;
    const Ln = 880, D = Math.hypot(B[0] - A[0], B[1] - A[1]);
    // sway after the clip: damped oscillation of the sag
    const sw = lt > 0.47 ? Math.exp(-5 * (lt - 0.47)) * Math.sin((lt - 0.47) * 18) : 0;
    const sag = Math.sqrt(Math.max(0, 3 * D * (Ln - D) / 8)) * (1 + 0.16 * sw);
    const mx = (A[0] + B[0]) / 2 + sw * 18, my = (A[1] + B[1]) / 2;
    const C = [mx, my + 2 * sag];
    const dstr = `M${A[0].toFixed(1)} ${A[1].toFixed(1)} Q${C[0].toFixed(1)} ${C[1].toFixed(1)} ${B[0].toFixed(1)} ${B[1].toFixed(1)}`;
    const ropeOn = lt > 0.16;
    s.rope.forEach((p, i) => { p.setAttribute("d", dstr); p.style.display = ropeOn ? "" : "none"; });
    s.rope[0].setAttribute("transform", "translate(6 18)");
    s.rope[3].setAttribute("transform", "translate(0 -7)");
    s.rope[4].setAttribute("transform", "translate(0 -9)");
    const ang = (P, Q) => Math.atan2(Q[1] - P[1], Q[0] - P[0]) * 180 / Math.PI;
    s.ea.style.display = s.eb.style.display = ropeOn ? "" : "none";
    s.ea.setAttribute("transform", `translate(${A[0].toFixed(1)} ${A[1].toFixed(1)}) rotate(${(ang(A, C) + 180).toFixed(1)})`);
    s.eb.setAttribute("transform", `translate(${B[0].toFixed(1)} ${B[1].toFixed(1)}) rotate(${ang(B, C) + 180})`);
    // brass tag hangs from the lowest point once the rope is clipped
    const tIn = spring(lt - 0.46, 0.4, 16);
    const mid = [0.25 * A[0] + 0.5 * C[0] + 0.25 * B[0], 0.25 * A[1] + 0.5 * C[1] + 0.25 * B[1]];
    s.tg.style.display = lt > 0.46 ? "" : "none";
    s.tg.setAttribute("transform", `translate(${mid[0].toFixed(1)} ${(mid[1] + 10).toFixed(1)}) rotate(${(-sw * 9 + (1 - tIn) * 30).toFixed(2)}) scale(${clamp(tIn * 1.4, 0, 1).toFixed(3)})`);
  },
});
