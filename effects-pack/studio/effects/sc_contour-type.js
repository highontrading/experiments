// Contour Type: a hairline traces the outline of the walnut chair (front leg, under the seat, up the back) and a sentence
// flows along it, letters travelling around the chair, then it runs off and the line retracts.
FX.def("sc_contour-type", {
  name: "Contour Type", cat: "text",
  desc: "A fine hairline traces the outline of the walnut chair, along the underside of the seat, round the rear leg and up the back panel, and a mono sentence flows along it like a ticker, letters travelling around the chair, before it runs off and the line retracts.",
  use: "Product, furniture and design talk, captions that should feel physically attached to an object, or credits that wrap the scene.",
  needs: [],
  params: { text: "WALNUT SIDE CHAIR · SOLID JOINERY · HAND-OILED FINISH · SEAT 45 CM · BACK 82 CM · DESIGNED TO LAST · " },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -19, 0.2], ["pv-typing", 0.12, -21, 0.2], ["pv-tick", 0.5, -25, 0.3], ["pv-reverse", 0.96, -21, 0.3]],
  setup(L) {
    const P = this.params;
    // text baseline hugs the underside of the seat, turns at the rear leg and climbs the outer edge of the back panel;
    // the hairline rule runs 8 px outside it (measured from the cut-out: seat underside y~1258, back/rear-leg edge x~820-836)
    const D = "M440 1290 L818 1290 Q858 1290 858 1250 L858 936";
    const D2 = "M440 1298 L818 1298 Q866 1298 866 1250 L866 936";
    const ov = el("div", "abs", L.IF); ov.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    const words = P.text.split(/(WALNUT)/);
    const tsp = words.map(w => w === "WALNUT" ? `<tspan class="cu" fill="#B8703F">${w}</tspan>` : `<tspan>${w}</tspan>`).join("");
    ov.innerHTML = `<svg width="1080" height="1920" style="position:absolute;left:0;top:0;overflow:visible">
      <defs><path id="ctP" d="${D}"/></defs>
      <path class="hl" d="${D2}" fill="none" stroke="rgba(18,24,32,.6)" stroke-width="1.5" pathLength="1" stroke-dasharray="1 1" transform="translate(0 0)"/>
      <circle class="hd" r="5" fill="#121820"/>
      <text class="tx" font-family="Mono" font-weight="700" font-size="23" letter-spacing="2.6" fill="#121820" stroke="rgba(236,241,243,.55)" stroke-width="3" stroke-linejoin="round" style="paint-order:stroke">
        <textPath href="#ctP" class="tp" dominant-baseline="auto">${tsp}${tsp}${tsp}</textPath></text></svg>`;
    const hl = ov.querySelector(".hl");
    return { ov, hl, hd: ov.querySelector(".hd"), tx: ov.querySelector(".tx"), tp: ov.querySelector(".tp"), path: ov.querySelector("#ctP") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    if (!s.len) s.len = s.hl.getTotalLength();
    const len = s.len;
    // the hairline traces the chair, a pen dot leading it
    const dr = ioCubic(clamp(lt / 0.34)), back = ioCubic(clamp((lt - (d - 0.22)) / 0.22));
    s.hl.setAttribute("stroke-dashoffset", (back > 0 ? -back : 1 - dr).toFixed(4));
    const hp = s.hl.getPointAtLength(len * (back > 0 ? 1 : dr));
    s.hd.setAttribute("cx", hp.x.toFixed(1)); s.hd.setAttribute("cy", hp.y.toFixed(1));
    s.hd.setAttribute("opacity", (dr < 1 ? clamp(lt / 0.05) : 1 - clamp((lt - 0.38) / 0.08)) * (1 - back) + "");
    // letters travel along the outline (a continuous ticker), revealed behind the pen
    if (!s.tl) s.tl = s.tx.getComputedTextLength() / 3;
    const off = -s.tl - 120 + lt * 420;
    s.tp.setAttribute("startOffset", off.toFixed(1));
    const ta = clamp((lt - 0.06) / 0.14) * (1 - clamp((lt - (d - 0.16)) / 0.14));
    s.tx.style.opacity = ta.toFixed(3);
  },
});
