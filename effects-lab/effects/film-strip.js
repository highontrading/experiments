// Film Strip: the shot pulls back into the gate of a vertical 35 mm strip on a lightbox: perforations glow,
// edge codes run down the side, the strip advances two frames with real pull-down weight, then pushes back in.
FX.def("film-strip", {
  name: "Film Strip", cat: "decor",
  desc: "The shot pulls back to become one frame of a vertical 35 mm film strip on a lightbox, with glowing perforations and edge codes; the strip advances two frames, then pushes back into full frame.",
  use: "Nostalgia, 'behind the scenes', analog or cinematic moments, and as a stylish transition between beats.",
  needs: ["plate"],
  params: { stock: "VIBE 5219" },   // film stock name in the edge code ("<stock> · SAFETY FILM")
  pre: 0.0, post: 0.08,
  sfx: [["pv-whoosh", 0.0, -17], ["record-stop", 0.02, -30], ["pv-tick", 0.3, -22], ["pv-swipe", 0.34, -18], ["pv-thump", 0.82, -19], ["pv-whip", 0.9, -18]],
  setup(L) {
    const stage = el("div", "abs", L.OV);
    stage.style.cssText = "left:0;top:0;width:1080px;height:1920px;overflow:hidden;";
    // lightbox glow behind the strip
    const glow = el("div", "abs", stage);
    glow.style.cssText = "left:140px;top:-200px;width:800px;height:2320px;background:radial-gradient(50% 50% at 50% 50%,rgba(255,236,206,.18),transparent 70%);filter:blur(30px);";
    const strip = el("div", "abs", stage);   // full-size coordinates, scaled about the centre
    strip.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:540px 960px;";
    const SIDE = 150, GAP = 64;
    const base = el("div", "abs", strip);
    base.style.cssText = `left:${-SIDE}px;top:-6000px;width:${1080 + 2 * SIDE}px;height:14000px;background:linear-gradient(90deg,#16110d,#0c0a08 12%,#0c0a08 88%,#16110d);box-shadow:0 0 0 2px rgba(255,236,206,.06);`;
    const slots = [-3, -2, -1, 0, 1, 2, 3].map(() => {
      const sl = el("div", "abs", strip);
      sl.style.cssText = `left:0;top:0;width:1080px;height:1920px;`;
      const img = el("div", "abs", sl); img.style.cssText = "left:0;top:0;width:1080px;height:1920px;border-radius:14px;";
      const fn = el("div", "abs", sl);
      fn.style.cssText = `left:${1080 + 44}px;top:880px;font:700 44px var(--mono);letter-spacing:.1em;color:rgba(255,90,31,.85);transform:rotate(90deg);transform-origin:0 0;white-space:nowrap;`;
      const code = el("div", "abs", sl);
      code.style.cssText = `left:${-44}px;top:200px;font:500 40px var(--mono);letter-spacing:.32em;color:rgba(255,236,206,.42);transform:rotate(-90deg) translateX(-100%);transform-origin:0 0;white-space:nowrap;`;
      code.textContent = `${this.params.stock} · SAFETY FILM`;
      // perforations (glowing holes from the lightbox)
      const perf = [];
      for (let i = 0; i < 8; i++) for (const side of [0, 1]) { const p = el("div", "abs", sl);
        p.style.cssText = `left:${side ? 1080 + 58 : -58 - 52}px;top:${(i + 0.5) * (1920 + GAP) / 8 - 18 - GAP / 2}px;width:52px;height:36px;border-radius:8px;background:linear-gradient(180deg,#f3e6cf,#d9c7a6);box-shadow:0 0 18px rgba(255,236,206,.45),inset 0 2px 4px rgba(0,0,0,.35);`; perf.push(p); }
      return { sl, img, fn };
    });
    return { stage, glow, strip, slots, SIDE, GAP };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.video({ hide: true });
    const pull = spring(lt, 0.8, 13);
    const push = ioCubic(clamp((lt - (d - 0.26)) / 0.26));
    const g = pull * (1 - push);
    const S = lerp(1, 0.5, g);
    L.plate(true, `blur(${(26 * g).toFixed(1)}px) brightness(${(1 - 0.75 * g).toFixed(3)})`);
    if (g < 0.0005) { L.video({ hide: false }); L.plate(false); }
    // pull-down: the strip advances two frames (fast, weighted), the live frame always sits in the gate
    const adv = ioCubic(clamp((lt - 0.22) / 0.5));
    const c = 2 * adv + 0.06 * Math.sin(clamp((lt - 0.72) / 0.18) * Math.PI) * (lt > 0.72 ? 1 : 0);
    const pitch = 1920 + s.GAP;
    const rot = -4 * g * Math.sin(clamp(lt / (d - 0.1)) * Math.PI * 0.9);
    s.strip.style.transform = `scale(${S.toFixed(4)}) rotate(${rot.toFixed(3)}deg)`;
    const vel = Math.abs(2 * (ioCubic(clamp((lt - 0.22 + 0.01) / 0.5)) - adv)) * 100;
    s.strip.style.filter = vel > 0.4 ? `blur(${Math.min(3, vel * 0.5).toFixed(2)}px)` : "none";
    const n0 = Math.round(c);
    s.slots.forEach((sl, j) => {
      const n = n0 + j - 3;
      const y = (n - c) * pitch;
      sl.sl.style.transform = `translateY(${y.toFixed(1)}px)`;
      const f = clamp(Math.round(k.ft + (n - c) * 5), 0, SN1);
      L.frameEl(sl.img, f);
      sl.img.style.borderRadius = (14 * g / S).toFixed(1) + "px";
      txt(sl.fn, `▸ ${String(12 + n).padStart(2, "0")}A`);
    });
    s.glow.style.opacity = g.toFixed(3);
  },
});
