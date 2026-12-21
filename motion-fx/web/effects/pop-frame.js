// Pop-out Frame: the shot shrinks into a rounded window on a colour field while the speaker breaks out over its top edge.
FX.def("pop-frame", {
  name: "Pop-out Frame", cat: "decor", desc: "The whole shot shrinks into a rounded window on a flat colour field, but the speaker's head and shoulders break out over the top edge; a large word sits behind the head and a small line sets below the window.",
  use: "Introducing a person or a chapter: poster energy, instant depth.", needs: ["cut"],
  params: { word: "Founder", sub: "one person, ten systems", color: "FF5B2E", font: "tall", size: 330 }, pre: 0.02, post: 0.06, dur: 4,
  sfx: [["mfxu-haptic", 0, -15, 0], ["mfxu-settle", 0.38, -16, 0], ["mfxu-key", 0.5, -22, -0.2], ["mfxu-key-2", 0.62, -22, 0.2], ["mfxu-chime-2", 0.85, -20, 0], ["mfxu-tap", 1.05, -20, 0], ["mfxu-tick", 3.5, -23, 0]],
  setup(L) { const p = this.params, C = HX(p.color), ink = onCol(C), back = full(L.IB), fr = full(L.IF);
    const field = full(back, `background:linear-gradient(180deg, ${lighten(C, .1)}, ${C} 55%)`), rim = box(back, `border:4px solid ${rgba(ink, .9)}`), low = box(fr, `left:0;width:1080px;background:${C}`);
    const w = box(back, `left:0;width:1080px;text-align:center;color:${ink}`), ln = lineOf(w, p.word, FNT[p.font] + ";line-height:1.12", p.size); ln.style.display = "inline-block";
    const sub = box(fr, `left:0;width:1080px;text-align:center;white-space:pre;font-size:60px;color:${ink};${FNT.med}`, p.sub); return { field, rim, low, w, ln, sub, C }; },
  frame(k, L, s) { const p = this.params, t = k.lt; L.cut(true); const a = clamp(pop(t, .8, 10), 0, 1.02), b = ioQuint(seg(k.t, k.t1 - .5, k.t1)), u = Math.max(0, a * (1 - b));
    const top = lerp(-30, k.head[1] + (k.head[3] - k.head[1]) * .82, u), x = lerp(-30, 96, u), bot = lerp(1950, 1640, u), r = lerp(0, 64, u), W1 = 1080 - x;
    const rr = `M${x + r} ${top}H${W1 - r}Q${W1} ${top} ${W1} ${top + r}V${bot - r}Q${W1} ${bot} ${W1 - r} ${bot}H${x + r}Q${x} ${bot} ${x} ${bot - r}V${top + r}Q${x} ${top} ${x + r} ${top}Z`;
    s.field.style.clipPath = `path(evenodd, "M0 0H1080V1920H0Z ${rr}")`; s.rim.style.cssText += `;left:${x.toFixed(1)}px;top:${top.toFixed(1)}px;width:${(W1 - x).toFixed(1)}px;height:${(bot - top).toFixed(1)}px;border-radius:${r.toFixed(1)}px`;
    s.low.style.top = `${bot.toFixed(1)}px`; s.low.style.height = `${Math.max(0, 1922 - bot).toFixed(1)}px`;
    const f = fitW(s.ln, 1000, p.size, s.ln._i), y = Math.max(96, k.head[1] + 70 - f * 1.12 + 40); s.w.style.top = `${y.toFixed(1)}px`; rise(s.ln, oQuint(seg(t, .28, .95)), seg(k.t, k.t1 - .5, k.t1 - .2));
    s.sub.style.top = "1712px"; soft(s.sub, oQuint(seg(t, .8, 1.3)), seg(k.t, k.t1 - .5, k.t1 - .25)); } });
