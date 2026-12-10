// Stripe Wipe: diagonal satin candy stripes in claret and blush sweep across the frame strip by strip, drift, then peel away.
FX.def("pk_stripe-wipe", {
  name: "Stripe Wipe", cat: "frame",
  desc: "Diagonal satin candy stripes in claret, wine and blush sweep in from the right one strip after another, with champagne pinlines and a single vermilion stripe, glide sideways for a beat and then retract strip by strip to reveal the shot, which settles from a gentle push-in.",
  use: "A playful, on-brand transition between looks, scenes or topics; works as a cut-hider on any beat.",
  needs: [],
  params: { angle: 24 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whip", 0.0, -16, -0.4], ["pv-swipe", 0.08, -19, 0.2], ["pv-shimmer", 0.4, -24], ["pv-whoosh", 0.7, -16, 0.4], ["pv-thump", 0.98, -20]],
  setup(L) {
    const wrap = el("div", "abs", L.TOP);
    wrap.style.cssText = "left:0;top:0;width:1080px;height:1920px;overflow:hidden;";
    const rot = el("div", "abs", wrap);
    rot.style.cssText = `left:-760px;top:-280px;width:2600px;height:2480px;transform-origin:50% 50%;transform:rotate(${this.params.angle}deg);`;
    const pal = ["#8E2440", "#F8DADD", "#6E1A31", "#F3C9CF", "#8E2440", "#FFF7F0", "#6E1A31", "#F8DADD"];
    const strips = []; let x = 0, i = 0;
    while (x < 2600) {
      const c = pal[i % pal.length];
      const w = 118;
      const s = el("div", "abs", rot);
      const dark = c === "#8E2440" || c === "#6E1A31";
      s.style.cssText = `left:${x}px;top:0;width:${w + 1}px;height:2480px;background:linear-gradient(90deg, ${c} 0%, ${c} 70%, ${dark ? "rgba(255,247,240,.06)" : "rgba(110,26,49,.06)"} 100%), ${c};box-shadow:-14px 0 28px rgba(110,26,49,.22);`;
      // champagne pinline on every other light/dark boundary, and a single vermilion stripe in the middle
      if (i % 3 === 1) { const pl = el("div", "abs", s); pl.style.cssText = "right:0;top:0;width:5px;height:2480px;background:linear-gradient(90deg,#B8894A,#E2C18A);"; }
      if (i === 11) { const em = el("div", "abs", s); em.style.cssText = "left:46px;top:0;width:14px;height:2480px;background:#FF5A1F;"; }
      strips.push({ s, x, w }); x += w; i++;
    }
    // satin sheen over the whole pattern
    const sheen = el("div", "abs", wrap);
    sheen.style.cssText = "left:-600px;top:-200px;width:500px;height:2400px;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.22),rgba(255,255,255,0));transform:rotate(24deg);mix-blend-mode:screen;";
    const shade = el("div", "abs", wrap);
    shade.style.cssText = "inset:0;background:radial-gradient(120% 80% at 50% 45%, rgba(255,255,255,.06), rgba(110,26,49,.22));";
    return { wrap, rot, strips, sheen, shade };
  },
  frame(k, L, s) {
    const lt = k.lt, n = s.strips.length;
    // strips grow in left -> right, drift during the hold, peel off left -> right
    const drift = -ioSine(clamp((lt - 0.1) / 0.9)) * 236;
    s.rot.style.transform = `rotate(${this.params.angle}deg) translateX(${drift.toFixed(1)}px)`;
    let cover = 0;
    s.strips.forEach((st, i) => {
      const f = clamp((st.x + st.w / 2 - 1300 + 883) / 1766);   // position across the visible frame
      const a = oQuint(clamp((lt - 0.0 - (1 - f) * 0.26) / 0.2));   // sweep in from the right
      const b = iCubic(clamp((lt - 0.62 - f * 0.26) / 0.18));         // retract back to the right
      const outP = b;
      const inP = a;
      st.s.style.transformOrigin = "100% 50%";
      st.s.style.transform = `scaleX(${(inP * (1 - outP)).toFixed(4)})`;
      st.s.style.display = (inP > 0.001 && outP < 0.999) ? "block" : "none";
      cover += inP * (1 - outP);
    });
    cover /= n;
    vis(s.wrap, cover > 0.001);
    const sp = ioCubic(clamp((lt - 0.28) / 0.55));
    s.sheen.style.transform = `translateX(${(sp * 2000).toFixed(1)}px) rotate(24deg)`;
    s.shade.style.opacity = cover.toFixed(3);
    // the shot underneath: pushed in while covered, settles back as the stripes peel away
    const push = 1 - ioCubic(clamp((lt - 0.7) / 0.45));
    const pin = ioCubic(clamp(lt / 0.3));
    L.cam({ s: 1 + 0.06 * Math.min(pin, push), ox: 540, oy: 960 });
  },
});
