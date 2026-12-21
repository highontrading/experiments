// Versus Bars: a giant outlined pixel "But" slides in at the edge, then two rows land under it: the competitor's,
// with an outline heart and a short grey bar, and yours, with a solid heart and an accent highlighter bar that
// sweeps out long and glows.
FX.def("versus-bars", {
  name: "Versus Bars", cat: "data",
  desc: "A giant outlined pixel word slides in at the frame edge, then two rows land beneath it: the competitor's, with an outline heart and a short grey bar, and yours, with a solid heart and an accent highlighter bar that sweeps out long with a glow.",
  use: "Comparisons and turns ('But... competitor's vs yours'): a quick, playful versus beat above the speaker's head.",
  needs: [],
  params: { big: "But", them: "Competitor's", you: "Yours", accent: "E4FF3A", theme: "light" },
  pre: 0.04, post: 0.1, dur: 2.4,
  sfx: [["mfx-whoosh", 0.0, -16, -0.4], ["mfx-thock", 0.18, -15, -0.3], ["mfx-pop", 0.42, -18, -0.1], ["mfx-key", 0.48, -21, 0],
        ["mfx-pop", 0.66, -15, 0.1], ["mfx-swipe", 0.72, -16, 0.2], ["mfx-ping-4", 0.95, -16, 0.2], ["mfx-swish", 2.1, -20, 0]],
  setup(L) {
    const p = this.params, A = "#" + p.accent, ink = p.theme === "light" ? "#0D0E11" : "#F4F5F7";
    const root = el("div", "abs", L.IF); root.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    const big = el("div", "abs", root, p.big);
    big.style.cssText = `white-space:pre;font-family:var(--pixel);font-weight:600;font-size:330px;line-height:1;letter-spacing:-.04em;color:${rgba(ink, .13)}`;   // solid pale fill: a stroke would outline every pixel square
    const heart = (solid) => `<svg width="64" height="58" viewBox="0 0 32 29"><path d="M16 27 C 4 18, 1 12, 1 8 C 1 4, 4 1, 8 1 C 12 1, 14 4, 16 6 C 18 4, 20 1, 24 1 C 28 1, 31 4, 31 8 C 31 12, 28 18, 16 27 Z" fill="${solid ? ink : "none"}" stroke="${ink}" stroke-width="2.6"/></svg>`;
    const mkRow = (label, solid, barCol) => { const r = el("div", "abs", root); r.style.cssText = "display:flex;align-items:center;gap:22px";
      r.innerHTML = `<div class="hh">${heart(solid)}</div><div class="bw" style="position:relative;padding:10px 26px"><div class="bar" style="position:absolute;inset:0;border-radius:4px;background:${barCol};transform-origin:0 50%"></div>
        <span class="lb" style="position:relative;white-space:pre;font-family:var(--sans);font-weight:${solid ? 600 : 500};font-size:${solid ? 64 : 46}px;letter-spacing:-.03em;color:${ink}">${label}</span></div>`; return r; };
    const r1 = mkRow(p.them, false, rgba(ink, .08)), r2 = mkRow(p.you, true, A);
    return { root, big, r1, r2, A, ink };
  },
  frame(k, L, s) {
    if (this.params.theme === "light") MK.light();
    const t = k.lt, [cx, top] = k.head, out = iCubic(seg(k.t, k.t1 - 0.32, k.t1));
    const y0 = top - 600;
    const bs = spring(t, 0.7, 11);
    s.big.style.left = `${(-30 - (1 - bs) * 500 - out * 500).toFixed(1)}px`; s.big.style.top = `${y0.toFixed(1)}px`;
    mblur(s.big, Math.abs(spring(t + 1 / 30, 0.7, 11) - bs) * 500 * 0.5 + out * 30, 0);
    const row = (r, t0, y, x) => { const a = spring(t - t0, 0.55, 14);
      r.style.left = `${(x + (1 - a) * 80).toFixed(1)}px`; r.style.top = `${y.toFixed(1)}px`;
      r.style.opacity = (clamp((t - t0) / 0.06) * (1 - out)).toFixed(3); return a; };
    row(s.r1, 0.4, y0 + 330, cx - 250);
    row(s.r2, 0.64, y0 + 430, cx - 290);
    const b1 = s.r1.querySelector(".bar"), b2 = s.r2.querySelector(".bar");
    b1.style.transform = `scaleX(${oExpo(seg(t, 0.46, 0.7)).toFixed(4)})`;
    const sw = oExpo(seg(t, 0.72, 1.05));
    b2.style.transform = `scaleX(${sw.toFixed(4)})`;
    b2.style.boxShadow = `0 0 ${(40 * sw).toFixed(0)}px ${rgba(s.A, .6 * sw)}`;
    const hh = s.r2.querySelector(".hh"), beat = Math.exp(-Math.max(0, t - 0.95) * 6) * Math.sin(Math.max(0, t - 0.95) * 26);
    hh.style.transform = `scale(${(1 + 0.18 * beat).toFixed(3)})`;
  },
});
