// Headline Stack: big condensed headlines, each set to fill the column width like a newspaper front page, rise in from the
// bottom of a masked column beside him and push the stack upward; datelines and hairline rules between, copper marker on the last.
FX.def("sc_headline-stack", {
  name: "Headline Stack", cat: "text",
  desc: "Big condensed headlines, each justified to the full column width like a newspaper front page, rise in one after another beside him and push the earlier ones up the column, finished with a serif deck line.",
  use: "Lists of rules or takeaways, punchy openers, manifestos, 'news' style announcements and quick-fire statements.",
  needs: [],
  params: { lines: ["Sit down.", "Slow down.", "Look up.", "Stay a while."], deck: "From the studio chair", dateline: "Morning edition" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-thump", 0.0, -15, -0.3], ["pv-thump", 0.16, -16, -0.3], ["pv-thump", 0.32, -16, -0.3], ["pv-thump", 0.48, -14, -0.3], ["paper", 0.6, -21, -0.3], ["pv-whip", 0.97, -19, -0.4]],
  setup(L) {
    const P = this.params;
    const col = el("div", "abs", L.OV);
    col.style.cssText = "left:72px;top:372px;width:380px;height:650px;overflow:hidden;-webkit-mask-image:linear-gradient(180deg,transparent 0,#000 46px);mask-image:linear-gradient(180deg,transparent 0,#000 46px);";
    const stack = el("div", "abs", col);
    stack.style.cssText = "left:0;top:650px;width:380px;";
    const items = P.lines.map((t, i) => {
      const it = el("div", "", stack);
      it.style.cssText = "position:relative;padding-top:12px;";
      it.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;border-top:${i ? "1px solid rgba(18,24,32,.35)" : "3px solid var(--ink)"};padding-top:8px;
          font:500 20px var(--mono);letter-spacing:.18em;color:rgba(18,24,32,.72);text-transform:uppercase"><span>${i ? `Nº ${String(i + 1).padStart(2, "0")}` : P.dateline}</span>
          ${i === P.lines.length - 1 ? `<span style="width:12px;height:12px;background:var(--copper);display:inline-block"></span>` : `<span>p.${i + 1}</span>`}</div>
        <div class="hl" style="font:400 100px/0.92 Condensed;color:var(--ink);text-transform:uppercase;white-space:nowrap;margin-top:6px;letter-spacing:.005em">${t}</div>`;
      return it;
    });
    const deck = el("div", "", stack);
    deck.style.cssText = "padding-top:10px;font:400 40px/1.05 var(--serif);font-style:italic;color:var(--ink);";
    deck.textContent = P.deck;
    return { col, stack, items, deck, hls: items.map(i => i.querySelector(".hl")), fitted: false };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    // justify each headline to the column width (once fonts are in)
    if (!s.fitted && document.fonts.check("40px Condensed")) {
      s.hls.forEach(h => { h.style.display = "inline-block"; h.style.fontSize = "100px"; const w = h.getBoundingClientRect().width; h.style.display = "block"; h.style.fontSize = Math.min(150, 100 * 380 / w).toFixed(2) + "px"; });
      s.fitted = true;
    }
    const T = [0.0, 0.16, 0.32, 0.48];
    let off = 0;
    s.items.forEach((it, i) => { const h = it.offsetHeight, p = spring(lt - T[i], 0.7, 17);
      off += h * p;
      it.style.opacity = clamp((lt - T[i]) / 0.06).toFixed(3); });
    const dp = spring(lt - 0.6, 0.8, 24);
    off += s.deck.offsetHeight * dp;
    s.deck.style.opacity = clamp((lt - 0.6) / 0.1).toFixed(3);
    // keep the newest block at the bottom of the column
    s.stack.style.transform = `translateY(${(-off).toFixed(1)}px)`;
    // exit: column wipes up
    const ex = ioCubic(clamp((lt - (d - 0.2)) / 0.2));
    s.col.style.clipPath = `inset(0 0 ${(ex * 100).toFixed(2)}% 0)`;
    s.stack.style.marginTop = (-ex * 120).toFixed(1) + "px";
  },
});
