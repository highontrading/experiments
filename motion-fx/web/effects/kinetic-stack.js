// Kinetic Stack: a multi-line typographic composition above the speaker. Each line rises out of its own mask in turn
// (heavy grotesk, serif italic, mono, pixel), highlighter sweeps run behind the key words, the block drifts gently,
// and the lines leave the same way they came, upward, one after another.
FX.def("kinetic-stack", {
  name: "Kinetic Stack", cat: "text",
  desc: "A tight multi-line typographic composition sets above the speaker: each line rises out of its own mask in turn, mixing heavy grotesk, serif italic, mono and pixel type, highlighter sweeps run behind the key words, the block breathes, then the lines leave upward one after another.",
  use: "A full sentence with rhythm ('Stop / trading time / for money.'): poster typography that plays out as it's said.",
  needs: [],
  params: { lines: [{ t: "Stop", f: "grot", s: 170 }, { t: "trading time", f: "serif", s: 130 }, { t: "FOR", f: "mono", s: 40 }, { t: "money.", f: "pixel", s: 200, hi: true }],
            accent: "E4FF3A", theme: "light", behind: false, gap: 0.16 },
  pre: 0.02, post: 0.1, dur: 2.8,
  sfx: [["mfxu-haptic", 0.0, -16, 0], ["mfxu-click", 0.02, -19, 0], ["mfxu-tap", 0.18, -19, 0], ["mfxu-tick", 0.34, -20, 0], ["mfxu-settle", 0.5, -16, 0],
        ["mfxu-select", 0.62, -19, 0], ["mfxu-tick", 2.45, -22, 0], ["mfxu-tick", 2.55, -22, 0]],
  setup(L) {
    const p = this.params, ink = p.theme === "light" ? "#0D0E11" : "#F4F5F7", A = "#" + p.accent;
    const root = el("div", "abs", MK.host(L, this)); root.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    const F = { grot: "font-family:var(--sans);font-weight:800;letter-spacing:-.055em", serif: "font-family:var(--serif);font-style:italic;letter-spacing:-.01em",
                mono: "font-family:var(--mono);font-weight:500;letter-spacing:.34em", pixel: "font-family:var(--pixel);font-weight:560;letter-spacing:-.04em" };
    const lines = p.lines.map(l => { const m = el("div", "", root); m.style.cssText = `position:absolute;left:0;width:1080px;text-align:center;overflow:hidden;height:${Math.round(l.s * 1.08)}px`;
      m.innerHTML = `<div class="in" style="position:relative;display:inline-block;white-space:pre;line-height:1.05;font-size:${l.s}px;${F[l.f] || F.grot};color:${ink}">${l.hi ? `<i class="hb" style="position:absolute;left:-14px;right:-14px;top:22%;bottom:6%;background:${A};transform-origin:0 50%"></i>` : ""}<span style="position:relative">${l.t}</span></div>`;
      return { m, inn: m.querySelector(".in"), hb: m.querySelector(".hb"), l }; });
    return { root, lines };
  },
  frame(k, L, s) {
    const p = this.params, t = k.lt; MK.behind(L, this); if (p.theme === "light") MK.light();
    const top = k.head[1], total = s.lines.reduce((a, q) => a + q.l.s * 1.08, 0);
    const fit = Math.min(1, (top - 50 - 92) / total); s.root.style.transformOrigin = '50% 0'; let y = 0; s.root.style.transform = `translateY(${(top - 50 - total * fit).toFixed(1)}px) scale(${fit.toFixed(4)})`;
    s.lines.forEach((q, i) => {
      const h = q.l.s * 1.08, a = oQuint(seg(t, i * p.gap, i * p.gap + 0.45)), b = iCubic(seg(k.t, k.t1 - 0.45 + i * 0.06, k.t1 - 0.15 + i * 0.06));
      q.m.style.top = `${(y + Math.sin(t * 1.6 + i) * 3).toFixed(1)}px`;
      q.inn.style.transform = `translateY(${((1 - a) * h - b * h).toFixed(1)}px)`;
      mblur(q.inn, 0, (1 - a) * 6 + b * 6);
      if (q.hb) q.hb.style.transform = `scaleX(${oExpo(seg(t, i * p.gap + 0.4, i * p.gap + 0.75)).toFixed(4)})`;
      y += h;
    });
  },
});
