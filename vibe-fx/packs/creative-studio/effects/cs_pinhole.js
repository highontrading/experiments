// Pinhole: the frame closes into a pinhole-camera image: a heavy round vignette, soft dreamy focus, lifted warm blacks
// and long-exposure ghosting of his movement, an exposure timer counting; then the lens opens back to sharp.
FX.def("cs_pinhole", {
  name: "Pinhole", cat: "camera",
  desc: "The shot closes into a pinhole-camera image: a heavy round vignette, soft dreamy focus and faint long-exposure ghosts trailing his movement while an exposure timer counts, then the lens opens back to crisp footage.",
  use: "Nostalgic, dreamy or reflective beats; memories, slow moments, or a laugh you want to linger on.",
  needs: [],
  params: { label: "PINHOLE  ·  f/220" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-reverse", 0.0, -19], ["pv-pad", 0.08, -24], ["pv-tick", 0.3, -24], ["pv-tick2", 0.55, -24], ["pv-tick", 0.8, -24], ["shutter", 0.96, -18], ["pv-whoosh", 0.98, -22]],
  setup(L) {
    const P = this.params;
    const ghosts = [0, 1, 2].map(i => { const g = el("div", "abs", L.IF); g.style.cssText = "left:0;top:0;width:1080px;height:1920px;mix-blend-mode:lighten;"; return g; });
    const vig = el("div", "abs", L.OV); vig.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const leak = el("div", "abs", L.OV);
    leak.style.cssText = "left:0;top:0;width:1080px;height:1920px;mix-blend-mode:screen;background:radial-gradient(40% 30% at 92% 38%,rgba(255,170,110,.22),rgba(255,170,110,0));";
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:0;top:1430px;width:1080px;text-align:center;white-space:nowrap;";
    lab.innerHTML = `<div style="display:inline-flex;align-items:center;gap:18px;font:500 22px var(--mono);letter-spacing:.24em;color:var(--cream);text-shadow:0 2px 12px rgba(23,17,12,.9)">
      <span class="dot"></span><span>${P.label}</span><span style="opacity:.5">·</span><span class="tm" style="font-weight:700">0.0 S</span></div>`;
    return { ghosts, vig, leak, lab, tm: lab.querySelector(".tm") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const a = oCubic(clamp(lt / 0.26)), b = ioCubic(clamp((lt - (d - 0.24)) / 0.24));
    const m = a * (1 - b);
    // soft focus + lifted, slightly faded warm tone
    L.video({ blur: 3.2 * m, filter: `contrast(${(1 - 0.12 * m).toFixed(3)}) saturate(${(1 - 0.25 * m).toFixed(3)}) sepia(${(0.22 * m).toFixed(3)}) brightness(${(1 + 0.05 * m).toFixed(3)})` });
    // long-exposure ghosts: earlier footage frames layered faintly
    s.ghosts.forEach((g, i) => {
      const f = Math.max(0, k.ft - (i + 1) * 3);
      L.frameEl(g, f);
      fx(g, m * (0.34 - i * 0.08), 3.5 + i, "");
      g.style.filter = `blur(${(3.5 + i).toFixed(1)}px) sepia(.25) saturate(.8)`;
      vis(g, m > 0.01);
    });
    // round vignette: closes in from beyond the frame, opens back out at the end
    const R = lerp(1500, 560, m);
    s.vig.style.background = `radial-gradient(circle at 52% 47%, rgba(23,17,12,0) ${(R * 0.42).toFixed(0)}px, rgba(23,17,12,.55) ${(R * 0.78).toFixed(0)}px, rgba(23,17,12,.93) ${R.toFixed(0)}px, #120c08 ${(R * 1.2).toFixed(0)}px)`;
    vis(s.vig, m > 0.005); vis(s.leak, m > 0.005); s.leak.style.opacity = (m * (0.7 + 0.3 * Math.sin(lt * 5))).toFixed(3);
    const li = oQuint(clamp((lt - 0.18) / 0.25));
    fx(s.lab, li * (1 - b), 0, `translateY(${((1 - li) * 14).toFixed(1)}px)`); vis(s.lab, li > 0 && b < 1);
    txt(s.tm, (clamp((lt - 0.2) / (d - 0.44)) * 4).toFixed(1) + " S");
    L.grade({ vignette: 1 + 0.0 * m });
  },
});
