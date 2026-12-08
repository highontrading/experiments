// Tracking Expand: a masthead word over his head opens its letter-spacing across the whole frame, then snaps back on a spring.
FX.def("pu_tracking-expand", {
  name: "Tracking Expand", cat: "text",
  desc: "A huge serif masthead word sits above his head; its letter-spacing opens wide until the letters touch the frame edges, then snaps back tight on a spring, with a live type-spec dimension line and tracking readout.",
  use: "Words about room, scale or breathing space ('space', 'wide', 'slow down'), or any title you want to feel typographic and editorial.",
  needs: ["cut"],
  params: { word: "SPACE" },
  pre: 0.02, post: 0.08,
  sfx: [["pv-glow", 0.0, -20], ["pv-whoosh", 0.16, -16, 0], ["pv-shimmer", 0.34, -22], ["pv-reverse", 0.5, -20], ["pv-thump", 0.7, -13], ["pv-tick2", 0.76, -22]],
  setup(L) {
    const word = "SPACE";
    const wrap = el("div", "abs", L.IB);
    wrap.style.cssText = "left:0;top:0;width:1080px;height:600px;";
    const letters = [...word].map(c => {
      const s = el("div", "abs", wrap, c);
      s.style.cssText = "top:196px;font:400 250px/1 var(--serif);color:var(--ivory);white-space:nowrap;text-shadow:0 26px 60px rgba(8,4,28,.38);will-change:transform;";
      return s;
    });
    // type-spec dimension line under the word (behind him)
    const dim = el("div", "abs", L.IB);
    dim.style.cssText = "left:0;top:0;width:1080px;height:600px;";
    const line = el("div", "abs", dim);
    line.style.cssText = "top:222px;height:2px;background:rgba(245,241,250,.55);";
    const tL = el("div", "abs", dim), tR = el("div", "abs", dim);
    [tL, tR].forEach(t => t.style.cssText = "top:210px;width:2px;height:26px;background:rgba(245,241,250,.75);");
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:72px;top:432px;font:500 22px var(--mono);letter-spacing:.2em;color:var(--muted);white-space:nowrap;";
    lab.innerHTML = `TRACKING&nbsp;&nbsp;<b class="v" style="color:var(--saffron);font-weight:700">+0</b>`;
    const lab2 = el("div", "abs", L.OV);
    lab2.style.cssText = "right:72px;top:432px;font:500 22px var(--mono);letter-spacing:.2em;color:var(--muted);white-space:nowrap;text-align:right;";
    return { letters, line, tL, tR, lab, v: lab.querySelector(".v"), lab2, dim, widths: null };
  },
  frame(k, L, s) {
    L.cut(true);
    L.hud("min");
    const lt = k.lt, D = k.d;
    if (!s.widths || s.widths.some(w => !w)) s.widths = s.letters.map(e => e.offsetWidth);
    const W0 = s.widths, n = W0.length, sum = W0.reduce((a, b) => a + b, 0);
    // tracking in px: tight -> wide (letters reach the frame edges) -> spring snap back to neutral
    const TIGHT = -14, WIDE = (1080 + 120 - sum) / (n - 1);
    const open = ioQuint(clamp((lt - 0.14) / 0.42));
    const drift = 14 * clamp((lt - 0.56) / 0.12);
    const snap = spring(lt - 0.66, 0.56, 24);
    let tr = lerp(TIGHT, WIDE + drift, open);
    if (lt > 0.66) tr = lerp(WIDE + 14, 0, snap);
    const total = sum + tr * (n - 1);
    // velocity (for a touch of motion blur on the moving letters)
    const tr2 = (() => { const l2 = lt - 1 / 30; const o2 = ioQuint(clamp((l2 - 0.14) / 0.42)), d2 = 14 * clamp((l2 - 0.56) / 0.12);
      return l2 > 0.66 ? lerp(WIDE + 14, 0, spring(l2 - 0.66, 0.56, 24)) : lerp(TIGHT, WIDE + d2, o2); })();
    const vel = Math.abs(tr - tr2);
    const ent = spring(lt, 0.8, 16), ex = k.out(0.2, iCubic);
    let x = 540 - total / 2;
    s.letters.forEach((e, i) => {
      const rel = (i - (n - 1) / 2) / ((n - 1) / 2);   // -1..1
      const ei = clamp(spring(lt - 0.02 - Math.abs(rel) * 0.04, 0.78, 16), 0, 1.2);
      const exi = iCubic(clamp((lt - (D - 0.2) - (1 - Math.abs(rel)) * 0.04) / 0.16));
      const y = (1 - ei) * 60 - exi * 70;
      const blur = (1 - clamp(ei)) * 14 + vel * 0.045 * Math.abs(rel) + exi * 14;
      e.style.left = x.toFixed(1) + "px";
      fx(e, clamp(ei * 1.5) * (1 - exi), blur, `translateY(${y.toFixed(1)}px)`);
      x += W0[i] + tr;
    });
    // dimension line spans the word; ticks at its ends
    const x0 = 540 - total / 2, x1 = 540 + total / 2;
    const da = clamp((lt - 0.12) / 0.16) * (1 - ex);
    const L0 = Math.max(x0, 20), L1 = Math.min(x1, 1060);
    s.line.style.left = L0.toFixed(1) + "px"; s.line.style.width = Math.max(0, L1 - L0).toFixed(1) + "px";
    s.line.style.transformOrigin = "50% 50%"; s.line.style.transform = `scaleX(${oExpo(clamp((lt - 0.12) / 0.2)).toFixed(4)})`;
    s.tL.style.left = (x0 - 1).toFixed(1) + "px"; s.tR.style.left = (x1 - 1).toFixed(1) + "px";
    s.dim.style.opacity = da.toFixed(3);
    // readouts (tracking in 1/1000 em, like a type tool)
    const em = Math.round(tr / 250 * 1000);
    txt(s.v, (em >= 0 ? "+" : "−") + Math.abs(em));
    s.lab2.textContent = `${Math.round(total)} PX`;
    const la = oQuint(clamp((lt - 0.16) / 0.2)) * (1 - ex);
    fx(s.lab, la, (1 - la) * 4, `translateY(${((1 - la) * 12).toFixed(1)}px)`);
    fx(s.lab2, la, (1 - la) * 4, `translateY(${((1 - la) * 12).toFixed(1)}px)`);
  },
});
