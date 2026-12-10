// Subtext: his line is captioned word by word in bold sans, a copper strike draws through it, and the italic serif
// "what he means" line rises in underneath. Editorial, set directly on the backdrop beside him.
FX.def("sc_subtext", {
  name: "Subtext", cat: "text",
  desc: "His line pops in as a bold caption beside him, then a copper strike-through draws across it and a smaller italic serif line rises underneath with what he actually means.",
  use: "Comedy beats, honest confessions, 'what I said vs what I meant', sarcasm and any punchline that lives in the gap between words and meaning.",
  needs: [],
  params: { says: "Honestly, I love a tight deadline.", means: "I haven't started." },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop", 0.02, -19, -0.3], ["pv-tick", 0.1, -23, -0.3], ["pv-tick2", 0.18, -23, -0.3], ["pv-swipe", 0.44, -17, -0.2], ["pv-pop3", 0.56, -17, -0.3], ["pv-whip", 0.98, -19, -0.4]],
  setup(L) {
    const P = this.params;
    const root = el("div", "abs", L.OV);
    root.style.cssText = "left:76px;top:600px;width:470px;";
    root.innerHTML = `
      <div class="l1" style="display:flex;align-items:center;gap:12px;font:500 21px var(--mono);letter-spacing:.22em;color:rgba(18,24,32,.72)"><span style="width:26px;height:2px;background:rgba(18,24,32,.6)"></span>HE SAYS</div>
      <div class="says" style="position:relative;margin-top:16px;font:700 50px/1.14 var(--sans);letter-spacing:-.015em;color:var(--ink)"></div>
      <div class="l2" style="display:flex;align-items:center;gap:12px;margin-top:40px;font:500 21px var(--mono);letter-spacing:.22em;color:var(--walnut)"><span style="width:26px;height:2px;background:var(--walnut)"></span>HE MEANS</div>
      <div class="mw" style="overflow:hidden;margin-top:6px;padding-bottom:10px"><div class="means serif" style="font-size:68px;line-height:1.02;font-style:italic;letter-spacing:-.015em;color:var(--ink)">${P.means}</div></div>`;
    const says = root.querySelector(".says");
    const words = P.says.split(" ").map((w, i) => { const sp = el("span", "", says); sp.textContent = w + " "; sp.style.display = "inline-block"; sp.style.whiteSpace = "pre"; return sp; });
    const strikes = [0, 1, 2, 3].map(() => { const st = el("div", "abs", says); st.style.cssText = "left:0;height:5px;border-radius:3px;background:var(--copper);transform-origin:0 50%;box-shadow:0 1px 0 rgba(255,255,255,.4);"; return st; });
    return { root, says, words, strikes, l1: root.querySelector(".l1"), l2: root.querySelector(".l2"), means: root.querySelector(".means") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const ex = ioCubic(clamp((lt - (d - 0.2)) / 0.2));
    fx(s.root, 1 - ex, ex * 6, `translateX(${(-ex * 60).toFixed(1)}px)`);
    const a1 = oCubic(clamp(lt / 0.16));
    fx(s.l1, a1, 0, `translateX(${((1 - a1) * -16).toFixed(1)}px)`);
    // words pop in
    const struck = clamp((lt - 0.44) / 0.1);
    s.words.forEach((w, i) => { const p = spring(lt - 0.03 - i * 0.045, 0.6, 22);
      fx(w, clamp(p * 2) * lerp(1, 0.5, struck), 0, `translateY(${((1 - p) * 22).toFixed(1)}px) scale(${(0.9 + 0.1 * p).toFixed(3)})`); });
    // group words into lines and draw one strike per line, staggered
    const lines = [];
    s.words.forEach(w => { const top = w.offsetTop, right = w.offsetLeft + w.offsetWidth - 14;
      const ln = lines.find(l => Math.abs(l.top - top) < 8); if (ln) ln.right = Math.max(ln.right, right); else lines.push({ top, left: w.offsetLeft, right }); });
    s.strikes.forEach((st, i) => { const ln = lines[i]; if (!ln) { st.style.display = "none"; return; }
      st.style.display = "block"; st.style.top = (ln.top + 32).toFixed(0) + "px"; st.style.left = (ln.left - 4) + "px"; st.style.width = (ln.right - ln.left + 8) + "px";
      const p = ioCubic(clamp((lt - 0.42 - i * 0.07) / 0.14));
      st.style.transform = `scaleX(${p.toFixed(4)}) rotate(-1.2deg)`; st.style.opacity = p > 0 ? "1" : "0"; });
    // the meaning
    const a2 = oCubic(clamp((lt - 0.52) / 0.16));
    fx(s.l2, a2, 0, `translateX(${((1 - a2) * -16).toFixed(1)}px)`);
    const m = oQuint(clamp((lt - 0.56) / 0.34));
    s.means.style.transform = `translateY(${((1 - m) * 110).toFixed(1)}px)`;
  },
});
