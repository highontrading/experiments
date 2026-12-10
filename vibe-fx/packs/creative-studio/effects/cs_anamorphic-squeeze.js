// Anamorphic Squeeze: the shot snaps to raw 2x-squeezed anamorphic footage (everything tall and skinny, inside an
// espresso gate with lens data), then de-squeezes with a spring into a 2.39:1 cinemascope band with a warm streak,
// holds, and releases back to the full frame.
FX.def("cs_anamorphic-squeeze", {
  name: "Anamorphic Squeeze", cat: "camera",
  desc: "The shot snaps to raw 2x-squeezed anamorphic footage, tall and skinny inside an espresso gate with lens data, then de-squeezes with a spring into a 2.39:1 cinemascope band as a warm streak flares across, before releasing to the full frame.",
  use: "Turning a moment cinematic: trailers, 'main character' beats, film-making and gear content, big reveals.",
  needs: ["head"],
  params: { lens: "40MM · 2× ANAMORPHIC", ratio: "2.39 : 1" },
  pre: 0.0, post: 0.08,
  sfx: [["pv-whip", 0.0, -16], ["pv-click", 0.08, -21], ["pv-riser", 0.18, -24], ["pv-whoosh", 0.42, -15], ["pv-thump", 0.6, -13], ["pv-shimmer", 0.56, -21], ["pv-reverse", 0.96, -21]],
  setup(L) {
    const P = this.params;
    const root = el("div", "abs", L.OV); root.style.cssText = "inset:0;overflow:hidden;background:#17110C;";
    const img = el("div", "abs", root); img.style.cssText = "left:0;top:0;width:1080px;height:1920px;background-size:100% 100%;transform-origin:0 0;";
    const streak = el("div", "abs", root);
    streak.style.cssText = "left:-200px;width:1480px;height:16px;margin-top:-8px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,236,200,.95),rgba(255,170,90,.55) 35%,rgba(228,87,46,.18) 70%,rgba(228,87,46,0));mix-blend-mode:screen;";
    const barT = el("div", "abs", root), barB = el("div", "abs", root);
    [barT, barB].forEach(b => b.style.cssText = "left:0;width:1080px;background:#17110C;");
    const lab = (css) => { const d = el("div", "abs", root); d.style.cssText = "font:500 22px var(--mono);letter-spacing:.22em;color:var(--muted);white-space:nowrap;" + css; return d; };
    const l1 = lab("left:0;top:0;transform-origin:0 0;"); l1.textContent = P.lens;
    const l2 = lab("left:0;top:0;transform-origin:0 0;"); l2.innerHTML = `<span style="color:var(--ember)">●</span>&nbsp; UNSQUEEZED`;
    const r1 = lab("left:72px;top:0;color:var(--ivory)"); r1.innerHTML = `${P.ratio}`;
    const r2 = lab("right:72px;top:0;"); r2.textContent = "CINEMASCOPE";
    // gate edges for the squeezed image (hairlines + corner marks)
    const gate = el("div", "abs", root); gate.style.cssText = "top:0;height:1920px;border-left:1px solid rgba(244,235,221,.28);border-right:1px solid rgba(244,235,221,.28);";
    return { root, img, streak, barT, barB, l1, l2, r1, r2, gate };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const live = lt < d; vis(s.root, live);
    if (!live) return;
    L.frameEl(s.img);
    const [hx, ht, , chin] = k.head, hy = (ht + chin) / 2;
    // squeeze in, hold, spring de-squeeze, cinemascope hold, release
    const sq = oExpo(clamp(lt / 0.16));
    const ds = lt < 0.42 ? 0 : spring(lt - 0.42, 0.5, 13);
    const rel = ioCubic(clamp((lt - (d - 0.2)) / 0.2));
    const sx = 1 - 0.5 * sq + 0.5 * ds;                  // 1 -> .5 -> 1 (with overshoot)
    const band = ioCubic(clamp((lt - 0.42) / 0.3)) * (1 - rel);
    const S = 1 + 0.3 * band + 0.03 * band * clamp((lt - 0.7) / 0.3);
    const breathe = lt > 0.16 && lt < 0.42 ? Math.sin((lt - 0.16) / 0.26 * Math.PI) * 0.012 : 0;
    const ox = lerp(540, lerp(540, hx, 0.5), band), oy = hy;
    const X = S * sx * (1 + breathe), Y = S;
    const cy = lerp(oy, 900, band);                       // band is centred a little under the face
    s.img.style.transform = `translate(${(540 - ox * X + (ox - 540) * (1 - band) * 0).toFixed(2)}px, ${(cy - oy * Y).toFixed(2)}px) scale(${X.toFixed(5)}, ${Y.toFixed(5)})`;
    // squeezed gate + labels in the side margins
    const gw = 1080 * X, gx = 540 - ox * X;
    const sideA = clamp((1 - sx) / 0.3) * (1 - band);
    s.gate.style.left = gx.toFixed(1) + "px"; s.gate.style.width = gw.toFixed(1) + "px"; fx(s.gate, sideA);
    const ml = Math.max(gx, 0);
    fx(s.l1, sideA, 0, `translate(${(ml / 2 + 11).toFixed(1)}px, 1340px) rotate(-90deg)`);
    fx(s.l2, sideA, 0, `translate(${(1080 - ml / 2 - 11).toFixed(1)}px, 760px) rotate(90deg)`);
    // cinemascope bars (2.39:1 band = 452 px)
    const bh = band * (960 - 226), top = cy - 960 + 0;
    s.barT.style.top = "0px"; s.barT.style.height = Math.max(0, cy - 226 - (1 - band) * (cy - 226) - 0).toFixed(1) + "px";
    const bandTop = lerp(0, cy - 226, band), bandBot = lerp(1920, cy + 226, band);
    s.barT.style.height = bandTop.toFixed(1) + "px";
    s.barB.style.top = bandBot.toFixed(1) + "px"; s.barB.style.height = (1920 - bandBot + 2).toFixed(1) + "px";
    const la = clamp((band - 0.8) / 0.2);
    fx(s.r1, la, 0, `translateY(${(bandTop - 46 + (1 - la) * 10).toFixed(1)}px)`);
    fx(s.r2, la, 0, `translateY(${(bandBot + 22 - (1 - la) * 10).toFixed(1)}px)`);
    // warm anamorphic streak as the image lands in scope
    const st = Math.exp(-Math.pow((lt - 0.62) / 0.09, 2));
    s.streak.style.top = (cy - 40).toFixed(1) + "px";
    fx(s.streak, st * 0.85, 0, `translateX(${((lt - 0.62) * 900).toFixed(1)}px) scaleY(${(0.6 + 0.4 * st).toFixed(3)})`);
    // root background only matters while squeezed; fade it out of the way at the very end
    s.root.style.background = rel > 0.99 ? "transparent" : "#17110C";
  },
});
