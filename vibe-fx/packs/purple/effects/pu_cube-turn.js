// Cube Turn: the frame becomes the face of a 3D cube that turns to the RED backdrop, then PINK, then home to PURPLE.
FX.def("pu_cube-turn", {
  name: "Cube Turn", cat: "frame",
  desc: "The whole shot becomes one face of a 3D cube that pulls back and turns, revealing him on a red backdrop, turns again to pink, then lands back on the violet original, each face tagged with its backdrop chip.",
  use: "Colourways, versions, 'same look three ways' or any beat that flips between options.",
  needs: ["multi-bg"],
  pre: 0.0, post: 0.04,
  sfx: [["pv-whip", 0.04, -15, -0.3], ["pv-thump", 0.3, -17], ["pv-whip", 0.36, -15, 0.3], ["pv-thump", 0.6, -17], ["pv-whip", 0.66, -15, -0.2], ["pv-thump", 0.92, -14]],
  setup(L) {
    const stage = el("div", "abs", L.OV);
    stage.style.cssText = "left:0;top:0;width:1080px;height:1920px;perspective:2300px;perspective-origin:540px 960px;overflow:hidden;background:radial-gradient(90% 60% at 50% 46%, #2A2160 0%, #161130 55%, #0D0A1C 100%);";
    const floor = el("div", "abs", stage);
    floor.style.cssText = "left:90px;top:1560px;width:900px;height:120px;border-radius:50%;background:radial-gradient(closest-side, rgba(185,168,242,.18), rgba(185,168,242,0));filter:blur(10px)";
    const cube = el("div", "abs", stage);
    cube.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-style:preserve-3d;";
    const names = [["Violet", "01"], ["Rouge", "02"], ["Blush", "03"], ["Violet", "01"]];
    const faces = names.map(([nm, no], i) => {
      const f = el("div", "abs", cube);
      f.style.cssText = `left:0;top:0;width:1080px;height:1920px;backface-visibility:hidden;-webkit-backface-visibility:hidden;background-size:100% 100%;transform:rotateY(${i * 90}deg) translateZ(540px);`;
      const sh = el("div", "abs", f); sh.style.cssText = "inset:0;background:linear-gradient(90deg, rgba(13,10,28,.9), rgba(13,10,28,.55));";
      const edge = el("div", "abs", f); edge.style.cssText = "inset:0;border:2px solid rgba(245,241,250,.55);box-shadow:inset 0 0 60px rgba(245,241,250,.08)";
      const chip = el("div", "abs", f);
      chip.style.cssText = "left:72px;top:1400px;display:flex;align-items:center;gap:16px;padding:16px 26px 16px 20px;border-radius:999px;background:rgba(13,10,28,.42);border:1px solid rgba(245,241,250,.22);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);white-space:nowrap";
      chip.innerHTML = `<span style="width:12px;height:12px;border-radius:50%;background:${i === 1 || i === 2 ? "#FFB547" : "#B9A8F2"}"></span>
        <span style="font:500 21px var(--mono);letter-spacing:.22em;color:rgba(245,241,250,.7)">BACKDROP ${no}</span>
        <span style="font:italic 400 40px/1 var(--serif);color:#F5F1FA">${nm}</span>`;
      return { f, sh, edge, chip };
    });
    return { stage, cube, faces, floor };
  },
  frame(k, L, s) {
    const lt = k.lt;
    // three quarter-turns
    const T0 = [0.04, 0.35, 0.65], TD = 0.27;
    let ang = 0, pull = 0;
    T0.forEach(t0 => { const p = clamp((lt - t0) / TD); ang += 90 * ioCubic(p); pull = Math.max(pull, Math.sin(Math.PI * p)); });
    // keep pulled back slightly during the short holds so it reads as a cube
    const mid = lt > T0[0] && lt < T0[2] + TD ? 0.35 : 0;
    const pz = 520 * Math.max(pull, mid * clamp(Math.min(lt - T0[0], T0[2] + TD - lt) / 0.1));
    const done = lt >= T0[2] + TD;
    vis(s.stage, !done);
    if (done) return;
    s.cube.style.transform = `translateZ(${(-540 - pz).toFixed(1)}px) rotateY(${(-ang).toFixed(3)}deg) translateZ(0)`;
    s.cube.style.transformOrigin = "540px 960px 0";
    // translateZ(-540) then rotate around the cube centre: use origin at z = -540 equivalently by nested transform
    s.cube.style.transform = `translateZ(${(-pz - 540).toFixed(1)}px) rotateY(${(-ang).toFixed(3)}deg)`;
    const ft = k.ft;
    const urls = [null, L.altUrl("red", ft), L.altUrl("pink", ft), null];
    s.faces.forEach((F, i) => {
      if (urls[i]) { L.need(urls[i]); const u = `url("${urls[i]}")`; if (F.f.dataset.u !== urls[i]) { F.f.style.backgroundImage = u; F.f.dataset.u = urls[i]; } }
      else L.frameEl(F.f, ft);
      const rel = ((i * 90 - ang) % 360 + 360) % 360;            // 0 = facing camera
      const r = rel > 180 ? rel - 360 : rel;
      const facing = Math.cos(r * Math.PI / 180);
      vis(F.f, Math.abs(r) < 100);
      F.sh.style.opacity = clamp((1 - facing) * 1.1).toFixed(3);
      F.sh.style.background = r > 0 ? "linear-gradient(90deg, rgba(13,10,28,.55), rgba(13,10,28,.92))" : "linear-gradient(90deg, rgba(13,10,28,.92), rgba(13,10,28,.55))";
      const pk = pz / 520;
      F.edge.style.opacity = clamp(pk * 1.6).toFixed(3);
      // chip: visible on the facing face during the holds
      const hold = clamp(facing * 6 - 5) * clamp(pk * 3);
      fx(F.chip, hold, 0, `translateY(${((1 - hold) * 16).toFixed(1)}px)`);
    });
    s.floor.style.opacity = clamp(pz / 300).toFixed(3);
  },
});
