// Mirror Twin: a hairline mirror axis drops through the frame and a flipped twin peels out of the speaker,
// the two settling into a symmetric pair either side of the axis, then folding back into one.
FX.def("mirror-twin", {
  name: "Mirror Twin", cat: "person",
  desc: "A hairline mirror axis drops through the empty set and a flipped twin peels out of the speaker on a spring, the pair settling into perfect symmetry with mono A / A′ tags, then folding back into one.",
  use: "Duality, comparisons and 'me vs me' beats, or any fashion moment that wants a symmetric, editorial composition.",
  needs: ["cut", "plate", "head"],
  pre: 0.02, post: 0.1,
  sfx: [["pv-glass", 0.0, -18], ["pv-whoosh", 0.05, -17], ["pv-shimmer", 0.2, -22, 0.4], ["pv-reverse", 0.86, -19]],
  setup(L) {
    const axis = el("div", "abs", L.BG);
    axis.style.cssText = "left:539px;top:360px;width:2px;height:1200px;transform-origin:50% 0;background:linear-gradient(180deg, rgba(242,237,227,0), rgba(242,237,227,.55) 12%, rgba(242,237,227,.55) 88%, rgba(242,237,227,0));";
    const glow = el("div", "abs", L.BG);
    glow.style.cssText = "left:390px;top:300px;width:300px;height:1300px;background:radial-gradient(50% 50% at 50% 50%, rgba(242,237,227,.07), rgba(242,237,227,0));";
    const twin = el("div", "person", L.IB);
    const tick = el("div", "abs", L.OV);
    tick.style.cssText = "left:540px;top:1478px;";
    tick.innerHTML = `<div style="position:absolute;left:-7px;top:-7px;width:14px;height:14px;background:var(--ember);transform:rotate(45deg);box-shadow:0 0 18px rgba(255,90,31,.6)"></div>`;
    const tagA = el("div", "abs label", L.OV), tagB = el("div", "abs label", L.OV);
    for (const [t, side] of [[tagA, "A"], [tagB, "A′"]]) {
      t.style.cssText += ";top:1462px;color:var(--ivory);white-space:nowrap;display:flex;align-items:center;gap:14px;";
    }
    tagA.innerHTML = `<span style="font:400 44px var(--serif);letter-spacing:0;text-transform:none">A</span><span style="color:var(--muted)">ORIGINAL</span>`;
    tagB.innerHTML = `<span style="color:var(--muted)">MIRROR</span><span style="font:400 44px var(--serif);letter-spacing:0;text-transform:none;font-style:italic">A′</span>`;
    return { axis, glow, twin, tick, tagA, tagB };
  },
  frame(k, L, s) {
    const lt = k.lt, [hx] = k.head;
    const back = ioCubic(clamp((lt - 0.9) / 0.27));
    const sp = spring(lt - 0.06, 0.62, 12.5);
    const D = 228 * sp * (1 - back);        // half-separation
    const sc = 1 - 0.1 * clamp(sp) * (1 - back);
    const on = lt < 1.2;
    if (on) {
      L.video({ hide: true });
      L.plate(true, `brightness(${(1 - 0.12 * clamp(sp) * (1 - back)).toFixed(3)})`);
      // the original slides left so that it and the twin sit symmetric about x = 540
      const off = -D + (540 - hx) * clamp(sp) * (1 - back);
      // CUTEL scales about its centre (540, 960): express "scale sc about (hx, 1920) (feet stay planted), then shift by off" in that frame
      const tx = off + (hx - 540) * (1 - sc), ty = (1920 - 960) * (1 - sc);
      const T = `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${sc.toFixed(4)})`;
      L.cut(true, { transform: T });
      // twin: the same transform, mirrored about x = 540
      L.person(s.twin);
      s.twin.style.transformOrigin = "540px 960px";
      s.twin.style.transform = `scaleX(-1) ${T}`;
      const to = clamp(sp * 2.2) * (1 - clamp((back - 0.75) / 0.25));
      s.twin.style.opacity = to.toFixed(3);
      s.twin.style.filter = `brightness(.94) blur(${((1 - clamp(sp * 1.6)) * 5).toFixed(2)}px)`;
    }
    // axis drops in, retracts
    const ax = ioCubic(clamp(lt / 0.24)) * (1 - ioCubic(clamp((lt - 0.92) / 0.22)));
    s.axis.style.transform = `scaleY(${ax.toFixed(4)})`;
    s.axis.style.opacity = ax.toFixed(3);
    s.glow.style.opacity = ax.toFixed(3);
    // tags
    const tp = spring(lt - 0.28, 0.7, 16) * (1 - ioCubic(clamp((lt - 0.9) / 0.18)));
    fx(s.tagA, clamp(tp * 1.5), 0, `translate(${(72 - (1 - tp) * 30).toFixed(1)}px, ${((1 - tp) * 12).toFixed(1)}px)`);
    s.tagA.style.left = "0px"; s.tagB.style.left = "0px";
    fx(s.tagB, clamp(tp * 1.5), 0, `translate(${(738 + (1 - tp) * 30).toFixed(1)}px, ${((1 - tp) * 12).toFixed(1)}px)`);
    const tk = spring(lt - 0.2, 0.55, 18) * (1 - ioCubic(clamp((lt - 0.92) / 0.16)));
    fx(s.tick, clamp(tk * 2), 0, `scale(${tk.toFixed(3)})`);
  },
});
