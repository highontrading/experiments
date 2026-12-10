// Sketch Words: faint layout guides are ruled in, then two serif words are sketched letter by letter in
// rough double pencil strokes, and diagonal hatching shades them in, like a designer's first pass.
FX.def("sketch-words", {
  name: "Sketch Words", cat: "text",
  desc: "Faint layout rules are drawn in, then 'rough draft.' is sketched letter by letter in doubled, slightly wobbly pencil outlines and shaded with diagonal hatching, like a designer's first pass on paper.",
  use: "Ideas, drafts, plans and process beats: whenever the words should feel like they are being designed in front of you.",
  needs: [],
  params: { line1: "rough", line2: "draft." },
  pre: 0.02, post: 0.1,
  sfx: [["paper", 0.02, -21], ["pv-swipe", 0.14, -24, -0.3], ["pv-swipe", 0.34, -24, 0.3], ["pv-shimmer", 0.56, -24], ["pv-tick", 0.74, -23], ["pv-reverse", 1.0, -23]],
  setup(L) {
    const P = this.params;
    const lines = [{ w: String(P.line1), x: 96, y: 1372, it: false }, { w: String(P.line2), x: 330, y: 1556, it: true }];
    const FS = 214;
    const esc = (c) => c === "&" ? "&amp;" : c === "<" ? "&lt;" : c === ">" ? "&gt;" : c;
    const span = (w) => [...w].map(c => `<tspan>${esc(c)}</tspan>`).join("");
    const T = (cls, extra) => lines.map((l, i) =>
      `<text class="${cls} l${i}" x="${l.x}" y="${l.y}" style="font-family:var(--serif);font-size:${FS}px;${l.it ? "font-style:italic;" : ""}letter-spacing:-2px" ${extra}>${span(l.w)}</text>`).join("");
    const scrim = el("div", "abs", L.OV);
    scrim.style.cssText = "left:0;top:1080px;width:1080px;height:640px;background:linear-gradient(180deg, rgba(5,5,6,0), rgba(5,5,6,.42) 45%, rgba(5,5,6,.42) 75%, rgba(5,5,6,0));";
    const root = el("div", "abs", L.OV); root.style.cssText = "inset:0;";
    root.innerHTML = `<svg width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;inset:0;overflow:visible">
      <defs>
        <filter id="sk-rough" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="3" result="n"/>
          <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter>
        <filter id="sk-grain" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="1" seed="9" result="g"/>
          <feColorMatrix in="g" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.4 -.25" result="ga"/>
          <feComposite in="SourceGraphic" in2="ga" operator="in"/></filter>
        <pattern id="sk-hatch" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)">
          <line x1="0" y1="0" x2="0" y2="13" stroke="#F2EDE3" stroke-width="2.4" stroke-opacity=".8"/></pattern>
        <clipPath id="sk-wipe"><rect class="wr" x="0" y="1100" width="0" height="700"/></clipPath>
        <filter id="sk-sh"><feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="#000" flood-opacity=".5"/></filter>
      </defs>
      <g class="guides" stroke="#F2EDE3" stroke-width="1.5" fill="none">
        <path class="g0" pathLength="1" stroke-dasharray="1 1" opacity=".22" d="M 60 1372 H 1000"/>
        <path class="g1" pathLength="1" stroke-dasharray="1 1" opacity=".14" d="M 60 1274 H 1000"/>
        <path class="g2" pathLength="1" stroke-dasharray="1 1" opacity=".22" d="M 60 1556 H 1000"/>
        <path class="g3" pathLength="1" stroke-dasharray="1 1" opacity=".14" d="M 60 1458 H 1000"/>
        <path class="g4" pathLength="1" stroke-dasharray="1 1" opacity=".18" d="M 96 1190 V 1600"/>
      </g>
      <g filter="url(#sk-sh)">
        <g clip-path="url(#sk-wipe)" filter="url(#sk-rough)">${T("hatch", 'fill="url(#sk-hatch)" stroke="none"')}</g>
        <g filter="url(#sk-rough)" fill="none" stroke="#F2EDE3" stroke-linecap="round" stroke-linejoin="round">
          <g transform="translate(2.5 -2)" stroke-width="1.4" opacity=".55">${T("o2", "")}</g>
          <g stroke-width="2.8">${T("o1", "")}</g>
        </g>
      </g>
      <g class="lab" style="font:500 20px var(--mono);letter-spacing:.2em" fill="rgba(242,237,227,.5)">
        <text x="1000" y="1360" text-anchor="end">BASELINE</text><text class="xh" x="1000" y="1262" text-anchor="end">X-HEIGHT</text></g>
    </svg>`;
    const q = (sel) => [...root.querySelectorAll(sel)];
    const o1 = q(".o1 tspan"), o2 = q(".o2 tspan");
    // the full stop is the one ember mark
    o1[o1.length - 1].setAttribute("stroke", "#FF5A1F"); o2[o2.length - 1].setAttribute("stroke", "#FF5A1F");
    const hs = q(".hatch.l1 tspan"); hs[hs.length - 1].setAttribute("fill", "#FF5A1F");
    // longer words: line 2 slides left first, then both lines shrink together to fit the column
    // (measured on the first frame, once the web fonts are loaded; default copy is never touched)
    const fit = () => {
      const g = document.createElement("canvas").getContext("2d");
      const mw = (l) => { g.font = `${l.it ? "italic " : ""}400 214px "Serif"`; return g.measureText(l.w).width - 2 * [...l.w].length; };
      const K = Math.min(1, 750 / mw(lines[0]), 904 / mw(lines[1]));   // line 1 stops short of the BASELINE / X-HEIGHT labels
      const x2 = Math.max(96, Math.min(330, 1000 - mw(lines[1]) * K));
      if (x2 !== 330) q(".l1").forEach(t => t.setAttribute("x", x2.toFixed(1)));
      if (K < 1) {
        q("text.l0, text.l1").forEach(t => { t.style.fontSize = (FS * K).toFixed(2) + "px"; });
        root.querySelector(".g1").setAttribute("d", `M 60 ${(1372 - 98 * K).toFixed(1)} H 1000`);   // x-height guides follow the type
        root.querySelector(".g3").setAttribute("d", `M 60 ${(1556 - 98 * K).toFixed(1)} H 1000`);
        root.querySelector(".xh").setAttribute("y", (1360 - 98 * K).toFixed(1));
      }
    };
    return { fit, scrim, root, o1, o2, guides: q(".guides path"), wr: root.querySelector(".wr"), hatch: q(".hatch"), lab: root.querySelector(".lab"), svg: root.querySelector("svg") };
  },
  frame(k, L, s) {
    if (s.fit) { s.fit(); s.fit = null; }
    const lt = k.lt;
    const ex = k.out(0.2, iCubic);
    // guides rule in fast
    s.guides.forEach((g, i) => {
      const v = oCubic(clamp((lt - i * 0.03) / 0.22));
      g.setAttribute("stroke-dashoffset", (1 - v).toFixed(4));
    });
    fx(s.lab, oCubic(clamp((lt - 0.12) / 0.2)) * (1 - ex));
    // letters: each glyph outline draws in ~0.3 s, staggered; the second pencil pass lags behind
    const D = 1700;
    const n = s.o1.length;
    const sg = n > 11 ? 0.45 / (n - 1) : 0.045;   // long copy: tighter stagger so the last letter still lands in time
    s.o1.forEach((t, i) => {
      const st = 0.04 + i * sg;
      const v = ioSine(clamp((lt - st) / 0.3));
      const v2 = ioSine(clamp((lt - st - 0.07) / 0.3));
      t.setAttribute("stroke-dasharray", `${(v * D).toFixed(1)} ${D * 2}`);
      s.o2[i].setAttribute("stroke-dasharray", `${(v2 * D).toFixed(1)} ${D * 2}`);
      t.style.visibility = v > 0.001 ? "visible" : "hidden";
      s.o2[i].style.visibility = v2 > 0.001 ? "visible" : "hidden";
    });
    // hatching shades the words in with a left-to-right sweep
    const h = ioCubic(clamp((lt - 0.42) / 0.36));
    s.wr.setAttribute("width", (60 + h * 960).toFixed(1));
    s.wr.setAttribute("x", "40");
    s.hatch.forEach(t => t.style.visibility = h > 0.001 ? "visible" : "hidden");
    // exit: the sketch lifts and blurs away; a slow drift keeps the hold alive
    const drift = oCubic(clamp(lt / 1.1)) * -10;
    fx(s.scrim, k.env(0.25, 0.2));
    fx(s.root, (1 - ex), ex * 10, `translateY(${(drift - ex * 30).toFixed(1)}px)`);
  },
});
