// Double Exposure: his silhouette becomes a window of ivory film in which a second, giant profile of him is printed.
FX.def("rd_double-exposure", {
  name: "Double Exposure", cat: "person",
  desc: "His silhouette fills with pale ivory film while a second, giant profile of him bleeds through it in ink, like a double-exposed fashion poster on the crimson wall.",
  use: "Introspective beats, identity and 'inside his head' moments: a poster-grade portrait in one second.",
  needs: ["cut", "head"],
  params: { profileFrame: 150 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-glow", 0.0, -16], ["pv-shimmer", 0.1, -21], ["pv-pad", 0.24, -22], ["pv-reverse", 0.86, -21]],
  setup(L) {
    const wrap = el("div", "abs", L.IF);
    wrap.style.cssText = "left:0;top:0;width:1080px;height:1920px;-webkit-mask-size:1080px 1920px;mask-size:1080px 1920px;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;";
    // film base: pale ivory, warmer and pinker towards the feet
    const film = el("div", "abs", wrap);
    film.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const base = el("div", "abs", film);
    base.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:linear-gradient(180deg,#F4EFE6 0%,#EFE6D8 38%,#E7CFC6 62%,#B54A55 86%,#6E101B 100%)";
    // the second exposure: a giant profile, printed in warm ink (multiply)
    const big = el("div", "person", film);
    big.style.transformOrigin = "0 0";
    // only the head of the second exposure prints: soft oval falloff, no hard cut-out edges
    const om = "radial-gradient(150px 160px at 522px 452px,#000 50%,rgba(0,0,0,.55) 74%,transparent 100%)";
    big.style.webkitMaskImage = om; big.style.maskImage = om;
    big.style.mixBlendMode = "multiply";
    // a faint trace of his own body so the first exposure survives
    const own = el("div", "person", film);
    own.style.mixBlendMode = "multiply";
    // light leak where the two exposures overlap
    const burn = el("div", "abs", film);
    burn.style.cssText = "left:0;top:0;width:1080px;height:1920px;mix-blend-mode:screen;background:radial-gradient(60% 30% at 50% 34%,rgba(230,207,159,.55),transparent 70%)";
    // soft ivory halo hugging the silhouette edge (behind him)
    const halo = el("div", "person", L.IB);
    const cap = el("div", "abs", L.OV);
    cap.style.cssText = "left:72px;top:1384px;font:500 22px/1.75 var(--mono);letter-spacing:.24em;color:var(--ivory);text-transform:uppercase;white-space:nowrap";
    cap.innerHTML = `<div class="rl" style="width:56px;height:1px;background:var(--ivory);margin-bottom:18px;transform-origin:0 50%"></div>Exp. <span style="color:var(--champagne)">02</span> / 02<br><span style="color:var(--muted)">Two frames, one negative</span>`;
    return { wrap, film, base, big, own, burn, halo, cap, rl: cap.querySelector(".rl") };
  },
  frame(k, L, s) {
    const P = this.params;
    const a = k.inn(0.2, oCubic), x = k.out(0.08, ioCubic);
    const v = a * (1 - x);
    // mask the whole film to his current silhouette
    const m = `url("${L.cutUrl(k.ft)}")`; L.need(L.cutUrl(k.ft));
    if (s.wrap.dataset.m !== m) { s.wrap.style.webkitMaskImage = m; s.wrap.style.maskImage = m; s.wrap.dataset.m = m; }
    // the exposure develops from the head down (soft wipe), and drains up from the feet on exit
    const front = -200 + oCubic(clamp(k.lt / 0.42)) * 2400;
    const back = -300 + ioCubic(clamp((k.lt - (k.d - 0.34)) / 0.34)) * 2500;   // exit: the film drains downward
    const g = `linear-gradient(180deg,transparent ${back.toFixed(0)}px,#000 ${(back + 260).toFixed(0)}px,#000 ${(front - 260).toFixed(0)}px,transparent ${front.toFixed(0)}px)`;
    s.wrap.style.opacity = "1";
    s.film.style.webkitMaskImage = g; s.film.style.maskImage = g;
    // giant profile: face lands on his chest and keeps drifting slowly (two exposures never quite align)
    L.person(s.big, P.profileFrame);
    const drift = ioSine(k.p);
    const sc = 2.32 - 0.1 * drift;
    const fx0 = 528, fy0 = 470;                  // face centre in the profile frame
    const tx = 572 - fx0 * sc + 16 * drift, ty = 880 - fy0 * sc + 20 * drift;
    s.big.style.transform = `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) scale(${sc.toFixed(4)})`;
    s.big.style.filter = "grayscale(1) sepia(.35) contrast(1.35) brightness(.92)";
    L.person(s.own);
    s.own.style.filter = "grayscale(1) sepia(.25) contrast(1.1) brightness(1.35)";
    s.own.style.opacity = "0.42";
    s.burn.style.opacity = (0.4 + 0.6 * Math.exp(-Math.max(0, k.lt - 0.1) * 5)).toFixed(3);
    s.wrap.style.display = v > 0.002 ? "block" : "none";
    // the film is cross-faded over him via opacity of the whole wrapper
    s.wrap.style.opacity = v.toFixed(3);
    // halo behind him: a soft ivory bloom so the shape glows off the lacquer wall
    L.cut(true);
    L.person(s.halo);
    fx(s.halo, 0.32 * v, 0);
    s.halo.style.filter = "brightness(0) invert(.93) sepia(.3) blur(18px)";
    // wall dips a touch darker so the ivory figure carries
    L.video({ filter: `brightness(${(1 - 0.2 * v).toFixed(3)}) saturate(${(1 + 0.08 * v).toFixed(3)})` });
    L.cam({ s: 1 + 0.03 * ioSine(k.p) * (1 - x) });
    const ca = k.env(0.34, 0.2, oExpo);
    fx(s.cap, ca, 0, `translateY(${((1 - ca) * 22).toFixed(1)}px)`);
    s.rl.style.transform = `scaleX(${oExpo(clamp(k.lt / 0.5)).toFixed(3)})`;
  },
});
