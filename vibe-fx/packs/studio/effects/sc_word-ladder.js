// Word Ladder: two hairline rails draw up beside him and words stack from the bottom like rungs of a ladder, each
// one dropping onto its rung with a click; the top rung lands on a graphite plate in copper.
FX.def("sc_word-ladder", {
  name: "Word Ladder", cat: "text",
  desc: "Two graphite hairline rails draw up beside him and words climb from the bottom like rungs of a ladder, each dropping onto its rung with a soft click and a step number, until the top word lands on a graphite plate in copper.",
  use: "Progressions and step-by-step journeys: 'idea to launch', levelling up, career paths or any list that builds to a payoff.",
  needs: [],
  params: { words: ["Idea", "Draft", "Shoot", "Edit", "Post"] },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -22, -0.4], ["pv-click", 0.14, -19, -0.4], ["pv-click", 0.25, -19, -0.4], ["pv-click", 0.36, -19, -0.4], ["pv-click", 0.47, -19, -0.4], ["pv-thump", 0.6, -16, -0.4], ["pv-chime", 0.64, -21, -0.3], ["pv-whoosh", 1.06, -22, -0.3]],
  setup(L) {
    const P = this.params, N = P.words.length;
    const w = el("div", "abs", L.OV); w.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const X0 = 84, X1 = 420, YB = 884, GAP = 102;
    let h = `<div class="r0" style="position:absolute;left:${X0}px;top:${YB - GAP * N - 6}px;width:2px;height:${GAP * N + 36}px;background:#27323C;transform-origin:50% 100%"></div>
      <div class="r1" style="position:absolute;left:${X1}px;top:${YB - GAP * N - 6}px;width:2px;height:${GAP * N + 36}px;background:#27323C;transform-origin:50% 100%"></div>`;
    P.words.forEach((wd, i) => {
      const y = YB - GAP * i, top = i === N - 1;
      h += `<div class="ru" style="position:absolute;left:${X0}px;top:${y}px;width:${X1 - X0 + 2}px;height:2px;background:${top ? "transparent" : "rgba(18,24,32,.5)"};transform-origin:0 50%"></div>
        <div class="nm" style="position:absolute;left:${X1 - 52}px;top:${y - 30}px;font:500 20px var(--mono);letter-spacing:.14em;color:rgba(18,24,32,.66)">${String(i + 1).padStart(2, "0")}</div>
        <div class="wd" style="position:absolute;left:${X0 + 22}px;top:${y - (top ? 100 : 88)}px;${top ? "padding:4px 26px 10px;border-radius:20px;background:linear-gradient(180deg,#27323C,#151B22);box-shadow:0 18px 40px rgba(38,56,70,.3);" : ""}">
          <div class="serif" style="font-size:${top ? 84 : 80}px;line-height:1.05;letter-spacing:-.015em;color:${top ? "var(--copper)" : "var(--ink)"};white-space:nowrap">${top ? `<i>${wd}</i>` : wd}</div></div>`;
    });
    w.innerHTML = h;
    return { w, r: [w.querySelector(".r0"), w.querySelector(".r1")], ru: [...w.querySelectorAll(".ru")], nm: [...w.querySelectorAll(".nm")], wd: [...w.querySelectorAll(".wd")], N };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, N = s.N;
    const ex = clamp((lt - (d - 0.22)) / 0.2);
    const rin = oExpo(clamp(lt / 0.32));
    s.r.forEach((r, i) => { r.style.transform = `scaleY(${(rin * (1 - iCubic(clamp((ex - 0.3) / 0.7)))).toFixed(4)})`; r.style.opacity = (1 - clamp((ex - 0.6) / 0.4)).toFixed(3); });
    for (let i = 0; i < N; i++) {
      const t0 = 0.06 + i * 0.11;
      const ru = oExpo(clamp((lt - t0 + 0.02) / 0.16));
      const o = clamp((ex - (N - 1 - i) * 0.1) / 0.5);    // exit: top first, words slide out left
      s.ru[i].style.transform = `scaleX(${(ru * (1 - oCubic(o))).toFixed(4)})`;
      const drop = spring(lt - t0, 0.55, 24);
      const op = clamp((lt - t0) / 0.05) * (1 - oCubic(o));
      fx(s.wd[i], op, o * 6, `translate(${(-oCubic(o) * 60).toFixed(1)}px,${((1 - drop) * -46).toFixed(1)}px)`);
      fx(s.nm[i], clamp((lt - t0 - 0.06) / 0.1) * (1 - o), 0);
    }
  },
});
