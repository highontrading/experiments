// Chapter Card: the shot sinks into deep oxblood and a film intertitle composes itself: a drawn fleuron,
// "Chapter", a towering roman numeral rising out of a mask, a champagne-diamond rule and an italic title.
FX.def("rd_chapter-card", {
  name: "Chapter Card", cat: "text",
  desc: "The shot sinks into deep oxblood and a film intertitle composes itself: a hand-drawn fleuron, a towering roman numeral rising out of a mask, a hairline rule opening from a champagne diamond and an italic chapter title.",
  use: "Structuring a story into parts, 'part two', new topics, act breaks and any moment that wants a cinematic pause.",
  needs: [],
  params: { numeral: "IV", title: "The Quiet Hour", kicker: "Chapter" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pad", 0.0, -20], ["pv-whoosh", 0.02, -21], ["pv-thump", 0.12, -15], ["pv-shimmer", 0.3, -21], ["pv-tick2", 0.46, -23], ["pv-reverse", 1.0, -22]],
  setup(L) {
    const P = this.params;
    const veil = el("div", "abs", L.OV);
    veil.style.cssText = "inset:0;background:radial-gradient(75% 48% at 50% 50%, rgba(46,6,13,.87), rgba(14,1,4,.96) 100%);";
    const box = el("div", "abs", L.OV);
    box.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const NS = "http://www.w3.org/2000/svg";
    // fleuron: two mirrored scrolls around a small lozenge, drawn on
    const orn = document.createElementNS(NS, "svg");
    orn.setAttribute("viewBox", "-200 -40 400 80"); orn.setAttribute("width", "560"); orn.setAttribute("height", "112");
    orn.style.cssText = "position:absolute;left:260px;top:610px;overflow:visible;";
    const scroll = "M 14 0 C 34 -20, 66 -22, 88 -6 C 104 6, 126 8, 138 -4 C 148 -14, 140 -28, 126 -24 C 116 -20, 118 -8, 128 -8";
    const tail = "M 18 6 C 46 22, 84 22, 112 12";
    const paths = [];
    [1, -1].forEach(sx => [scroll, tail].forEach((d, j) => {
      const p = document.createElementNS(NS, "path"); p.setAttribute("d", d); p.setAttribute("fill", "none");
      p.setAttribute("stroke", "#F2EDE3"); p.setAttribute("stroke-width", j ? 1.6 : 2.4); p.setAttribute("stroke-linecap", "round");
      p.setAttribute("pathLength", "1"); p.setAttribute("transform", `scale(${sx},1)`); p.setAttribute("opacity", j ? .7 : 1);
      orn.appendChild(p); paths.push(p); }));
    const loz = document.createElementNS(NS, "path"); loz.setAttribute("d", "M 0 -9 L 7 0 L 0 9 L -7 0 Z"); loz.setAttribute("fill", "#F2EDE3");
    orn.appendChild(loz);
    box.appendChild(orn);
    const kick = el("div", "abs", box);
    kick.style.cssText = "left:0;width:1080px;top:748px;text-align:center;font:500 26px/1 var(--mono);letter-spacing:.62em;text-indent:.62em;text-transform:uppercase;color:rgba(242,237,227,.72);white-space:nowrap;";
    kick.textContent = P.kicker;
    // numeral in a mask
    const mask = el("div", "abs", box);
    mask.style.cssText = "left:0;width:1080px;top:790px;height:330px;overflow:hidden;text-align:center;";
    const num = el("div", "", mask);
    num.style.cssText = "font:400 340px/330px var(--serif);letter-spacing:.04em;color:var(--ivory);white-space:nowrap;";
    const nch = splitChars(num, P.numeral);
    // rule with a champagne diamond
    const rule = el("div", "abs", box);
    rule.style.cssText = "left:240px;width:600px;top:1146px;height:20px;";
    rule.innerHTML = `<div class="l" style="position:absolute;right:316px;top:9px;width:284px;height:1px;background:linear-gradient(90deg,rgba(242,237,227,0),rgba(242,237,227,.7));transform-origin:100% 50%"></div>
      <div class="r" style="position:absolute;left:316px;top:9px;width:284px;height:1px;background:linear-gradient(90deg,rgba(242,237,227,.7),rgba(242,237,227,0));transform-origin:0 50%"></div>
      <div class="d" style="position:absolute;left:290px;top:0;width:20px;height:20px;"><div style="position:absolute;left:3px;top:3px;width:14px;height:14px;background:var(--champagne);transform:rotate(45deg);box-shadow:0 0 18px rgba(230,207,159,.45)"></div></div>`;
    const ttl = el("div", "abs", box);
    ttl.style.cssText = "left:0;width:1080px;top:1192px;text-align:center;font:italic 400 82px/1.1 var(--serif);color:var(--ivory);white-space:nowrap;letter-spacing:-.005em;";
    ttl.textContent = P.title;
    return { veil, box, paths, loz, kick, nch, num, rl: rule.querySelector(".l"), rr: rule.querySelector(".r"), dia: rule.querySelector(".d"), ttl };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const ex = k.out(0.2, iCubic);
    // veil + a slow push that settles by t1
    const va = Math.min(k.inn(0.22, oCubic), 1 - k.out(0.22, ioCubic));
    fx(s.veil, va, 0);
    L.cam({ s: 1 + 0.035 * Math.sin(Math.PI * clamp(k.p)) });
    fx(s.box, 1 - ex, ex * 8, `translateY(${(-ex * 30).toFixed(1)}px)`);
    // fleuron draws outward from the centre
    const od = ioCubic(clamp((lt - 0.1) / 0.5));
    s.paths.forEach(p => p.setAttribute("stroke-dasharray", `${od.toFixed(4)} 2`));
    const lz = spring(lt - 0.06, 0.5, 20);
    s.loz.setAttribute("transform", `scale(${clamp(lz, 0, 1.4).toFixed(3)})`);
    // kicker tracks in
    const ka = oExpo(clamp((lt - 0.06) / 0.4));
    s.kick.style.letterSpacing = `${(0.9 - 0.28 * ka).toFixed(3)}em`;
    fx(s.kick, ka, (1 - ka) * 6);
    // numeral: each glyph rises out of the mask on a spring
    s.nch.forEach((c, i) => {
      const a = spring(lt - 0.1 - i * 0.07, 0.72, 13);
      c.style.transform = `translateY(${((1 - a) * 330).toFixed(1)}px)`;
    });
    s.num.style.transform = `scale(${(1 + 0.03 * ioSine(clamp((lt - 0.4) / 0.8))).toFixed(4)})`;
    // rule opens from the diamond
    const rp = oExpo(clamp((lt - 0.34) / 0.5));
    s.rl.style.transform = s.rr.style.transform = `scaleX(${rp.toFixed(4)})`;
    const dp = spring(lt - 0.3, 0.55, 18);
    s.dia.style.transform = `scale(${clamp(dp, 0, 1.5).toFixed(3)}) rotate(${((1 - clamp(dp)) * 90).toFixed(1)}deg)`;
    s.dia.style.opacity = clamp(dp * 3).toFixed(3);
    // title: rises and sharpens
    const ta = oCubic(clamp((lt - 0.42) / 0.36));
    fx(s.ttl, ta, (1 - ta) * 10, `translateY(${((1 - oExpo(clamp((lt - 0.42) / 0.4))) * 26).toFixed(1)}px)`);
  },
});
