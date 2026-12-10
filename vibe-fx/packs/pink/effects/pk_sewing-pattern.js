// Sewing Pattern: a sheet of pattern tissue floats down onto his tee; cut and seam lines, notches, grainline and
// markings print on, a pair of scissors runs along the cutting line, then the tissue lifts away.
FX.def("pk_sewing-pattern", {
  name: "Sewing Pattern", cat: "person",
  desc: "A translucent sheet of dressmaker's tissue drifts down and settles over his tee; the claret cutting line draws itself around the garment, notches, grainline and 'cut 1 on fold' markings print on, and a pair of tailor's shears travels along the hem before the tissue lifts away.",
  use: "Fashion, design-process and 'made to measure' beats: when the outfit itself is the subject, or to introduce a garment drop.",
  needs: [],
  params: { title: "The Oversized Tee", code: "Nº 09", size: "L" },
  pre: 0.04, post: 0.1,
  sfx: [["paper", 0.0, -14, -0.1], ["pv-whoosh", 0.02, -22], ["pv-tick", 0.3, -22, -0.4], ["pv-tick2", 0.42, -22, 0.4], ["snap", 0.55, -20, 0.2], ["pv-pop", 0.62, -20], ["paper", 1.04, -18, 0.2]],
  setup(L) {
    const P = this.params;
    // pattern outline traced around the tee (frame 0..30), with seam allowance; straight segments so we can walk it
    const pts = [[488, 566], [470, 580], [358, 660], [288, 862], [404, 900], [412, 862], [404, 1120], [540, 1112], [704, 1094],
      [710, 858], [716, 892], [826, 880], [752, 640], [606, 562], [590, 586], [558, 596], [520, 594], [500, 586]];
    const segs = []; let tot = 0;
    for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); segs.push({ a, b, l, s: tot }); tot += l; }
    const at = (d) => { d = ((d % tot) + tot) % tot; const s = segs.find(g => d >= g.s && d <= g.s + g.l) || segs[0]; const u = (d - s.s) / s.l;
      return [lerp(s.a[0], s.b[0], u), lerp(s.a[1], s.b[1], u), Math.atan2(s.b[1] - s.a[1], s.b[0] - s.a[0])]; };
    const poly = pts.map(p => p.join(",")).join(" ");
    // seam line: the outline pulled 22px toward the piece's centre
    const C = [556, 840];
    const inset = pts.map(([x, y]) => { const dx = C[0] - x, dy = C[1] - y, l = Math.hypot(dx, dy); return [x + dx / l * 22, y + dy / l * 22].map(v => v.toFixed(1)).join(","); }).join(" ");
    const notch = (d) => { const [x, y, a] = at(d); return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${(a * 180 / Math.PI).toFixed(1)})"><path d="M-9 0 L0 -16 L9 0 Z" fill="#6E1A31"/></g>`; };
    const notches = [0.06, 0.17, 0.3, 0.52, 0.66, 0.79].map(f => notch(f * tot));
    const wrap = el("div", "abs", L.IF);
    wrap.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:556px 840px;";
    wrap.innerHTML = `<svg width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;inset:0;overflow:visible">
      <defs>
        <filter id="sp-fib" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9 .35" numOctaves="3" seed="9"/>
          <feColorMatrix values="0 0 0 0 .55  0 0 0 0 .38  0 0 0 0 .3  0 0 0 .55 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
        <linearGradient id="sp-tis" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F7DDD0"/><stop offset=".55" stop-color="#EFCDBE"/><stop offset="1" stop-color="#E6BCAE"/></linearGradient>
        <clipPath id="sp-clip"><polygon points="${poly}"/></clipPath>
      </defs>
      <g class="tis">
        <polygon points="${poly}" fill="url(#sp-tis)" opacity=".62" style="mix-blend-mode:multiply"/>
        <polygon points="${poly}" fill="#fff" filter="url(#sp-fib)" opacity=".55" style="mix-blend-mode:multiply"/>
        <g clip-path="url(#sp-clip)" opacity=".5"><path d="M300 760 Q520 742 830 770 M300 960 Q560 948 830 975" stroke="#C9A98E" stroke-width="1.5" fill="none"/></g>
      </g>
      <polygon class="seam" points="${inset}" fill="none" stroke="#8E2440" stroke-width="2" stroke-dasharray="12 9" opacity="0"/>
      <polygon class="cut" points="${poly}" fill="none" stroke="#6E1A31" stroke-width="3.2" stroke-linejoin="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>
      <g class="notch">${notches.join("")}</g>
      <g class="grain" opacity="0">
        <line x1="600" y1="850" x2="600" y2="1066" stroke="#6E1A31" stroke-width="2.4"/>
        <path d="M588 872 L600 848 L612 872 M588 1044 L600 1068 L612 1044" fill="none" stroke="#6E1A31" stroke-width="2.4" stroke-linejoin="round"/>
        <text x="0" y="0" transform="translate(588 1040) rotate(-90)" font-family="Mono" font-weight="700" font-size="20" letter-spacing="4.5" fill="#6E1A31">GRAINLINE</text>
      </g>
      <g class="fold" opacity="0">
        <path d="M454 690 L440 690 L440 1060 L454 1060" fill="none" stroke="#6E1A31" stroke-width="2"/>
        <path d="M440 720 L470 720 M440 1030 L470 1030" stroke="#6E1A31" stroke-width="2"/>
        <path d="M462 712 L472 720 L462 728 M462 1022 L472 1030 L462 1038" fill="none" stroke="#6E1A31" stroke-width="2"/>
        <text transform="translate(432 1000) rotate(-90)" font-family="Mono" font-weight="500" font-size="20" letter-spacing="4" fill="#8E2440">PLACE ON FOLD</text>
      </g>
      <g class="mark" opacity="0" transform="translate(668 936)">
        <circle r="15" fill="none" stroke="#FF5A1F" stroke-width="3"/><path d="M-24 0 H24 M0 -24 V24" stroke="#FF5A1F" stroke-width="2.4"/><circle r="4" fill="#FF5A1F"/>
      </g>
      <g class="lab" opacity="0" font-family="Mono" fill="#6E1A31">
        <text x="476" y="768" font-weight="700" font-size="22" letter-spacing="5">FRONT</text>
        <text x="476" y="800" font-weight="500" font-size="20" letter-spacing="3.5" fill="#8E2440">CUT 1 ON FOLD</text>
        <text x="476" y="830" font-weight="500" font-size="20" letter-spacing="3.5" fill="#8E2440">SIZE ${P.size} · PIECE A</text>
      </g>
      <g class="shear" opacity="0">
        <g transform="scale(1.45)">
          <path d="M-4 -3 L44 -11 Q50 -11 50 -8 L4 2 Z" fill="#E2C18A" stroke="#6E1A31" stroke-width="1.6" stroke-linejoin="round"/>
          <path class="bl2" d="M-4 3 L44 11 Q50 11 50 8 L4 -2 Z" fill="#B8894A" stroke="#6E1A31" stroke-width="1.6" stroke-linejoin="round"/>
          <ellipse cx="-20" cy="-11" rx="14" ry="9" fill="none" stroke="#6E1A31" stroke-width="5"/>
          <ellipse cx="-20" cy="11" rx="14" ry="9" fill="none" stroke="#6E1A31" stroke-width="5"/>
          <circle r="3.2" fill="#2A0B14"/>
        </g>
      </g>
    </svg>`;
    // pattern envelope tag in the left column
    const tag = el("div", "abs", L.OV);
    tag.style.cssText = "left:66px;top:430px;width:222px;padding:22px 22px 20px;border-radius:4px;background:linear-gradient(170deg,#FFF9F3,#F6E8DD);box-shadow:var(--shadow-sm);transform-origin:0 0;";
    tag.innerHTML = `<div style="font:700 20px var(--mono);letter-spacing:.2em;color:var(--wine)">${P.code}</div>
      <div style="height:1px;background:var(--hair);margin:12px 0 14px"></div>
      <div style="font:400 44px/1 var(--serif);color:var(--ink)">The</div>
      <div style="font:italic 400 44px/1.04 var(--serif);color:var(--wine)">Oversized<br>Tee</div>
      <div style="display:flex;gap:6px;margin-top:16px">${["S", "M", "L", "XL"].map(s => `<span style="flex:1;text-align:center;font:600 20px/36px var(--sans);border-radius:6px;${s === P.size ? "background:var(--wine);color:var(--cream)" : "color:var(--muted);box-shadow:inset 0 0 0 1px var(--hair)"}">${s}</span>`).join("")}</div>`;
    const q = (c) => wrap.querySelector("." + c);
    return { wrap, tag, at, tot, tis: q("tis"), seam: q("seam"), cut: q("cut"), notch: [...q("notch").children], grain: q("grain"), fold: q("fold"), mark: q("mark"), lab: q("lab"), shear: q("shear"), bl2: q("bl2") };
  },
  frame(k, L, s) {
    const lt = k.lt, ex = k.out(0.2, iCubic);
    // tissue: floats down with a little flutter, settles on a spring
    const sp = spring(lt, 0.62, 12), a0 = clamp(lt / 0.12);
    const flutter = Math.exp(-lt * 5) * Math.sin(lt * 18) * 1.6;
    const ty = (1 - sp) * -140 - ex * 260, rot = (1 - sp) * -4 + flutter * 0.4 + ex * 5, sc = lerp(1.08, 1, sp) + ex * 0.05;
    const bl = (1 - clamp(sp * 1.3)) * 8 + ex * 8;
    s.wrap.style.transform = `translate(${(ex * 60).toFixed(1)}px,${ty.toFixed(1)}px) rotate(${rot.toFixed(3)}deg) skewX(${(flutter).toFixed(3)}deg) scale(${sc.toFixed(4)})`;
    s.wrap.style.opacity = (a0 * (1 - ex)).toFixed(3);
    s.wrap.style.filter = bl > 0.05 ? `blur(${bl.toFixed(2)}px)` : "none";
    // printing: cut line draws around, seam fades, notches stagger, markings
    const cp = ioCubic(clamp((lt - 0.12) / 0.5));
    s.cut.setAttribute("stroke-dashoffset", (1 - cp).toFixed(4));
    s.seam.setAttribute("opacity", (0.85 * oCubic(clamp((lt - 0.3) / 0.25))).toFixed(3));
    s.notch.forEach((n, i) => { const p = oBack(clamp((lt - 0.2 - i * 0.05) / 0.16), 2.2); n.setAttribute("opacity", clamp(p * 3).toFixed(3));
      n.firstChild.setAttribute("transform", `scale(${Math.max(0, p).toFixed(3)})`); });
    const gp = oExpo(clamp((lt - 0.3) / 0.3));
    s.grain.setAttribute("opacity", clamp(gp * 2).toFixed(3));
    s.grain.setAttribute("transform", `translate(600 958) scale(1 ${gp.toFixed(3)}) translate(-600 -958)`);
    s.fold.setAttribute("opacity", oCubic(clamp((lt - 0.38) / 0.22)).toFixed(3));
    s.lab.setAttribute("opacity", oCubic(clamp((lt - 0.42) / 0.2)).toFixed(3));
    const mp = oBack(clamp((lt - 0.6) / 0.2), 2.4);
    s.mark.setAttribute("opacity", clamp(mp * 2).toFixed(3));
    s.mark.setAttribute("transform", `translate(668 936) scale(${Math.max(0, mp).toFixed(3)}) rotate(${((1 - mp) * 90).toFixed(1)})`);
    // shears travel along the hem, snipping
    const sh = clamp((lt - 0.5) / 0.55), shp = ioSine(sh);
    const d = s.tot * (0.27 + 0.22 * shp);
    const [x, y, ang] = s.at(d);
    const snip = Math.abs(Math.sin(sh * Math.PI * 5));
    s.shear.setAttribute("opacity", (clamp(sh * 8) * (1 - clamp((lt - 1.0) / 0.08))).toFixed(3));
    s.shear.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(ang * 180 / Math.PI + 180).toFixed(1)})`);
    s.shear.firstElementChild.firstElementChild.setAttribute("transform", `rotate(${(-snip * 9).toFixed(2)})`);
    s.bl2.setAttribute("transform", `rotate(${(snip * 9).toFixed(2)})`);
    // envelope tag
    const tp = spring(lt - 0.14, 0.7, 15), te = k.out(0.18, iCubic);
    fx(s.tag, clamp(tp * 2) * (1 - te), (1 - clamp(tp * 1.4)) * 6 + te * 6, `translate(${((1 - tp) * -60 - te * 40).toFixed(1)}px,${(te * -20).toFixed(1)}px) rotate(${((1 - tp) * -6 - 2).toFixed(2)}deg)`);
  },
});
