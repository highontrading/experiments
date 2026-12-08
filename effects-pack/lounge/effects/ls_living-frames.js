// Living Frames: one by one, the prints in five gallery frames behind him turn over (a sliver of light sweeps down the
// glass) into small living portraits of him from other moments, toned like the prints; then they turn back.
FX.def("ls_living-frames", {
  name: "Living Frames", cat: "person",
  desc: "One by one, the prints in five gallery frames behind him turn into small living portraits of him from other moments, toned in warm sepia and silver like the real prints, glass glare and all, then turn back.",
  use: "Openers, 'all versions of me', memories, recaps or any beat about past moments; quietly magical, like a Hogwarts portrait wall.",
  needs: ["cut"],
  params: { frames: "C, D, G, F, E" },
  pre: 0.0, post: 0.08,
  sfx: [["pv-shimmer", 0.02, -21, -0.2], ["pv-glass", 0.08, -22, -0.35], ["pv-tick", 0.16, -24, 0.1], ["pv-tick2", 0.24, -24, -0.6], ["pv-tick", 0.3, -24, 0.4], ["pv-glass", 0.36, -24, 0.45], ["pv-glow", 0.5, -24, 0], ["pv-reverse", 0.92, -22, 0]],
  setup(L) {
    // [x, y, w, h, footage frame, focus x, focus y, crop width, tone, start]
    const DEF = [
      [306, 462, 121, 173, 300, 556, 1000, 470, "warm", 0.04],
      [544, 415, 97, 145, 64, 552, 850, 250, "bw", 0.12],
      [120, 521, 91, 128, 200, 600, 1180, 640, "warm", 0.2],
      [731, 427, 50, 85, 150, 560, 900, 300, "bw", 0.27],
      [734, 270, 44, 82, 332, 551, 840, 200, "warm", 0.33],
    ];
    const TONE = { warm: "sepia(.55) saturate(.7) contrast(1.12) brightness(.95)", bw: "grayscale(1) sepia(.18) contrast(1.2) brightness(1.02)" };
    const BG = { warm: "radial-gradient(90% 70% at 40% 32%,#6A5440 0%,#3E2F22 50%,#1E1610 100%)", bw: "radial-gradient(90% 70% at 40% 32%,#8A8278 0%,#4A443E 52%,#1E1B18 100%)" };
    const wins = DEF.map(([x, y, w, h, f, cx, cy, cw, tone, st]) => {
      const win = el("div", "abs", L.IB);
      win.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;overflow:hidden;filter:blur(.45px);`;
      const inner = el("div", "abs", win);
      inner.style.cssText = `inset:0;overflow:hidden;`;
      const bd = el("div", "abs", inner); bd.style.cssText = `inset:0;background:${BG[tone]};`;
      const s = w / cw, ch = cw * h / w;
      const per = el("div", "person", inner);
      per.style.transformOrigin = "0 0";
      per.style.transform = `translate(${(w / 2 - cx * s).toFixed(2)}px,${(h / 2 - cy * s).toFixed(2)}px) scale(${s.toFixed(5)})`;
      per.style.filter = TONE[tone];
      const vg = el("div", "abs", inner); vg.style.cssText = `inset:0;background:radial-gradient(120% 90% at 50% 42%,rgba(0,0,0,0) 55%,rgba(20,10,3,.5) 100%);`;
      const glass = el("div", "abs", win);
      glass.style.cssText = `inset:0;background:linear-gradient(160deg,rgba(255,240,220,.18),rgba(255,240,220,0) 42%);box-shadow:inset 2px 3px 5px rgba(20,10,3,.55);`;
      const line = el("div", "abs", win);
      line.style.cssText = `left:-10%;width:120%;top:0;height:10px;margin-top:-5px;background:linear-gradient(180deg,rgba(255,236,200,0),rgba(255,248,236,.95),rgba(255,236,200,0));box-shadow:0 0 14px 3px rgba(255,170,90,.55);`;
      return { win, inner, per, line, f, st, h };
    });
    return { wins };
  },
  frame(k, L, s) {
    L.cut(true);
    const lt = k.lt, d = k.d;
    s.wins.forEach((o, i) => {
      const a = ioCubic(clamp((lt - o.st) / 0.2));                         // sweep down: reveal
      const b = ioCubic(clamp((lt - (d - 0.3) - i * 0.03) / 0.16));       // sweep up: hide
      const on = a > 0 && b < 1;
      vis(o.win, on);
      if (!on) return;
      // revealed region: top..(a) while entering, top..(1-b) while leaving
      const cover = b > 0 ? 1 - b : a;
      o.inner.style.clipPath = `inset(0 0 ${((1 - cover) * 100).toFixed(2)}% 0)`;
      o.line.style.top = (cover * o.h).toFixed(1) + "px";
      o.line.style.opacity = (cover > 0.001 && cover < 0.999 ? 1 : 0).toFixed(2);
      L.person(o.per, clamp(o.f + Math.floor(lt * 24), 0, 357));
    });
  },
});
