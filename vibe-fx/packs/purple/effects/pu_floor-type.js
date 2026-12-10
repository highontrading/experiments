// Floor Type: huge serif type lies flat on the studio floor in true perspective, slides out from under the backdrop toward camera.
FX.def("pu_floor-type", {
  name: "Floor Type", cat: "text",
  desc: "Huge serif type lies flat on the studio floor in true perspective, glides out from under the backdrop seam toward camera beneath his feet, with a saffron runway rule, then rushes past the lens.",
  use: "Fashion, runway and title moments: a location-style title card that lives in the set instead of on top of it.",
  needs: ["cut"],
  params: { word: "front row", sub: "Season 03 — Velvet Hour" },
  pre: 0.02, post: 0.08,
  sfx: [["pv-whoosh", 0.0, -16], ["pv-thump", 0.2, -15], ["pv-glow", 0.3, -21], ["pv-whip", 0.92, -18]],
  setup(L) {
    const SEAM = 1532;
    const stage = el("div", "abs", L.IB);
    stage.style.cssText = `left:0;top:0;width:1080px;height:1920px;perspective:1000px;perspective-origin:540px 800px;overflow:hidden;`;
    const plane = el("div", "abs", stage);
    plane.style.cssText = `left:-760px;top:${SEAM}px;width:2600px;height:760px;transform-origin:50% 0;transform:rotateX(90deg);overflow:hidden;
      -webkit-mask-image:linear-gradient(180deg,rgba(0,0,0,.35) 0px,#000 160px);mask-image:linear-gradient(180deg,rgba(0,0,0,.35) 0px,#000 160px);`;
    const slab = el("div", "abs", plane);
    slab.style.cssText = "left:0;top:0;width:2600px;text-align:center;";
    slab.innerHTML = `
      <div style="font:500 38px var(--mono);letter-spacing:.4em;text-transform:uppercase;color:rgba(220,211,240,.78);white-space:nowrap">Season 03 &nbsp;—&nbsp; Velvet Hour</div>
      <div class="rule" style="width:1100px;height:6px;margin:30px auto 18px;background:linear-gradient(90deg,rgba(255,181,71,0),#FFB547 20%,#FFB547 80%,rgba(255,181,71,0));transform-origin:50% 50%"></div>
      <div class="w" style="font:italic 400 236px/0.92 var(--serif);letter-spacing:-.02em;color:rgba(245,241,250,.95);white-space:nowrap">front row</div>`;
    // a soft light pool on the floor to seat the type
    const pool = el("div", "abs", L.IB);
    pool.style.cssText = `left:-60px;top:${SEAM - 30}px;width:1200px;height:520px;border-radius:50%;
      background:radial-gradient(closest-side,rgba(185,168,242,.20),rgba(185,168,242,0));`;
    L.IB.insertBefore(pool, stage);
    return { stage, plane, slab, rule: slab.querySelector(".rule"), w: slab.querySelector(".w"), pool };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.cut(true);
    // u = distance of the slab from the seam along the floor (px in plane space)
    const inP = oExpo(clamp(lt / 0.42));
    const drift = 46 * ioSine(clamp((lt - 0.2) / (d - 0.2)));
    const exP = clamp((lt - (d - 0.2)) / 0.2), exE = iCubic(exP);
    const u = lerp(-420, -30, inP) + drift + exE * 520;
    s.slab.style.transform = `translateY(${u.toFixed(1)}px)`;
    s.slab.style.opacity = (clamp(lt / 0.1) * (1 - clamp((exP - 0.55) / 0.45))).toFixed(3);
    // a tiny motion blur while it travels fast
    const v = Math.abs((1 - inP) * 6 + exE * 4);
    s.w.style.filter = v > 0.3 ? `blur(${Math.min(3, v * 0.5).toFixed(2)}px)` : "none";
    s.rule.style.transform = `scaleX(${oExpo(clamp((lt - 0.22) / 0.4)).toFixed(3)})`;
    s.pool.style.opacity = (k.env(0.3, 0.2) * 1).toFixed(3);
  },
});
