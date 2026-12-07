// Marker Highlight: an ivory paper note slides in and a translucent ember highlighter swipes across the key words,
// chisel-tipped, with streaks and ink pooling where the stroke stops.
FX.def("marker-highlight", {
  name: "Marker Highlight", cat: "text",
  desc: "An ivory paper note lands on screen and a translucent ember highlighter swipes across the key words in two quick, chisel-edged strokes.",
  use: "The one line you want remembered: a thesis, a rule, a quote. Highlight the words the narrator stresses.",
  needs: [],
  params: { line1: "Good design is", line2: "mostly restraint.", mark1: "design", mark2: "mostly restraint." },
  pre: 0.02, post: 0.1,
  sfx: [["paper", 0.0, -16], ["pv-whoosh", 0.0, -24], ["pv-swipe", 0.26, -16, -0.2], ["pv-swipe", 0.5, -14, 0.2], ["pv-tick2", 0.78, -22]],
  setup(L) {
    const grain = `url("data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .2  0 0 0 0 .17  0 0 0 0 .12  0 0 0 .09 0"/></filter><rect width="240" height="240" filter="url(#n)"/></svg>')}")`;
    const paper = el("div", "abs", L.OV);
    paper.style.cssText = `left:110px;top:1136px;width:820px;padding:40px 54px 48px;border-radius:6px;color:var(--ink);
      background:${grain}, linear-gradient(170deg,#F6F2EA 0%,#EFE9DE 60%,#E6DFD1 100%);
      box-shadow:0 40px 90px rgba(0,0,0,.6),0 10px 26px rgba(0,0,0,.4),inset 0 0 0 1px rgba(255,255,255,.4);transform-origin:50% 100%;isolation:isolate;`;
    // a marker stroke: chisel-cut ends, wavy edges, two darker streaks and a pooled end
    const stroke = (w, seed) => { const r = rng(seed), h = 100, n = 10; let top = "", bot = "";
      for (let i = 0; i <= n; i++) { const x = 14 + (w - 28) * i / n; top += ` L${x.toFixed(1)} ${(12 + r() * 6).toFixed(1)}`; }
      for (let i = n; i >= 0; i--) { const x = 2 + (w - 28) * i / n; bot += ` L${x.toFixed(1)} ${(h - 10 - r() * 6).toFixed(1)}`; }
      const d = `M2 ${h - 8} L14 12${top} L${w - 2} 14 L${w - 14} ${h - 10}${bot} Z`;
      return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" style="position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible">
        <path d="${d}" fill="#FF5A1F" fill-opacity=".52"/>
        <path d="M10 ${(h * 0.3).toFixed(0)} H${w - 18}" stroke="#FF5A1F" stroke-opacity=".16" stroke-width="7"/>
        <path d="M6 ${(h * 0.74).toFixed(0)} H${w - 22}" stroke="#FF5A1F" stroke-opacity=".14" stroke-width="9"/>
        <path d="M${w - 30} 14 L${w - 2} 14 L${w - 14} ${h - 10} L${w - 44} ${h - 10} Z" fill="#FF5A1F" fill-opacity=".22"/></svg>`; };
    const P = this.params;
    const mark = (line, word, id) => line.replace(word, `<span style="position:relative;display:inline-block">${word}<span class="hl ${id}" style="position:absolute;left:-12px;right:-14px;top:30%;height:62%;mix-blend-mode:multiply;pointer-events:none"></span></span>`);
    paper.innerHTML = `
      <div style="display:flex;justify-content:space-between;font:500 20px var(--mono);letter-spacing:.2em;color:rgba(10,10,11,.5)">
        <span>N° 04 — NOTES</span><span>VIBE FX</span></div>
      <div style="height:1px;background:rgba(10,10,11,.14);margin:18px 0 22px"></div>
      <div class="l1" style="font:400 108px/1.02 var(--serif);letter-spacing:-.02em;white-space:nowrap">${mark(P.line1, P.mark1, "h1")}</div>
      <div class="l2" style="font:italic 400 108px/1.06 var(--serif);letter-spacing:-.02em;white-space:nowrap">${mark(P.line2, P.mark2, "h2")}</div>`;
    const h1 = paper.querySelector(".h1"), h2 = paper.querySelector(".h2");
    h1.innerHTML = stroke(400, 7); h2.innerHTML = stroke(800, 19);
    return { paper, h1, h2 };
  },
  frame(k, L, s) {
    const sp = spring(k.lt, 0.66, 14), ex = k.out(0.18, iCubic);
    const rot = -2.6 + 0.9 * ioSine(k.p) + (1 - sp) * -5 + ex * 3;   // slow drift while held
    fx(s.paper, clamp(k.lt / 0.1) * (1 - ex), (1 - clamp(sp * 1.5)) * 8 + ex * 10,
      `translateY(${((1 - sp) * 260 + ex * 120 - 10 * k.p).toFixed(1)}px) rotate(${rot.toFixed(3)}deg) scale(${(1 + 0.02 * k.p - ex * 0.04).toFixed(4)})`);
    // two quick swipes: fast start, slight drag at the end (a real wrist movement)
    const w1 = oCubic(clamp((k.lt - 0.26) / 0.17));
    const w2 = oCubic(clamp((k.lt - 0.5) / 0.26));
    s.h1.style.clipPath = `inset(-10px ${((1 - w1) * 100).toFixed(2)}% -10px 0)`;
    s.h2.style.clipPath = `inset(-10px ${((1 - w2) * 100).toFixed(2)}% -10px 0)`;
    s.h1.style.opacity = w1 > 0 ? 1 : 0; s.h2.style.opacity = w2 > 0 ? 1 : 0;
  },
});
