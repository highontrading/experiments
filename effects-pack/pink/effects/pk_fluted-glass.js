// Fluted Glass: a tall panel of reeded glass glides across the shot; behind it he breaks into soft vertical ribs of refracted light.
FX.def("pk_fluted-glass", {
  name: "Fluted Glass", cat: "camera",
  desc: "A tall pane of reeded glass with polished champagne edges glides in from the right, parks over him and drifts while every rib refracts the shot into soft compressed vertical slivers, then sweeps out to the left.",
  use: "Elegant transitions, teasers and 'almost revealed' moments: when a shot should feel designed, interior and expensive.",
  needs: [],
  params: { ribs: 22 },
  pre: 0.02, post: 0.12,
  sfx: [["pv-glass", 0.02, -16], ["pv-whoosh", 0.0, -20], ["pv-shimmer", 0.4, -24], ["pv-swipe", 0.96, -18]],
  setup(L) {
    const PW = 660, N = 22, RW = PW / N;
    const pane = el("div", "abs", L.OV);
    pane.style.cssText = `left:0;top:0;width:${PW}px;height:1920px;`;
    const ribs = [];
    for (let i = 0; i < N; i++) {
      const r = el("div", "abs", pane);
      r.style.cssText = `left:${(i * RW).toFixed(2)}px;top:0;width:${(RW + 0.6).toFixed(2)}px;height:1920px;overflow:hidden;`;
      const img = el("div", "abs", r);
      img.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
      const sh = el("div", "abs", r);
      sh.style.cssText = "inset:0;background:linear-gradient(90deg, rgba(255,250,246,.30) 0%, rgba(255,250,246,.06) 22%, rgba(255,255,255,0) 50%, rgba(110,26,49,.10) 80%, rgba(110,26,49,.22) 100%);";
      ribs.push({ r, img });
    }
    // frost / tint + soft top-to-bottom light on the glass
    const tint = el("div", "abs", pane);
    tint.style.cssText = "inset:0;background:linear-gradient(180deg, rgba(255,244,240,.20), rgba(255,236,236,.08) 45%, rgba(255,244,240,.16));";
    const sheen = el("div", "abs", pane);
    sheen.style.cssText = "left:-200px;top:0;width:260px;height:1920px;mix-blend-mode:screen;background:linear-gradient(90deg, rgba(255,255,255,0), rgba(255,250,246,.35), rgba(255,255,255,0));";
    // polished edges in champagne
    const edge = (side) => { const e = el("div", "abs", pane);
      e.style.cssText = `${side}:-7px;top:0;width:14px;height:1920px;background:linear-gradient(90deg,#8A6430,#F4DDAE 45%,#C9A266 60%,#7A5526);box-shadow:0 0 30px rgba(110,26,49,.35);`; return e; };
    edge("left"); edge("right");
    // engraved spec mark
    const spec = el("div", "abs", pane);
    spec.style.cssText = `left:${PW / 2}px;top:1470px;transform:translateX(-50%);white-space:nowrap;padding:14px 24px;border-radius:999px;font:500 21px var(--mono);letter-spacing:.3em;color:var(--wine);background:rgba(255,247,240,.72);border:1px solid rgba(255,255,255,.8);box-shadow:var(--shadow-sm);`;
    spec.innerHTML = `<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:#FF5A1F;margin-right:14px;vertical-align:2px"></span>REEDED GLASS · 12 MM`;
    // floor shadow cast by the pane
    const cast = el("div", "abs", L.IF);
    cast.style.cssText = `left:0;top:1500px;width:${PW + 120}px;height:160px;background:radial-gradient(closest-side, rgba(110,26,49,.24), rgba(110,26,49,0));filter:blur(10px);`;
    return { pane, ribs, sheen, spec, cast, PW, N, RW };
  },
  frame(k, L, s) {
    const lt = k.lt;
    // travel: glide in, park over him with a slow drift, sweep out
    const pin = oQuint(clamp(lt / 0.34)), pout = iCubic(clamp((lt - (k.d - 0.22)) / 0.3));
    const park = 210 - 70 * ioSine(clamp((lt - 0.2) / (k.d - 0.4)));
    const x = lerp(1120, park, pin) + lerp(0, -1000 - park, pout);
    const vis = x < 1090 && x > -s.PW - 10;
    s.pane.style.display = vis ? "block" : "none";
    s.cast.style.display = vis ? "block" : "none";
    if (!vis) return;
    s.pane.style.transform = `translateX(${x.toFixed(1)}px)`;
    s.cast.style.transform = `translateX(${(x - 60).toFixed(1)}px)`;
    // each rib shows a horizontally compressed, slightly flipped slice of the world centred on itself
    const m = -0.42;   // cylindrical reed: compresses and mirrors what is behind it
    s.ribs.forEach((rb, i) => {
      const cxw = x + (i + 0.5) * s.RW;          // rib centre in world px
      const lx = (i + 0.5) * s.RW;                // rib centre in its own box
      L.frameEl(rb.img);
      rb.img.style.transformOrigin = "0 0";
      rb.img.style.transform = `translateX(${(-(x + i * s.RW) + cxw).toFixed(2)}px) scale(${m}, 1.012) translateX(${(-cxw).toFixed(2)}px)`;
      rb.img.style.filter = "blur(1.6px) saturate(.96) brightness(1.04)";
    });
    s.sheen.style.transform = `translateX(${(lerp(0, s.PW + 200, ioSine(clamp((lt - 0.25) / 0.75)))).toFixed(1)}px)`;
    // the live shot outside the pane softens a touch, for depth
    const dep = k.env(0.3, 0.25, oCubic, ioSine);
    L.video({ filter: `brightness(${(1 - 0.04 * dep).toFixed(3)})` });
  },
});
