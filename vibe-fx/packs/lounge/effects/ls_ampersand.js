// Ampersand: a giant italic serif "&" inks itself around him, its loops passing behind his head and body while the
// lower bowl sweeps in FRONT of his crossed knee, tying two words together ("Style & Substance"). Then it lifts away.
FX.def("ls_ampersand", {
  name: "Ampersand", cat: "text",
  desc: "A giant italic serif ampersand inks itself around him in a lamp-amber hairline, then fills in parchment: the top loop passes behind his head and body while the lower bowl sweeps in front of his crossed knee, tying two words together.",
  use: "Pairings and 'both/and' ideas: Style & Substance, Form & Function, Work & Play, a collab or a two-part promise.",
  needs: ["cut"],
  params: { a: "Style", b: "Substance", kicker: "No. 07 — a pairing" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -20, 0], ["pv-shimmer", 0.06, -22, 0], ["paper", 0.3, -20, 0.2], ["pv-pop", 0.5, -18, -0.3], ["pv-chime", 0.62, -21, 0.3], ["pv-reverse", 0.92, -22, 0]],
  setup(L) {
    const P = this.params, NS = "http://www.w3.org/2000/svg";
    const AX = 560, AY = 1170, FS = 1060;  // glyph bbox ~ x 282-854, y 396-1180: his head sits inside the bowl
    const glyph = (id, clip) => {
      const sv = document.createElementNS(NS, "svg");
      sv.setAttribute("width", 1080); sv.setAttribute("height", 1920);
      sv.style.cssText = "position:absolute;left:0;top:0;overflow:visible;";
      sv.innerHTML = `<defs>
          <linearGradient id="lsAmpG${id}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#FBF4E6"/><stop offset=".55" stop-color="#F1E6D1"/><stop offset="1" stop-color="#D9C7A6"/></linearGradient>
          ${clip ? `<clipPath id="lsAmpC${id}"><path d="${clip}"/></clipPath>` : ""}
        </defs>
        <g class="gx">
          <g ${clip ? `clip-path="url(#lsAmpC${id})"` : ""}>
            ${id === "b" ? "" : "<!--"}<text class="sh" x="${AX + 10}" y="${AY + 16}" text-anchor="middle" font-family="'Serif'" font-style="italic" font-size="${FS}" fill="rgba(18,13,9,.55)" style="filter:blur(14px)">&amp;</text>${id === "b" ? "" : "-->"}
            <text class="fl" x="${AX}" y="${AY}" text-anchor="middle" font-family="'Serif'" font-style="italic" font-size="${FS}" fill="url(#lsAmpG${id})">&amp;</text>
            <text class="st" x="${AX}" y="${AY}" text-anchor="middle" font-family="'Serif'" font-style="italic" font-size="${FS}" fill="none" stroke="#FF9A3C" stroke-width="3" stroke-linejoin="round"
              stroke-dasharray="7000 7000" stroke-dashoffset="7000">&amp;</text>
          </g>
        </g>`;
      return sv;
    };
    const back = glyph("b", "M0 0 H1080 V951 H678 L648 1053 H445 L415 951 H0 Z"), front = glyph("f", "M0 950 H415 L445 1052 H648 L678 950 H1080 V1920 H0 Z");
    L.IB.appendChild(back); L.IF.appendChild(front);
    // the cast shadow lives only in the back half: clipping a blurred shadow under an anti-aliased fill edge left a dark seam
    // at y 950; the front half gets a soft drop-shadow on the whole layer instead
    // the two words + kicker (UI layer, inside safe zone)
    const wa = el("div", "abs", L.OV), wb = el("div", "abs", L.OV), kk = el("div", "abs", L.OV);
    const wordCss = "white-space:nowrap;font:italic 400 118px/1 var(--serif);color:#F6EEDF;letter-spacing:-.015em;text-shadow:0 4px 30px rgba(18,10,4,.65), 0 1px 2px rgba(18,10,4,.4);";
    wa.style.cssText = `left:84px;top:470px;${wordCss}`;
    wb.style.cssText = `right:118px;top:1404px;${wordCss}font-size:104px;`;
    wa.textContent = P.a; wb.textContent = P.b;
    kk.style.cssText = "left:90px;top:440px;font:500 17px var(--mono);letter-spacing:.32em;text-transform:uppercase;color:rgba(228,213,188,.85);text-shadow:0 2px 12px rgba(18,10,4,.7);";
    kk.textContent = P.kicker;
    const rule = el("div", "abs", L.OV);
    rule.style.cssText = "left:90px;top:600px;width:180px;height:1px;background:rgba(246,238,223,.55);transform-origin:0 50%;";
    return { svs: [back, front], wa, wb, kk, rule,
      parts: [back, front].map((sv) => ({ gx: sv.querySelector(".gx"), fl: sv.querySelector(".fl"), st: sv.querySelector(".st"), sh: sv.querySelector(".sh") || { style: {} } })) };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.cut(true);
    const ex = ioCubic(clamp((lt - (d - 0.24)) / 0.22));
    const draw = ioCubic(clamp((lt - 0.04) / 0.5));
    const fill = oCubic(clamp((lt - 0.36) / 0.26));
    const set = spring(lt - 0.02, 0.62, 14);
    const sc = lerp(1.1, 1, set) * (1 + 0.06 * ex), rot = lerp(-6, 0, set) + 4 * ex, ty = -60 * ex;
    s.parts.forEach((p) => {
      p.gx.setAttribute("transform", `translate(560 790) rotate(${rot.toFixed(3)}) scale(${sc.toFixed(4)}) translate(-560 ${(-790 + ty).toFixed(1)})`);
      p.st.setAttribute("stroke-dashoffset", ((1 - draw) * 7000).toFixed(1));
      p.st.style.opacity = (1 - fill * 0.85).toFixed(3);
      p.fl.style.opacity = (fill * (1 - 0.7 * ex)).toFixed(3);
      p.sh.style.opacity = (fill * 0.9).toFixed(3);
    });
    // exit: no per-layer blur (the back/front halves are clipped at y 950, and blurring each half separately opened a seam);
    // the glyph lifts, grows and fades as one piece instead, the fill thinning back to its amber hairline first
    s.svs.forEach((sv, i) => { sv.style.opacity = (clamp(lt / 0.05) * (1 - ex)).toFixed(3); sv.style.filter = i ? `drop-shadow(8px 14px 12px rgba(18,13,9,${(0.45 * fill).toFixed(3)}))` : ""; });
    // words
    const a = oCubic(clamp((lt - 0.12) / 0.26)), b = oCubic(clamp((lt - 0.5) / 0.26));
    fx(s.wa, a * (1 - ex), (1 - a) * 8 + ex * 8, `translateX(${((1 - a) * -40 - ex * 30).toFixed(1)}px)`);
    fx(s.wb, b * (1 - ex), (1 - b) * 8 + ex * 8, `translateX(${((1 - b) * 40 + ex * 30).toFixed(1)}px)`);
    const kv = oCubic(clamp((lt - 0.06) / 0.2));
    fx(s.kk, kv * (1 - ex), 0, `translateY(${((1 - kv) * 10).toFixed(1)}px)`);
    s.rule.style.opacity = (kv * (1 - ex)).toFixed(3);
    s.rule.style.transform = `scaleX(${oCubic(clamp((lt - 0.14) / 0.3)).toFixed(3)})`;
  },
});
