// Footnote: a copper superscript numeral pops up beside his head like a reference mark; a hairline rule draws at the
// bottom of the frame and the matching footnote types in, in small editorial serif.
FX.def("sc_footnote", {
  name: "Footnote", cat: "text",
  desc: "A copper serif superscript numeral springs up beside his head like a reference mark, then a hairline rule draws near the bottom of the frame and the matching footnote types itself in, in small editorial serif, before both fold away.",
  use: "Adding a dry aside, a source, a disclaimer or a punchline to what the speaker just said, magazine style.",
  needs: ["head"],
  params: { note: ["Shot in one take.", "Nothing was retouched."], source: "Studio notes, p. 12" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop", 0.02, -15, 0.3], ["pv-tick", 0.28, -21, -0.2], ["pv-typing", 0.34, -19, -0.2], ["pv-tick2", 0.78, -22], ["pv-swipe", 1.0, -21]],
  setup(L) {
    const P = this.params;
    const sup = el("div", "abs", L.OV);
    sup.style.cssText = "left:0;top:0;font:italic 400 132px/1 var(--serif);color:var(--copper);transform-origin:30% 70%;text-shadow:0 8px 24px rgba(110,65,38,.18)";
    sup.textContent = "1";
    const ring = el("div", "abs", L.OV);
    ring.style.cssText = "left:0;top:0;width:96px;height:96px;border-radius:50%;border:1.5px solid rgba(18,24,32,.4);";
    const fn = el("div", "abs glass", L.OV);
    fn.style.cssText += ";left:430px;top:1408px;width:514px;height:166px;padding:18px 30px 0;border-radius:24px;";
    fn.innerHTML = `<div class="ru" style="width:110px;height:2px;background:#121820;opacity:.85;transform-origin:0 50%"></div>
      <div style="margin-top:12px;position:relative;font:400 40px/44px var(--serif);color:var(--ink);letter-spacing:-.005em">
        <span class="n" style="position:absolute;left:-2px;top:-4px;font-style:italic;color:var(--walnut);font-size:26px;display:inline-block">1</span><div class="tx" style="padding-left:18px;white-space:nowrap"></div><span class="car" style="position:absolute;width:2px;height:32px;background:#121820;left:0;top:0"></span></div>
      <div class="src" style="margin-top:4px;margin-left:18px;font:500 20px var(--mono);letter-spacing:.2em;text-transform:uppercase;color:rgba(18,24,32,.66)">— ${P.source}</div>`;
    const tx = fn.querySelector(".tx"), chars = [];
    P.note.forEach(line => { const d = el("div", "", tx); chars.push(...splitChars(d, line)); });
    return { sup, ring, fn, ru: fn.querySelector(".ru"), n: fn.querySelector(".n"), car: fn.querySelector(".car"), src: fn.querySelector(".src"), chars };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const [hx, ht, hw] = k.head;
    const ex = clamp((lt - (d - 0.18)) / 0.18), exE = iCubic(ex);
    // superscript: springs in, small settle wiggle, pulses when the footnote lands
    const sp = spring(lt - 0.01, 0.45, 18);
    const pulse = 1 + 0.12 * Math.sin(clamp((lt - 0.8) / 0.18) * Math.PI);
    const x = hx + hw + 34, y = ht - 70;
    fx(s.sup, clamp(lt / 0.06) * (1 - exE), exE * 6, `translate(${x.toFixed(1)}px,${(y + (1 - sp) * 50 - exE * 30).toFixed(1)}px) scale(${(clamp(sp, 0, 2) * pulse).toFixed(4)}) rotate(${((1 - sp) * -14).toFixed(2)}deg)`);
    const rp = clamp((lt - 0.06) / 0.4);
    fx(s.ring, (1 - rp) * (rp > 0 ? 0.9 : 0), 0, `translate(${(x + 2 - 48 * oCubic(rp)).toFixed(1)}px,${(y + 22 - 48 * oCubic(rp)).toFixed(1)}px) scale(${(0.4 + 1.6 * oCubic(rp)).toFixed(3)})`);
    // footnote: rule draws, number lands, text types
    const ru = oExpo(clamp((lt - 0.24) / 0.3));
    s.ru.style.transform = `scaleX(${(ru * (1 - exE)).toFixed(4)})`;
    const np = spring(lt - 0.3, 0.6, 18);
    s.n.style.opacity = clamp((lt - 0.3) / 0.05).toFixed(3);
    s.n.style.transform = `translateY(${(-14 + (1 - np) * 20).toFixed(1)}px)`;
    const tp = clamp((lt - 0.34) / 0.46), nShow = Math.floor(tp * s.chars.length + 0.001);
    s.chars.forEach((c, i) => { c.style.display = i < nShow ? "inline-block" : "none"; });
    const last = s.chars[Math.max(0, nShow - 1)];
    if (last && nShow > 0) { s.car.style.left = (last.offsetLeft + last.offsetWidth + 3) + "px"; s.car.style.top = (last.parentNode.offsetTop + 5) + "px"; }
    else { s.car.style.left = "18px"; s.car.style.top = "5px"; }
    s.car.style.opacity = (lt > 0.32 && (tp < 1 || Math.floor(lt * 4) % 2 === 0) ? 1 : 0).toFixed(2);
    const sa = oCubic(clamp((lt - 0.74) / 0.2));
    fx(s.src, sa, 0, `translateY(${((1 - sa) * 10).toFixed(1)}px)`);
    const ci = spring(lt - 0.2, 0.7, 16);
    fx(s.fn, clamp((lt - 0.2) / 0.08) * (1 - clamp(exE * 1.6)), exE * 4, `translateY(${((1 - ci) * 40 + exE * 30).toFixed(1)}px)`);
  },
});
