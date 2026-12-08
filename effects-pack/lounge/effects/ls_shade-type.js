// Shade Type: a word wraps around the cream table lampshade, glowing through the fabric and turning with its curve.
FX.def("ls_shade-type", {
  name: "Shade Type", cat: "text",
  desc: "The camera eases toward the table lamp and a word wraps around its cream shade, the letters glowing through the fabric as they turn around the shade's curve and disappear behind it.",
  use: "A single mood word or keyword that should feel warm and ambient, built into the room rather than stuck on top.",
  needs: ["cut"],
  params: { word: "GLOW" },
  pre: 0.04, post: 0.1,
  sfx: [["pv-glow", 0.0, -16, 0.4], ["pv-shimmer", 0.12, -20, 0.45], ["pv-whoosh", 0.3, -22, 0.3], ["pv-reverse", 0.92, -21, 0.4]],
  setup(L) {
    const NS = "http://www.w3.org/2000/svg";
    const root = el("div", "abs", L.IB); root.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    // shade body: darken the fabric to a deep lit amber so the letters can glow through it
    const svg = document.createElementNS(NS, "svg"); svg.setAttribute("width", 1080); svg.setAttribute("height", 1920);
    svg.style.cssText = "position:absolute;left:0;top:0;";
    svg.innerHTML = `<defs><radialGradient id="ls_st_g" cx="805" cy="690" r="120" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#F0A458"/><stop offset=".7" stop-color="#C97834"/><stop offset="1" stop-color="#9A5522"/></radialGradient>
        <linearGradient id="ls_st_e" x1="715" x2="895" y1="0" y2="0" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#5A2E10" stop-opacity=".75"/><stop offset=".22" stop-color="#5A2E10" stop-opacity="0"/>
        <stop offset=".78" stop-color="#5A2E10" stop-opacity="0"/><stop offset="1" stop-color="#5A2E10" stop-opacity=".8"/></linearGradient></defs>
      <path class="sh" d="M736,606 L879,606 Q882,608 882,610 L896,741 Q805,750 714,741 L732,610 Q733,607 736,606 Z" fill="url(#ls_st_g)" style="mix-blend-mode:multiply"/>
      <path class="ed" d="M736,606 L879,606 L896,741 Q805,750 714,741 Z" fill="url(#ls_st_e)" style="mix-blend-mode:multiply"/>`;
    root.appendChild(svg);
    const lay = el("div", "abs", root); lay.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const word = this.params.word;
    const chars = [...word].map(c => { const sp = el("div", "abs", lay, c);
      sp.style.cssText = `left:0;top:0;font:400 64px/1 var(--serif);color:#FFF2D8;white-space:pre;transform-origin:50% 50%;
        text-shadow:0 0 6px rgba(255,214,150,.95),0 0 18px rgba(255,154,60,.75),0 0 34px rgba(255,154,60,.45);`;
      return sp; });
    // light spilling out of the shade's open top and bottom
    const bloom = el("div", "abs", root);
    bloom.style.cssText = "left:600px;top:470px;width:420px;height:420px;border-radius:50%;mix-blend-mode:screen;background:radial-gradient(closest-side,rgba(255,190,110,.42),rgba(255,154,60,.12) 55%,rgba(255,154,60,0));";
    return { root, sh: svg.querySelector(".sh"), ed: svg.querySelector(".ed"), chars, bloom, w: [] };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.cut(true);
    const e = k.env(0.22, 0.2, oCubic, iCubic);
    // camera eases toward the lamp and back
    const cp = Math.min(ioCubic(clamp(lt / 0.34)), 1 - ioCubic(clamp((lt - (d - 0.26)) / 0.26)));
    L.cam({ s: 1 + 0.3 * cp, ox: 805, oy: 690, x: -80 * cp, y: 60 * cp });
    s.sh.style.opacity = (0.8 * e).toFixed(3); s.ed.style.opacity = e.toFixed(3);
    s.bloom.style.opacity = (e * (0.85 + 0.15 * Math.sin(lt * 11))).toFixed(3);
    // the word turns around the shade: enters from the right side, settles front, carries on behind
    const n = s.chars.length, step = 0.5;
    const rot = lerp(2.3, -0.15, oCubic(clamp(lt / 0.62))) - 0.9 * iCubic(clamp((lt - (d - 0.34)) / 0.34));
    // measure glyph widths once (fonts are ready by the first frame)
    if (!s.w.length || s.w.some(v => !v)) s.w = s.chars.map(c => c.offsetWidth);
    s.chars.forEach((c, i) => {
      const th = rot + (i - (n - 1) / 2) * step;
      const ct = Math.cos(th), st = Math.sin(th);
      const yc = 674 + 5 * ct;                         // rims curve: the near side sits lower (we look up at the shade)
      const rr = lerp(72, 90, (yc - 607) / 135) - 2;   // cone radius at that height
      const x = 805 + rr * st, w = s.w[i] || 36;
      const vis_ = clamp((ct - 0.05) / 0.35);
      const lit = 0.55 + 0.45 * clamp(1 - Math.abs(st) * 1.1);   // brightest at the front where the bulb is nearest
      c.style.opacity = (vis_ * e * lit).toFixed(3);
      c.style.transform = `translate(${(x - w / 2).toFixed(1)}px,${(yc - 36).toFixed(1)}px) scaleX(${Math.max(0.02, ct).toFixed(3)}) skewY(${(-st * 4).toFixed(2)}deg)`;
      c.style.filter = ct < 0.5 ? `blur(${((0.5 - ct) * 2).toFixed(2)}px)` : "none";
    });
  },
});
