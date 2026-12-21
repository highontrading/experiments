// Serif Statement: a mono label draws in on a hairline, then one large serif-italic word resolves letter by letter
// out of soft blur, its tracking easing tighter as it settles, tucked behind the speaker's head. Quiet, editorial.
FX.def("serif-statement", {
  name: "Serif Statement", cat: "text",
  desc: "A small mono label draws in on a hairline rule, then one large serif-italic word resolves letter by letter out of soft blur and rises into place behind the speaker's head, its letter-spacing easing tighter as it settles; it dissolves back into blur to leave.",
  use: "The single word that defines the idea ('Consistency.', 'Effortless.'): a magazine-cover moment, calm and expensive.",
  needs: ["cut"],
  params: { label: "THE ONLY RULE", word: "Consistency.", theme: "light", behind: true, size: 230, lift: 80 },
  pre: 0.02, post: 0.1, dur: 2.8,
  sfx: [["mfxu-click", 0.0, -20, 0], ["mfxu-key", 0.08, -24, 0], ["mfxu-glow", 0.25, -21, 0], ["mfxu-chime-2", 0.42, -19, 0], ["mfxu-tap", 2.45, -24, 0]],
  setup(L) {
    const p = this.params, ink = p.theme === "light" ? "#0D0E11" : "#F4F5F7";
    const root = el("div", "abs", MK.host(L, this)); root.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    const lab = el("div", "abs", root); lab.style.cssText = `left:0;width:1080px;display:flex;justify-content:center;align-items:center;gap:20px`;
    lab.innerHTML = `<i class="r" style="display:block;width:80px;height:2px;background:${ink};opacity:.55;transform-origin:100% 50%"></i><span class="t" style="white-space:pre;font-family:var(--mono);font-weight:500;font-size:38px;letter-spacing:.14em;color:${ink};opacity:.75">${p.label}</span><i class="r2" style="display:block;width:80px;height:2px;background:${ink};opacity:.55;transform-origin:0 50%"></i>`;
    const row = el("div", "abs", root);
    row.style.cssText = `left:0;width:1080px;text-align:center;white-space:pre;font-family:var(--serif);font-style:italic;font-size:${p.size}px;line-height:1;color:${ink}`;
    const chars = splitChars(row, p.word);
    return { root, lab, r1: lab.querySelector(".r"), r2: lab.querySelector(".r2"), tl: lab.querySelector(".t"), row, chars, ink };
  },
  frame(k, L, s) {
    const p = this.params, t = k.lt; MK.behind(L, this); if (p.theme === "light") MK.light();
    if (!s.fs) { let w = 0; s.chars.forEach(c => { w += c.offsetWidth; }); s.fs = Math.min(p.size, p.size * 990 / w); s.row.style.fontSize = `${s.fs.toFixed(1)}px`; } const top = k.head[1], base = Math.max(top + p.lift, 175 + p.size * .82), out = seg(k.t, k.t1 - 0.45, k.t1);
    s.row.style.top = `${(base - p.size * 0.82).toFixed(1)}px`;
    s.lab.style.top = `${(base - p.size * 0.82 - 84).toFixed(1)}px`;
    const rl = oExpo(seg(t, 0, 0.5)) * (1 - iCubic(out));
    s.r1.style.transform = `scaleX(${rl.toFixed(4)})`; s.r2.style.transform = `scaleX(${rl.toFixed(4)})`;
    const la = oCubic(seg(t, 0.12, 0.5)) * (1 - iCubic(out));
    s.tl.style.opacity = (0.75 * la).toFixed(3); s.tl.style.letterSpacing = `${(0.14 + (1 - la) * 0.2).toFixed(3)}em`;
    // the word: tracking eases from wide to set, letters resolve from blur in a soft cascade
    const tr = oQuint(seg(t, 0.25, 1.4));
    s.row.style.letterSpacing = `${(0.06 - 0.085 * tr).toFixed(4)}em`;
    s.chars.forEach((c, i) => {
      const a = oQuint(seg(t, 0.3 + i * 0.045, 1.0 + i * 0.045)), b = iCubic(seg(k.t, k.t1 - 0.45 + i * 0.015, k.t1 - 0.05 + i * 0.015));
      c.style.opacity = (a * (1 - b)).toFixed(3);
      c.style.filter = `blur(${((1 - a) * 14 + b * 12).toFixed(2)}px)`;
      c.style.transform = `translateY(${((1 - a) * 36 - b * 20).toFixed(1)}px)`;
    });
  },
});
