// Letter Window: the frame floods with deep oxblood everywhere except four giant condensed letters, which become
// windows onto a slowly pushing close-up of him; then the colour drains away and the shot is whole again.
FX.def("rd_letter-window", {
  name: "Letter Window", cat: "text",
  desc: "Deep oxblood floods the frame everywhere except four giant condensed letters, which become windows onto a slow push-in on his face, edged in hairline ivory; then the colour drains away and the shot is whole again.",
  use: "Brand words, titles and one-word themes: the poster move where the word itself is the frame.",
  needs: ["head"],
  params: { word: "NOIR", foot: "Rouge Noir|SS · 27" },
  pre: 0.02, post: 0.12,
  sfx: [["pv-thump", 0.0, -15], ["pv-whoosh", 0.02, -21], ["pv-shimmer", 0.3, -22], ["pv-reverse", 1.2, -21]],
  setup(L) {
    const P = this.params;
    const zoom = el("div", "abs", L.OV);
    zoom.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;";
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("width", "1080"); svg.setAttribute("height", "1920");
    svg.style.cssText = "position:absolute;left:0;top:0;";
    const T = `x="540" y="1238" text-anchor="middle" textLength="944" lengthAdjust="spacingAndGlyphs" font-family="Condensed" font-size="720"`;
    svg.innerHTML = `<defs>
        <radialGradient id="rdLwG" cx="50%" cy="46%" r="75%"><stop offset="0" stop-color="#4A0A13"/><stop offset=".6" stop-color="#2A060B"/><stop offset="1" stop-color="#140306"/></radialGradient>
        <mask id="rdLwM" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920">
          <rect width="1080" height="1920" fill="#fff"/>
          <g class="mt"><text ${T} fill="#000">${P.word}</text></g></mask></defs>
      <rect class="pn" width="1080" height="1920" fill="url(#rdLwG)" mask="url(#rdLwM)"/>
      <g class="st"><text ${T} fill="none" stroke="#F2EDE3" stroke-width="2" stroke-opacity=".75">${P.word}</text></g>`;
    L.OV.appendChild(svg);
    const [a, b] = P.foot.split("|");
    const foot = el("div", "abs", L.OV);
    foot.style.cssText = "left:68px;right:124px;top:1330px;display:flex;justify-content:space-between;font:500 22px var(--mono);letter-spacing:.26em;text-transform:uppercase;color:var(--ivory);white-space:nowrap;";
    foot.innerHTML = `<span><span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--champagne);margin-right:14px;vertical-align:2px"></span>${a}</span><span style="color:var(--muted)">${b}</span>`;
    const rule = el("div", "abs", L.OV);
    rule.style.cssText = "left:72px;right:124px;top:1302px;height:1px;background:rgba(242,237,227,.35);transform-origin:0 50%;";
    return { zoom, svg, pn: svg.querySelector(".pn"), mt: svg.querySelector(".mt"), st: svg.querySelector(".st"), foot, rule };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const inn = ioCubic(clamp((lt + 0.02) / 0.36)), out = ioCubic(clamp((lt - (k.d - 0.3)) / 0.3));
    const e = inn * (1 - out);
    // the close-up: footage zooms about his face and the face travels into the middle of the word
    const [hx, ht, hw, chin] = k.head;
    const fxp = hx, fyp = (ht + chin) / 2 - 10;
    const push = ioSine(clamp(lt / k.d));
    const z = 1 + e * (0.22 + 0.1 * push);
    const tx = lerp(fxp, 540, e), ty = lerp(fyp, 700, e);
    L.frameEl(s.zoom);
    s.zoom.style.transform = `translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) scale(${z.toFixed(4)}) translate(${(-fxp).toFixed(2)}px,${(-fyp).toFixed(2)}px)`;
    vis(s.zoom, e > 0.001);
    // the word: settles in from slightly larger, then breathes wider
    const ws = 1.1 - 0.1 * oCubic(clamp(lt / 0.5)) + 0.02 * push;
    const tf = `translate(540 1000) scale(${ws.toFixed(4)}) translate(-540 -1000)`;
    s.mt.setAttribute("transform", tf); s.st.setAttribute("transform", tf);
    s.pn.style.opacity = e.toFixed(4);
    s.st.style.opacity = (clamp((lt - 0.16) / 0.2) * (1 - out)).toFixed(3);
    // keep the rest of the world hidden under the panel only where it is fully opaque (no double image)
    s.svg.style.display = e > 0.001 ? "block" : "none";
    const fa = clamp((lt - 0.3) / 0.26) * (1 - clamp((lt - (k.d - 0.3)) / 0.16));
    fx(s.foot, oCubic(fa), (1 - fa) * 4, `translateY(${((1 - oCubic(fa)) * 14).toFixed(1)}px)`);
    s.rule.style.transform = `scaleX(${(oExpo(clamp((lt - 0.24) / 0.5)) * (1 - out)).toFixed(4)})`;
  },
});
