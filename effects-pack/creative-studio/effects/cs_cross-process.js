// Cross Process: slide film developed in the wrong chemistry. Highlights tip to cream-yellow, shadows to deep teal,
// contrast punches, a film-rebate edge prints "E-6 IN C-41", then the developer drains away and the shot returns.
FX.def("cs_cross-process", {
  name: "Cross Process", cat: "camera",
  desc: "A developer wash rises up the frame and re-prints the shot as cross-processed slide film: cream-yellow highlights, deep teal shadows and punchy contrast, with an 'E-6 in C-41' marking burned into the film rebate, then the wash drains away.",
  use: "Openers, throwback or 'happy accident' moments, or any beat that should suddenly feel like a vivid analogue print.",
  needs: [],
  params: { edge: "E-6 ▸ C-41", stock: "XPRO 100  ·  PUSH +1  ·  24A" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17, 0], ["pv-thump", 0.2, -15], ["pv-tick", 0.36, -23, -0.5], ["pv-tick2", 0.46, -23, -0.5], ["pv-reverse", 0.98, -20]],
  setup(L) {
    const P = this.params;
    const sv = el("div", "abs", L.IF);
    sv.innerHTML = `<svg width="0" height="0" style="position:absolute"><defs>
      <filter id="csXpro" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
        <feComponentTransfer>
          <feFuncR type="table" tableValues="0 .015 .14 .52 .90 1"/>
          <feFuncG type="table" tableValues=".03 .10 .29 .63 .93 1"/>
          <feFuncB type="table" tableValues=".15 .25 .34 .46 .60 .70"/>
        </feComponentTransfer>
        <feColorMatrix type="saturate" values="1.18"/>
      </filter></defs></svg>`;
    const wrap = el("div", "abs", L.IF); wrap.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const img = el("div", "abs", wrap); img.style.cssText = "left:0;top:0;width:1080px;height:1920px;filter:url(#csXpro);";
    // halation on highlights: the same frame blurred and screened, tinted warm
    const hal = el("div", "abs", wrap);
    hal.style.cssText = "left:0;top:0;width:1080px;height:1920px;filter:url(#csXpro) brightness(1.15) contrast(2.4) blur(14px) sepia(1) saturate(3) hue-rotate(-18deg);mix-blend-mode:screen;opacity:.18;";
    // the wash edge: a wet meniscus line with a faint chemical sheen
    const edge = el("div", "abs", L.IF);
    edge.style.cssText = "left:0;width:1080px;top:0;height:0;";
    edge.innerHTML = `<div style="position:absolute;left:0;right:0;top:-2px;height:4px;background:linear-gradient(90deg,rgba(244,235,221,.0),rgba(244,235,221,.75) 30%,rgba(255,236,200,.95) 70%,rgba(244,235,221,.2));filter:blur(.6px)"></div>
      <div style="position:absolute;left:0;right:0;top:2px;height:90px;background:linear-gradient(180deg,rgba(47,91,94,.28),rgba(47,91,94,0))"></div>`;
    // film rebate along the left edge: orange-mask base, burned-in edge print
    const reb = el("div", "abs", L.OV);
    reb.style.cssText = "left:0;top:0;width:66px;height:1920px;background:linear-gradient(90deg,rgba(78,38,14,.86),rgba(60,28,10,.72));box-shadow:inset -1px 0 0 rgba(244,235,221,.18),6px 0 24px rgba(24,12,4,.35);overflow:hidden;";
    let holes = "";
    for (let y = -10; y < 1940; y += 56) holes += `<div style="position:absolute;left:12px;top:${y}px;width:20px;height:30px;border-radius:5px;background:rgba(24,12,4,.0);box-shadow:inset 0 0 0 1.5px rgba(244,235,221,.16),inset 0 2px 6px rgba(0,0,0,.35);background:rgba(255,228,190,.10)"></div>`;
    reb.innerHTML = holes + `<div class="tx" style="position:absolute;left:40px;top:0;width:1920px;height:26px;transform-origin:0 0;transform:translate(0px,1560px) rotate(-90deg);white-space:nowrap;font:700 21px var(--mono);letter-spacing:.32em;color:rgba(255,190,120,.92);text-shadow:0 0 6px rgba(228,87,46,.55)">
      <span style="color:var(--vermilion)">◆</span>&nbsp;&nbsp;${P.edge}&nbsp;&nbsp;&nbsp;&nbsp;${P.stock}&nbsp;&nbsp;&nbsp;&nbsp;<span style="opacity:.75">12 ▸ 12A</span>&nbsp;&nbsp;&nbsp;&nbsp;${P.edge}&nbsp;&nbsp;&nbsp;&nbsp;${P.stock}</div>`;
    // small lab tag low left
    const tag = el("div", "abs", L.OV);
    tag.style.cssText = "left:96px;top:1452px;display:flex;align-items:center;gap:14px;padding:14px 22px;border-radius:8px;background:rgba(23,17,12,.62);border:1px solid rgba(244,235,221,.2);backdrop-filter:blur(14px);box-shadow:var(--shadow-sm);font:500 21px var(--mono);letter-spacing:.2em;color:var(--cream);white-space:nowrap";
    tag.innerHTML = `<span style="display:inline-block;width:16px;height:16px;border-radius:3px;background:#E9D9A0"></span><span style="display:inline-block;width:16px;height:16px;border-radius:3px;background:#1F4547;margin-left:-8px"></span>CROSS · PROCESSED`;
    return { wrap, img, hal, edge, reb, tx: reb.querySelector(".tx"), tag };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.frameEl(s.img); L.frameEl(s.hal);
    // wash rises from the bottom (in), drains downward (out)
    const a = oQuart(clamp(lt / 0.3)), b = iCubic(clamp((lt - (d - 0.2)) / 0.2));
    const topY = (1 - a) * 1940 - 10 + b * 1950;   // y of the wash surface
    const on = a > 0 && topY < 1920;
    vis(s.wrap, on); vis(s.edge, on && (a < 1 || b > 0));
    if (!on) { vis(s.reb, false); vis(s.tag, false); return; }
    // wavy meniscus via clip polygon
    const pts = []; const ph = lt * 9;
    for (let i = 0; i <= 24; i++) { const x = i * 45; const y = topY + Math.sin(i * 0.7 + ph) * 7 * (a < 1 || b > 0 ? 1 : 0); pts.push(`${x}px ${y.toFixed(1)}px`); }
    s.wrap.style.clipPath = `polygon(${pts.join(",")},1080px 1920px,0px 1920px)`;
    s.edge.style.transform = `translateY(${topY.toFixed(1)}px)`;
    // contrast punch as it lands, settles
    const punch = spring(lt - 0.18, 0.5, 18);
    const c = 1 + 0.08 * Math.max(0, 1.3 - punch) * clamp((lt - 0.18) / 0.05);
    s.img.style.filter = `url(#csXpro) contrast(${(1.04 + (c - 1)).toFixed(3)})`;
    L.cam({ s: 1 + 0.01 * Math.sin(Math.PI * clamp((lt - 0.18) / 0.3)) });
    // rebate slides in from the left, tag rises
    const ri = oExpo(clamp((lt - 0.12) / 0.3)), ro = iCubic(clamp((lt - (d - 0.16)) / 0.14));
    vis(s.reb, ri > 0 && ro < 1);
    s.reb.style.transform = `translateX(${(-70 * (1 - ri) - 70 * ro).toFixed(1)}px)`;
    s.tx.style.transform = `translate(0px,${(1640 - lt * 120).toFixed(1)}px) rotate(-90deg)`;
    const ti = oQuint(clamp((lt - 0.3) / 0.3)), to = iCubic(clamp((lt - (d - 0.18)) / 0.14));
    vis(s.tag, ti > 0 && to < 1);
    fx(s.tag, ti * (1 - to), 0, `translateY(${((1 - ti) * 26 + to * 10).toFixed(1)}px)`);
  },
});
