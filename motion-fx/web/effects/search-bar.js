// Search Bar: a frosted search field settles above the speaker, a query types itself behind a soft caret, then a
// results panel unfolds beneath it row by row and one result is selected with a gentle highlight.
FX.def("search-bar", {
  name: "Search Bar", cat: "ui",
  desc: "A frosted search field settles above the speaker, a query types itself behind a soft blinking caret, then a results panel unfolds beneath it row by row with hairline dividers and one result is selected with a gentle highlight and a pluck.",
  use: "The question your audience is asking ('how to scale without hiring'), and the answers you are about to give.",
  needs: [],
  params: { query: "how to scale without hiring", results: ["Automate client onboarding", "AI follow-ups that close", "Systems over staff"], pick: 2, accent: "2F6BFF", theme: "dark", rowH: 104 },
  pre: 0.02, post: 0.1, dur: 3.2,
  sfx: [["mfxu-tap", 0.02, -18, 0], ["mfxu-haptic", 0.05, -18, 0], ["mfxu-key", 0.3, -22, 0], ["mfxu-key-2", 0.42, -23, 0], ["mfxu-key", 0.54, -22, 0],
        ["mfxu-key-2", 0.66, -23, 0], ["mfxu-key", 0.78, -22, 0], ["mfxu-key-2", 0.9, -23, 0], ["mfxu-key", 1.02, -22, 0], ["mfxu-click", 1.32, -18, 0],
        ["mfxu-tick", 1.45, -22, 0], ["mfxu-tick", 1.55, -22, 0], ["mfxu-tick", 1.65, -22, 0], ["mfxu-select", 2.0, -17, 0], ["mfxu-tick", 2.9, -24, 0]],
  setup(L) {
    const p = this.params, light = p.theme === "light", ink = light ? "#0D0E11" : "#F4F5F7";
    const root = el("div", "abs", MK.host(L, this)); root.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    const bar = el("div", "abs " + (light ? "mc-glass-l" : "mc-glass-d"), root);
    bar.style.cssText += ";left:110px;width:860px;height:124px;border-radius:62px;display:flex;align-items:center;padding:0 40px;gap:24px";
    bar.innerHTML = `<svg width="44" height="44" viewBox="-22 -22 44 44"><circle cx="-4" cy="-4" r="13" fill="none" stroke="${ink}" stroke-width="4" opacity=".7"/><path d="M 6 6 L 16 16" stroke="${ink}" stroke-width="4" stroke-linecap="round" opacity=".7"/></svg>
      <div class="q" style="white-space:pre;font-family:var(--sans);font-weight:500;font-size:44px;letter-spacing:-.02em;color:${ink}"></div><i class="c" style="display:block;width:3px;height:52px;background:#${p.accent}"></i>`;
    const panel = el("div", "abs " + (light ? "mc-glass-l" : "mc-glass-d"), root);
    panel.style.cssText += ";left:110px;width:860px;border-radius:40px;overflow:hidden";
    const rows = p.results.map((r, i) => { const d = el("div", "", panel);
      d.style.cssText = `position:relative;height:${p.rowH}px;display:flex;align-items:center;gap:22px;padding:0 40px;border-top:${i ? `1.5px solid ${rgba(ink, .1)}` : "none"};font-family:var(--sans);font-size:${Math.round(p.rowH * 0.39)}px;font-weight:500;letter-spacing:-.02em;color:${ink}`;
      d.innerHTML = `<i class="hl" style="position:absolute;inset:8px 10px;border-radius:30px;background:${rgba("#" + p.accent, light ? .12 : .3)};transform-origin:0 50%"></i><svg style="position:relative" width="30" height="30" viewBox="-15 -15 30 30"><path d="M -6 9 L 8 -5 M -2 -5 L 8 -5 L 8 5" fill="none" stroke="${ink}" stroke-width="3.5" stroke-linecap="round" opacity=".5"/></svg><span style="position:relative">${r}</span>`;
      return d; });
    return { root, bar, q: bar.querySelector(".q"), c: bar.querySelector(".c"), panel, rows };
  },
  frame(k, L, s) {
    const p = this.params, t = k.lt; MK.behind(L, this); if (p.theme === "light") MK.light();
    const y0 = Math.max(60, k.head[1] - 430), out = seg(k.t, k.t1 - 0.42, k.t1), eo = iCubic(out);
    const a = spring(t, 0.7, 12);
    s.bar.style.top = `${(y0 - (1 - a) * 40 - eo * 30).toFixed(1)}px`;
    s.bar.style.opacity = (clamp(t / 0.12) * (1 - eo)).toFixed(3); s.bar.style.filter = `blur(${((1 - clamp(a)) * 8 + eo * 8).toFixed(2)}px)`;
    const n = Math.floor(clamp((t - 0.3) / 0.82) * p.query.length);
    txt(s.q, p.query.slice(0, n));
    s.c.style.opacity = ((Math.floor(t * 2.2) % 2 === 0 || (t > 0.3 && t < 1.15)) ? 1 : 0) * (1 - eo);
    // results unfold, row by row
    const unfold = oQuint(seg(t, 1.3, 1.85));
    s.panel.style.top = `${(y0 + 138).toFixed(1)}px`;
    s.panel.style.height = `${(unfold * p.rowH * s.rows.length).toFixed(1)}px`;
    s.panel.style.opacity = (clamp(unfold * 4) * (1 - eo)).toFixed(3);
    s.rows.forEach((r, i) => { const ra = oCubic(seg(t, 1.4 + i * 0.1, 1.75 + i * 0.1));
      r.style.opacity = ra.toFixed(3); r.style.transform = `translateY(${((1 - ra) * 12).toFixed(1)}px)`;
      const hl = r.querySelector(".hl"); hl.style.transform = `scaleX(${(i === p.pick - 1 ? oExpo(seg(t, 2.0, 2.4)) : 0).toFixed(4)})`; });
  },
});
