// Paper Shred: he and the chair are cut into even vertical paper strips (empty studio plate behind). In a staggered
// left-to-right wave the strips separate, slide down by different amounts and twist slightly, each with a paper-white
// cut edge and a soft shadow on the backdrop; then they slide back up in the same order and re-form him.
FX.def("sc_paper-shred", {
  name: "Paper Shred", cat: "person",
  desc: "He and the chair are sliced into even vertical paper strips that separate and slide down in a staggered wave, each with a paper-white cut edge, a slight twist and a soft shadow on the backdrop, before they slide back up in order and re-form him.",
  use: "Ideas that fall apart, 'scrap that', deleting a plan, or as a playful break-and-rebuild beat for the speaker.",
  needs: ["cut", "plate"],
  params: { strips: 26 },
  pre: 0.0, post: 0.1,
  sfx: [["paper", 0.02, -15], ["pv-swipe", 0.06, -20, -0.3], ["pv-typing", 0.1, -22], ["paper", 0.7, -18], ["pv-reverse", 0.72, -20, 0.3], ["pv-thump", 1.08, -18]],
  setup(L) {
    const N = this.params.strips, x0 = 124, w = Math.ceil(724 / N);
    const box = el("div", "abs", L.IF);
    box.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const S = [];
    const r = rng(616);
    for (let i = 0; i < N; i++) {
      const st = el("div", "abs", box);
      st.style.cssText = `left:${x0 + i * w}px;top:0;width:${w}px;height:1920px;overflow:hidden;transform-origin:50% 900px;`;
      const p = el("div", "person", st); p.style.left = (-(x0 + i * w)) + "px";
      S.push({ st, p, drop: 55 + r() * 85, tw: (r() - .5) * 2, j: r() });
    }
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:76px;top:440px;white-space:nowrap;";
    lab.innerHTML = `<div style="font:500 22px var(--mono);letter-spacing:.24em;color:rgba(18,24,32,.72);display:flex;align-items:center;gap:12px"><span class="dot"></span><span class="ph">SHREDDING</span></div>
      <div style="font:400 100px/1 var(--serif);color:var(--ink);margin-top:12px;letter-spacing:-.02em"><span class="n">0</span><i style="font-size:56px;color:var(--slate)"> / ${N} strips</i></div>`;
    return { box, S, lab, ph: lab.querySelector(".ph"), n: lab.querySelector(".n"), N, w, x0 };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    if (lt >= d) return;
    L.plate(true); L.video({ opacity: clamp((lt - 1.17) / 0.1) });
    let cut = 0, back = 0;
    s.S.forEach((o, i) => {
      L.person(o.p);
      const f = i / (s.N - 1);
      const tOut = 0.05 + f * 0.26 + o.j * 0.03, tIn = 0.66 + f * 0.22 + o.j * 0.03;
      const pOut = clamp((lt - tOut) / 0.3), pIn = clamp((lt - tIn) / 0.26);
      const down = oBack(pOut, 1.3) * (1 - ioCubic(pIn));
      const sway = Math.sin(lt * 6 + i * 0.7) * 2.2 * down;
      if (pOut > 0.15) cut++; if (pIn > 0.6) back++;
      if (down < 0.002) { o.st.style.transform = "none"; o.st.style.filter = "none"; return; }
      const spread = (i - (s.N - 1) / 2) * 3.2 * down;   // strips fan apart slightly
      o.st.style.transform = `translate(${spread.toFixed(2)}px,${(o.drop * down).toFixed(1)}px) rotate(${(o.tw * 3.2 * down + sway * 0.3).toFixed(3)}deg) skewY(${(o.tw * 2.5 * down).toFixed(3)}deg) scaleX(${(1 - 0.12 * Math.abs(o.tw) * down).toFixed(4)})`;
      // paper-white cut edges (follow the cut-out's alpha), then a soft cool shadow on the backdrop
      const ea = (0.9 * clamp(down * 3)).toFixed(3);
      o.st.style.filter = `brightness(${(1 - 0.12 * down * (0.5 + o.tw * 0.5)).toFixed(3)}) drop-shadow(2px 0 0 rgba(250,251,250,${ea})) drop-shadow(-1.5px 0 0 rgba(250,251,250,${ea})) drop-shadow(10px 12px 10px rgba(38,56,70,${(0.32 * down).toFixed(3)}))`;
    });
    const lin = oExpo(clamp(lt / 0.25)), lout = iCubic(clamp((lt - (d - 0.16)) / 0.16));
    fx(s.lab, lin * (1 - lout), lout * 4, `translateY(${((1 - lin) * 20).toFixed(1)}px)`);
    txt(s.ph, lt < 0.66 ? "SHREDDING" : lt < 1.0 ? "RE-FORMING" : "RE-FORMED");
    txt(s.n, String(lt < 0.66 ? cut : back));
  },
});
