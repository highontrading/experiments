// Foil Emboss: a hot-foil champagne word is stamped into the frame (die press + deboss shadow) and a specular glint rolls across the metal.
FX.def("rd_foil-emboss", {
  name: "Foil Emboss", cat: "text",
  desc: "A champagne hot-foil word is pressed into the frame like a die stamp, with a soft deboss shadow, and a white specular glint rolls across the metal before it lifts away.",
  use: "Brand names, titles and one-word themes that should feel like a luxury invitation or a perfume box.",
  needs: [],
  params: { word: "Rouge", meta: "Hot foil|24 ct · Nº 03" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -20], ["pv-thump", 0.1, -12], ["paper", 0.11, -24], ["pv-shimmer", 0.32, -17, -0.4], ["pv-chime", 0.6, -22, 0.4], ["pv-reverse", 0.98, -22]],
  setup(L) {
    const P = this.params, [ma, mb] = P.meta.split("|");
    const wrap = el("div", "abs", L.OV);
    wrap.style.cssText = "left:0;width:1080px;top:1060px;height:420px;";
    const mk = (z) => { const d = el("div", "abs", wrap, P.word);
      d.style.cssText = `left:0;width:1080px;top:0;text-align:center;white-space:nowrap;font:italic 400 330px/1.1 DMSerif;letter-spacing:-.01em;z-index:${z};`; return d; };
    const deboss = mk(1);
    deboss.style.color = "rgba(24,0,5,.62)";
    const foil = mk(2);
    foil.style.cssText += "background:linear-gradient(100deg,#7E5C30 0%,#C9A46A 14%,#EEDDB6 24%,#B48D57 36%,#D9BD86 50%,#F1E2BE 58%,#A88250 70%,#DCC291 84%,#8C6A3C 100%);-webkit-background-clip:text;background-clip:text;color:transparent;";
    // fine top edge highlight + crisp contact shadow, like a real foil stamp catching the key light
    const edge = mk(3);
    edge.style.display = "none";
    const glint = mk(4);
    glint.style.cssText += "background:linear-gradient(100deg,rgba(255,250,238,0) 38%,rgba(255,248,232,.35) 45%,rgba(255,253,247,1) 49.5%,rgba(255,253,247,1) 50.5%,rgba(255,248,232,.35) 55%,rgba(255,250,238,0) 62%);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;mix-blend-mode:screen;";
    const star = el("div", "abs", wrap);
    star.style.cssText = "width:90px;height:90px;margin:-45px 0 0 -45px;z-index:5;";
    star.innerHTML = `<svg width="90" height="90" viewBox="-45 -45 90 90"><path d="M0 -42 C2 -8 8 -2 42 0 C8 2 2 8 0 42 C-2 8 -8 2 -42 0 C-8 -2 -2 -8 0 -42Z" fill="#FFF8EA"/><circle r="5" fill="#fff"/></svg>`;
    const rule = el("div", "abs", L.OV);
    rule.style.cssText = "display:none;left:390px;width:300px;top:1066px;height:1px;background:var(--ember);transform-origin:50% 50%;";
    const meta = el("div", "abs", L.OV);
    meta.style.cssText = "left:0;width:1080px;top:1462px;text-align:center;font:500 22px var(--mono);letter-spacing:.32em;color:var(--ivory);text-transform:uppercase;white-space:nowrap";
    meta.innerHTML = `${ma}<span style="color:var(--ember);margin:0 18px">·</span><span style="color:var(--muted)">${mb}</span>`;
    return { wrap, deboss, foil, edge, glint, star, rule, meta };
  },
  frame(k, L, s) {
    // die press: lands hard at ~0.12 s with a tiny settle
    const pr = spring(k.lt - 0.0, 0.62, 22);
    const ex = k.out(0.22, iCubic);
    const sc = 1 + (1 - pr) * 0.09 + ex * 0.03;
    const op = clamp(k.lt / 0.08) * (1 - ex);
    const bl = Math.max(0, (1 - clamp(pr * 1.4)) * 14) + ex * 10;
    fx(s.wrap, op, bl, `translateY(${(ex * -40).toFixed(1)}px) scale(${sc.toFixed(4)})`);
    // deboss shadow grows as the die bites
    const bite = clamp(pr);
    s.deboss.style.transform = `translate(${(2 * bite).toFixed(2)}px, ${(9 * bite).toFixed(2)}px)`;
    s.deboss.style.filter = `blur(${(3 + 5 * (1 - bite)).toFixed(2)}px)`;
    s.deboss.style.opacity = (0.95 * bite).toFixed(3);
    s.foil.style.filter = "drop-shadow(0 2px 1px rgba(40,4,10,.55))";
    // specular glint rolls left -> right
    const gp = ioCubic(clamp((k.lt - 0.26) / 0.62));
    s.glint.style.backgroundPosition = `${(100 - gp * 100).toFixed(2)}% 0`;
    s.glint.style.opacity = (gp > 0 && gp < 1 ? 1 : 0).toString();
    // foil base gradient drifts a little too, so the metal feels lit by a moving source
    s.foil.style.backgroundPosition = `${(gp * 30).toFixed(1)}px 0`;
    // star catch-light where the glint crosses the top of the word
    const bx = (2 * gp - 0.5) * 1080, sa = Math.max(0, 1 - Math.abs(bx - 905) / 170);
    s.star.style.left = "905px"; s.star.style.top = "138px";
    s.star.style.opacity = (oCubic(sa) * 0.95).toFixed(3);
    s.star.style.transform = `scale(${(0.15 + 0.85 * oCubic(sa)).toFixed(3)}) rotate(${(gp * 60).toFixed(1)}deg)`;
    // rule + meta
    const ra = oExpo(clamp((k.lt - 0.14) / 0.45));
    s.rule.style.transform = `scaleX(${ra.toFixed(4)})`; s.rule.style.opacity = (1 - ex).toFixed(3);
    const ma = oCubic(clamp((k.lt - 0.2) / 0.3));
    fx(s.meta, ma * (1 - ex), 0, `translateY(${((1 - oExpo(clamp((k.lt - 0.2) / 0.3))) * 16).toFixed(1)}px)`);
    L.cam({ s: 1 + 0.025 * ioSine(k.p) * (1 - k.out(0.24, ioCubic)), ox: 540, oy: 1300 });
    // a breath of warmth on the set while the foil is up
    L.video({ filter: `brightness(${(1 - 0.08 * op).toFixed(3)})` });
  },
});
