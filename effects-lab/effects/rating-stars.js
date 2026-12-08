// Rating Stars: a glass review card rises; five hairline stars fill one after another with a sweep and pop while the score counts up to the score (default 4.8).
FX.def("rating-stars", {
  name: "Rating Stars", cat: "data",
  desc: "A dark-glass review card rises; five hairline stars sweep-fill with ivory one after another, each landing with a spring pop and a tiny spark, while a large serif score counts up to the score and the last star stops just short of full.",
  use: "Reviews, verdicts and 'would I recommend it?' moments for products, places or anything being rated.",
  needs: [],
  params: { score: 4.8, reviews: "2,481", product: "THE TEE — OFF-WHITE" },   // score: 0-5 (one decimal shown)
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop2", 0.02, -17], ["pv-pop3", 0.3, -20, -0.4], ["pv-pop3", 0.39, -20, -0.2], ["pv-pop3", 0.48, -20, 0], ["pv-pop3", 0.57, -20, 0.2], ["pv-pop3", 0.66, -21, 0.4], ["pv-chime", 0.74, -16], ["pv-whoosh", 1.02, -22]],
  setup(L) {
    const esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const P = { score: clamp(+this.params.score || 0, 0, 5), reviews: esc(this.params.reviews), product: esc(this.params.product) };
    const card = el("div", "abs glass", L.OV);
    card.style.cssText += ";left:110px;top:1130px;width:840px;height:420px;background:rgba(12,12,14,.68);";
    const starD = "M50 6 C52.6 6 54 7.6 55.2 10.2 L66 32.8 L90.6 36.2 C96.2 37 98 42.6 94 46.6 L76.2 64 L80.4 88.6 C81.4 94.2 76.6 97.6 71.6 95 L50 83.4 L28.4 95 C23.4 97.6 18.6 94.2 19.6 88.6 L23.8 64 L6 46.6 C2 42.6 3.8 37 9.4 36.2 L34 32.8 L44.8 10.2 C46 7.6 47.4 6 50 6 Z";
    const stars = [...Array(5)].map((_, i) => {
      const w = el("div", "abs", card);
      w.style.cssText = `left:${48 + i * 152}px;top:92px;width:132px;height:132px;`;
      w.innerHTML = `<svg width="132" height="132" viewBox="0 0 100 100" style="overflow:visible">
        <defs><clipPath id="rsC${i}"><rect class="cr" x="0" y="0" width="0" height="100"/></clipPath></defs>
        <path d="${starD}" fill="rgba(242,237,227,.04)" stroke="rgba(242,237,227,.42)" stroke-width="1.6"/>
        <path d="${starD}" fill="#F2EDE3" clip-path="url(#rsC${i})"/>
        <g class="sp" stroke="#F2EDE3" stroke-width="2" stroke-linecap="round" opacity="0">${[0, 1, 2, 3, 4, 5].map(j => { const a = j / 6 * Math.PI * 2 - Math.PI / 2;
          return `<line x1="${(50 + Math.cos(a) * 58).toFixed(1)}" y1="${(52 + Math.sin(a) * 58).toFixed(1)}" x2="${(50 + Math.cos(a) * 68).toFixed(1)}" y2="${(52 + Math.sin(a) * 68).toFixed(1)}"/>`; }).join("")}</g></svg>`;
      return { w, cr: w.querySelector(".cr"), sp: w.querySelector(".sp") };
    });
    const top = el("div", "abs", card);
    top.style.cssText = "left:48px;right:48px;top:36px;display:flex;justify-content:space-between;font:500 21px var(--mono);letter-spacing:.2em;color:var(--muted)";
    top.innerHTML = `<span>RATING</span><span class="pd" style="white-space:nowrap">${P.product}</span>`;
    const bot = el("div", "abs", card);
    bot.style.cssText = "left:48px;right:48px;top:262px;display:flex;align-items:baseline;gap:14px;";
    bot.innerHTML = `<span class="sc serif" style="font-size:112px;line-height:1;color:var(--ivory);font-variant-numeric:tabular-nums">0.0</span>
      <span class="serif" style="font-size:52px;color:var(--faint)"><i>/ 5</i></span><span style="flex:1"></span>
      <span style="display:flex;flex-direction:column;align-items:flex-end;gap:8px"><span class="rv" style="font:600 30px var(--sans);color:var(--ivory)">${P.reviews} reviews</span>
      <span class="vf" style="display:flex;align-items:center;gap:10px;font:500 20px var(--mono);letter-spacing:.18em;color:var(--muted)"><span class="dot"></span>VERIFIED BUYERS</span></span>`;
    return { card, stars, sc: bot.querySelector(".sc"), vf: bot.querySelector(".vf"), P, pd: top.querySelector(".pd"), rv: bot.querySelector(".rv"), fit: 0 };
  },
  frame(k, L, s) {
    const lt = k.lt, P = s.P;
    if (!s.fit && s.card.offsetWidth) {   // a long product name / review line shrinks to fit (once fonts are loaded); defaults untouched
      s.fit = 1;
      const w = s.pd.offsetWidth; if (w > 560) s.pd.style.fontSize = `${(21 * 560 / w).toFixed(1)}px`;
      s.rv.style.whiteSpace = "nowrap"; const rw = s.rv.offsetWidth; if (rw > 380) s.rv.style.fontSize = `${(30 * 380 / rw).toFixed(1)}px`;
    }
    const sp = spring(lt - 0.02, 0.7, 14), ex = k.out(0.2, iCubic);
    fx(s.card, Math.min(clamp(sp * 2), 1 - ex), ex * 10, `translateY(${((1 - sp) * 220 + ex * 120).toFixed(1)}px) scale(${(0.95 + 0.05 * sp).toFixed(4)})`);
    // stars fill in sequence, the last one partially (4.9)
    s.stars.forEach((st, i) => {
      const t0 = 0.2 + i * 0.09;
      const target = clamp(P.score - i);                  // 1, 1, 1, 1, 0.9
      const f = ioCubic(clamp((lt - t0) / 0.12)) * target;
      // star tips span x 4..96 of the viewBox
      st.cr.setAttribute("width", (f > 0.999 ? 100 : 4 + 92 * f).toFixed(2));
      const land = lt - t0 - 0.1;
      const pop = land > 0 ? 1 + 0.16 * Math.exp(-land * 9) * Math.sin(land * 26) : 1;
      const rise = oBack(clamp((lt - 0.08 - i * 0.04) / 0.3), 2);
      st.w.style.transform = `translateY(${((1 - rise) * 40).toFixed(1)}px) scale(${pop.toFixed(4)})`;
      st.w.style.opacity = clamp((lt - 0.06 - i * 0.04) / 0.14).toFixed(3);
      // spark
      const spk = clamp(land / 0.22);
      st.sp.setAttribute("opacity", (land > 0 && spk < 1 ? (1 - spk) * 0.9 : 0).toFixed(3));
      st.sp.setAttribute("transform", `translate(50 52) scale(${(0.85 + 0.35 * oCubic(spk)).toFixed(3)}) translate(-50 -52)`);
    });
    // score counts with the fills
    const v = P.score * ioCubic(clamp((lt - 0.2) / 0.56));
    txt(s.sc, v.toFixed(1));
    const vf = clamp((lt - 0.74) / 0.15);
    s.vf.style.color = vf > 0 ? "var(--ivory)" : "var(--muted)";
    s.vf.style.opacity = (0.5 + 0.5 * vf).toFixed(3);
    L.cam({ s: 1 + 0.02 * k.env(0.3, 0.2) });
  },
});
