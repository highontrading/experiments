// Outline Fill: a huge hollow word rises in, then each letter floods solid from the bottom with a liquid wave front.
FX.def("outline-fill", {
  name: "Outline Fill", cat: "text",
  desc: "A huge hollow condensed word rises in over the lower frame, then each letter floods solid ivory from the bottom with a rolling liquid edge, sealed by an ember full stop.",
  use: "Punchy one-word statements ('ICON', 'DROP', 'SOLD') where the word should feel like it is being charged up.",
  needs: [],
  params: { word: "ICON" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -16], ["pv-riser", 0.18, -22], ["pv-pop", 0.3, -22, -0.3], ["pv-pop2", 0.4, -22, -0.1], ["pv-pop3", 0.5, -22, 0.1], ["pv-pop", 0.6, -22, 0.3], ["pv-thump", 0.8, -13]],
  setup(L) {
    const P = this.params, word = String(P.word);
    const shade = el("div", "abs", L.OV);
    shade.style.cssText = "left:0;top:980px;width:1080px;height:940px;background:linear-gradient(180deg,rgba(10,10,11,0),rgba(10,10,11,.55) 45%,rgba(10,10,11,.7));";
    const wrap = el("div", "abs", L.OV);
    wrap.style.cssText = "left:-36px;top:1090px;width:1080px;text-align:center;white-space:nowrap;";
    const letters = [...word].map(c => {
      const sp = el("span", "", wrap);
      sp.style.cssText = "position:relative;display:inline-block;font:400 410px/1 Condensed, var(--sans);letter-spacing:0;margin:0 6px;color:transparent;-webkit-text-stroke:3px rgba(242,237,227,.92);";
      sp.textContent = c;
      const f = el("span", "", sp);
      f.style.cssText = "position:absolute;left:0;top:0;color:var(--ivory);-webkit-text-stroke:3px var(--ivory);";
      f.textContent = c;
      return { sp, f };
    });
    const dot = el("span", "", letters[letters.length - 1].sp);   // hangs off the last letter so the word stays centred
    dot.style.cssText = "position:absolute;right:-78px;bottom:62px;width:58px;height:58px;border-radius:50%;background:var(--ember);-webkit-text-stroke:0;box-shadow:0 0 40px rgba(255,90,31,.45);";
    const lab = el("div", "abs label", L.OV);
    lab.style.cssText += ";left:120px;top:1050px;color:var(--ivory);";
    lab.innerHTML = `OUTLINE <span style="color:var(--faint)">→</span> SOLID`;
    const pct = el("div", "abs label", L.OV);
    pct.style.cssText += ";right:120px;top:1050px;text-align:right;font-variant-numeric:tabular-nums;";
    return { shade, wrap, letters, dot, lab, pct, word, fit: 0,
      stg: letters.length <= 4 ? 0.1 : 0.3 / (letters.length - 1) };   // longer words fill faster, finishing on time
  },
  frame(k, L, s) {
    const lt = k.lt;
    if (!s.fit) {   // longer words shrink to fit (measured here: web fonts are loaded by the first frame); default stays 410px
      s.fit = 1;
      const g = document.createElement("canvas").getContext("2d"); g.font = "400 410px Condensed";
      const w = g.measureText(s.word).width + 12 * [...s.word].length, sc = w > 760 ? 760 / w : 1;
      if (sc < 1) {
        s.wrap.style.top = `${(1090 + 410 * (1 - sc) * 0.6).toFixed(1)}px`;
        s.letters.forEach(o => { o.sp.style.fontSize = `${(410 * sc).toFixed(1)}px`; o.sp.style.margin = `0 ${(6 * sc).toFixed(2)}px`; });
        s.dot.style.right = `${(-78 * sc).toFixed(1)}px`; s.dot.style.bottom = `${(62 * sc).toFixed(1)}px`;
        s.dot.style.width = s.dot.style.height = `${(58 * Math.max(sc, 0.6)).toFixed(1)}px`;
      }
    }
    const ex = k.out(0.18, iCubic);
    const ea = k.env(0.2, 0.18);
    fx(s.shade, ea, 0);
    // letters rise in (staggered), the whole word drops out at the end
    s.letters.forEach((o, i) => {
      const a = oExpo(clamp((lt - i * 0.035) / 0.34));
      fx(o.sp, Math.min(clamp(a * 1.5), 1), (1 - a) * 14, `translateY(${((1 - a) * 160).toFixed(1)}px)`);
      // liquid fill, bottom to top, with a rolling wave front
      const fp = ioCubic(clamp((lt - 0.24 - i * s.stg) / 0.26));
      const lvl = 100 * (1 - fp);                               // % from top where the fill surface sits
      const amp = 2.6 * Math.sin(fp * Math.PI);                // wave only while moving
      const pts = [];
      for (let j = 0; j <= 12; j++) { const x = j / 12 * 100;
        const y = lvl + amp * Math.sin(j / 12 * Math.PI * 2 + lt * 18 + i * 1.7); pts.push(`${x.toFixed(1)}% ${clamp(y, -5, 105).toFixed(2)}%`); }
      pts.push("100% 105%", "0% 105%");
      o.f.style.clipPath = fp <= 0 ? "inset(100% 0 0 0)" : `polygon(${pts.join(",")})`;
    });
    // ember full stop seals it
    const dp = spring(lt - 0.74, 0.45, 20);
    s.dot.style.transform = `translateY(${((1 - Math.min(dp, 1)) * -60).toFixed(1)}px) scale(${Math.max(0, dp).toFixed(3)})`;
    s.dot.style.opacity = lt < 0.74 ? 0 : 1;
    s.wrap.style.transform = `translateY(${(ex * 120).toFixed(1)}px) scale(${(1 + 0.025 * oCubic(clamp((lt - 0.74) / 0.4)) - ex * 0.04).toFixed(4)})`;
    s.wrap.style.opacity = (1 - ex).toFixed(3);
    s.wrap.style.filter = ex > 0.01 ? `blur(${(ex * 14).toFixed(1)}px)` : "none";
    // labels: fill percentage runs with the letters
    const tot = clamp((lt - 0.24) / (0.26 + 0.3));
    txt(s.pct, `FILL ${String(Math.round(100 * ioCubic(tot))).padStart(3, " ")}%`);
    s.pct.style.color = tot >= 1 ? "var(--ivory)" : "var(--muted)";
    const la = Math.min(oCubic(clamp((lt - 0.12) / 0.25)), 1 - ex);
    fx(s.lab, la, 0, `translateY(${((1 - la) * 12).toFixed(1)}px)`);
    fx(s.pct, la, 0, `translateY(${((1 - la) * 12).toFixed(1)}px)`);
    L.cam({ s: 1 + 0.03 * oCubic(clamp(lt / 0.9)) * (1 - k.out(0.2, ioCubic)) });
  },
});
