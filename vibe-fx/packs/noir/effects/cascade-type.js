// Cascade Type: a big italic serif word drops in and cascades down the frame in repeated stacked lines; every new line
// leaves an outlined echo behind it. Difference-blended so it reads over the dark room and the white tee alike.
FX.def("cascade-type", {
  name: "Cascade Type", cat: "text",
  desc: "A giant italic serif word drops in and cascades down their torso in six stacked repeats, each leaving an outlined echo, landing on a solid line with an ember full stop.",
  use: "Repetition and rhythm beats: 'again', 'more', 'every day', loops and habits; words the narrator repeats or stresses.",
  needs: [],
  params: { word: "again", lines: 6 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -18], ["pv-tick", 0.11, -22, -0.3], ["pv-tick2", 0.18, -22, -0.1], ["pv-tick", 0.25, -22, 0.1], ["pv-tick2", 0.32, -22, 0.3], ["pv-thump", 0.4, -15], ["pv-pop", 0.5, -18]],
  setup(L) {
    const P = this.params, N = P.lines;
    const wrap = el("div", "abs", L.OV);
    wrap.style.cssText = "left:0;top:0;width:1080px;height:1920px;mix-blend-mode:difference;";
    // echoes are difference-blended (they read over the wall and the white tee alike); the final line is plain ivory
    const lines = [...Array(N)].map((_, i) => { const d = el("div", "abs", i === N - 1 ? L.OV : wrap);
      d.style.cssText = "left:0;top:0;width:1080px;text-align:center;font:italic 400 210px/1 var(--serif);letter-spacing:-.025em;white-space:nowrap;";
      d.innerHTML = `<span>${P.word}</span>`; return d; });
    const dot = el("div", "abs", L.OV);
    dot.style.cssText = "left:0;top:0;width:24px;height:24px;border-radius:50%;background:var(--ember);box-shadow:0 0 24px rgba(255,90,31,.55);";
    const lab = el("div", "abs label", L.OV);
    lab.style.cssText += ";left:72px;top:1470px;white-space:nowrap;";
    lab.innerHTML = `<span style="color:var(--ivory)">${String(N).padStart(2, "0")}</span>&nbsp;&nbsp;REPEATS · CASCADE`;
    return { wrap, lines, dot, lab, N };
  },
  frame(k, L, s) {
    const N = s.N, top = 640, pitch = 112;
    const slot = (i) => top + i * pitch;
    const ts = (i) => 0.04 + i * 0.07;
    const ex = k.out(0.2, iCubic);
    s.lines.forEach((d, i) => {
      const a = clamp((k.lt - ts(i)) / 0.2);
      let y;
      if (i === 0) y = slot(0) - 90 * (1 - oExpo(a));
      else y = lerp(slot(i - 1), slot(i), oExpo(a));
      // exit: the stack retracts up into the first line
      y = lerp(y, slot(0), ex);
      const on = k.lt >= ts(i);
      const last = i === N - 1;
      const nextT = last ? 99 : ts(i + 1);
      const solid = last ? 1 : 1 - clamp((k.lt - nextT) / 0.1);
      // echoes fade toward the top; a slow brightness wave keeps running down the stack while it holds
      const depth = 0.35 + 0.65 * (i / (N - 1));
      const wave = 0.82 + 0.18 * Math.sin(k.lt * 9 - i * 1.2);
      const sa = depth * wave;
      d.style.color = `rgba(242,237,227,${solid.toFixed(3)})`;
      d.style.webkitTextStroke = `2px rgba(242,237,227,${Math.max(sa, solid).toFixed(3)})`;
      const op = on ? clamp((k.lt - ts(i)) / 0.06) * (1 - ex) : 0;
      fx(d, op, (i === 0 ? (1 - a) * 10 : 0) + ex * 6, `translateY(${y.toFixed(1)}px)`);
    });
    // ember full stop lands after the final line
    const lastLine = s.lines[N - 1], w = lastLine.firstChild.offsetWidth;
    const dp = spring(k.lt - 0.5, 0.5, 20);
    const dy = slot(N - 1) + 210 * 0.66 + lerp(0, slot(0) - slot(N - 1), ex);
    s.dot.style.transform = `translate(${(540 + w / 2 + 4).toFixed(1)}px,${dy.toFixed(1)}px) scale(${Math.max(0, dp).toFixed(3)})`;
    s.dot.style.opacity = (k.lt > 0.5 ? 1 - ex : 0).toFixed(3);
    const la = k.env(0.3, 0.18);
    fx(s.lab, la * 0.95, 0, `translateY(${((1 - la) * 16).toFixed(1)}px)`);
  },
});
