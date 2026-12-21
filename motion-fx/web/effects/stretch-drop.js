// Stretch Drop: tall condensed letters fall in one by one, stretched long by their speed, squash on impact and
// spring back, filled with a glowing accent-to-white gradient; a small caption sits above.
FX.def("stretch-drop", {
  name: "Stretch Drop", cat: "text",
  desc: "Tall condensed capitals fall in one after another, stretched long and motion-blurred by their speed, squash flat on impact with a felt thud and spring back up, each filled with a gradient that glows from the accent into white; a small caption sits above, and the word drops away at the end.",
  use: "Punchy two-word titles and hooks ('HIT RECORD', 'GO LIVE', 'NEW DROP'): a heavy headline that lands on the beat.",
  needs: [],
  params: { word: "HIT RECORD", caption: "He runs into the room", accent: "3CF27A" },
  pre: 0.02, post: 0.12, dur: 3.4,
  // thuds land with the letters of the default word: impact = (index + 1.5 per space) * 0.06 + 0.16
  sfx: [["mfx-swish", 0.0, -19, -0.4], ["mfx-thock", 0.16, -12, -0.35], ["mfx-thock", 0.22, -13, -0.25], ["mfx-thock", 0.28, -13, -0.15],
        ["mfx-thock", 0.49, -13, 0], ["mfx-thock", 0.55, -13, 0.1], ["mfx-thock", 0.61, -13, 0.15], ["mfx-thock", 0.67, -13, 0.2],
        ["mfx-thock", 0.73, -13, 0.25], ["mfx-thock", 0.79, -12, 0.3], ["mfx-sub-kick", 0.79, -13, 0.3], ["mfx-key", 0.85, -22, 0], ["mfx-whoosh", 3.05, -20, 0]],
  setup(L) {
    const A = "#" + this.params.accent;
    const root = el("div", "abs", L.IF); root.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    const cap = el("div", "abs", root, this.params.caption);
    cap.style.cssText = "left:0;width:1080px;text-align:center;font-family:var(--sans);font-weight:600;font-size:40px;letter-spacing:-.01em;color:#F4F5F7";
    const row = el("div", "abs", root);
    row.style.cssText = "left:0;width:1080px;text-align:center;white-space:pre;font-family:var(--tall);font-weight:700;font-size:300px;line-height:1;letter-spacing:-.01em";
    const chars = splitChars(row, String(this.params.word).toUpperCase());
    chars.forEach(c => { c.style.backgroundImage = `linear-gradient(180deg, ${lighten(A, .2)} 0%, ${A} 35%, #FFFFFF 92%)`;
      c.style.webkitBackgroundClip = "text"; c.style.color = "transparent"; c.style.transformOrigin = "50% 100%"; });
    return { root, cap, row, chars, A };
  },
  frame(k, L, s) {
    const t = k.lt, cy = k.head[1] - 40, out = seg(k.t, k.t1 - 0.34, k.t1);
    if (!s.fit) { const w = s.chars.reduce((a, c) => a + c.offsetWidth, 0); s.fit = Math.min(300, 300 * 980 / Math.max(1, w)); s.row.style.fontSize = `${s.fit.toFixed(1)}px`; }
    s.row.style.top = `${cy - s.fit / 2}px`;
    s.cap.style.top = `${cy - s.fit / 2 - 64}px`;
    s.cap.style.opacity = (oCubic(seg(t, 0.75, 1.0)) * (1 - iCubic(out))).toFixed(3);
    s.cap.style.transform = `translateY(${((1 - oCubic(seg(t, 0.75, 1.0))) * 20).toFixed(1)}px)`;
    let j = 0;
    s.chars.forEach((c, i) => {
      if (c.textContent.trim() === "") { j += 1.5; return; }    // the space gives a beat
      const t0 = 0.0 + (i + j) * 0.06, fall = 0.16;
      const u = (t - t0) / fall;
      const ex = iCubic(seg(k.t, k.t1 - 0.34 + i * 0.015, k.t1 - 0.06 + i * 0.015));
      if (u <= 0) { c.style.opacity = 0; return; }
      let y, sy, sx, blur;
      if (u < 1) { const e = u * u; y = (1 - e) * -900; sy = 1 + 0.9 * u; sx = 1 - 0.18 * u; blur = 22 * u; }
      else { const tl = t - t0 - fall;                        // after impact: squash then damped spring back
        const sq = Math.exp(-tl * 9) * Math.cos(tl * 26);
        y = 0; sy = 1 - 0.32 * sq; sx = 1 + 0.2 * sq; blur = 0; }
      y += ex * 700; blur += ex * 26; sy *= 1 + ex * 0.5;
      c.style.opacity = (1 - clamp(ex * 1.4)).toFixed(3);
      c.style.transform = `translateY(${y.toFixed(1)}px) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
      mblur(c, 0, blur, u >= 1 ? glow(s.A, 0.35 * Math.exp(-(t - t0 - fall) * 2) + 0.12) : "");
    });
  },
});
