// Echo Clones: the speaker multiplies. Duotone copies slide out from behind on both sides, each a beat late, then fold back in.
FX.def("echo-clones", {
  name: "Echo Clones", cat: "decor", desc: "Duotone copies of the speaker slide out from behind on both sides, each running a few frames late so gestures ripple through the row, a short line sets above, and the copies fold back in.",
  use: "'Do the work of five people', 'clone yourself', a whole team that is one person.", needs: ["cut"],
  params: { word: "Five of you.", lead: "", theme: "dark", accent: "7C5CFF", deep: "120B2E", n: 3, spread: 205, font: "serif", size: 170 }, pre: 0.02, post: 0.06, dur: 3.6,
  sfx: [["mfxu-pop", 0.05, -18, 0], ["mfxu-tap", 0.2, -19, -0.3], ["mfxu-tap", 0.32, -19, 0.3], ["mfxu-tap", 0.44, -20, -0.5], ["mfxu-tap", 0.56, -20, 0.5], ["mfxu-chime-3", 0.7, -20, 0], ["mfxu-settle", 0.95, -18, 0], ["mfxu-tick", 3.2, -24, 0]],
  setup(L) { const p = this.params, root = full(L.IB), C = [];
    for (let j = p.n; j >= 1; j--) for (const sd of [-1, 1]) { const e = el("div", "person", root); e.style.filter = duotone(mixHex(HX(p.deep), HX(p.accent), .12 * j), mixHex(HX(p.accent), "#FFFFFF", .55 - .14 * j)); C.push({ e, j, sd }); }
    const w = box(root, `left:0;width:1080px;text-align:center;color:${INK(p)}`), ln = lineOf(w, p.word, FNT[p.font], p.size); ln.style.display = "inline-block";
    return { root, C, w, ln }; },
  frame(k, L, s) { const p = this.params, t = k.lt; L.cut(true); const b = ioCubic(seg(k.t, k.t1 - .6, k.t1));
    s.C.forEach(q => { const a = pop(t - .04 - q.j * .1, .72, 11) * (1 - b), ph = Math.sin(t * 1.5 - q.j * .7) * 7;
      L.person(q.e, Math.max(0, k.ft - q.j * 5)); q.e.style.transformOrigin = `${k.head[0]}px 1500px`;
      q.e.style.transform = `translateX(${(q.sd * (q.j * p.spread * a) + ph * a * q.sd).toFixed(2)}px) scale(${(1 - q.j * .055 * a).toFixed(4)})`; q.e.style.opacity = clamp(a * 3).toFixed(3); });
    const f = fitW(s.ln, 940, p.size, s.ln._i), A = above(k, f * 1.16, 60); s.w.style.top = `${A.y.toFixed(1)}px`; s.w.style.transform = `scale(${A.s.toFixed(4)})`; s.w.style.transformOrigin = "50% 0"; rise(s.ln, oQuint(seg(t, .45, 1.0)), outro(k, .35)); } });
