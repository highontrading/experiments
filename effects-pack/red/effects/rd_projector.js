// Projector: the studio dims, a projector off frame-right sputters on and throws a flickering, gate-weaving title onto
// the wall above him through a hazy beam full of dust; then the lamp dies and the lights come back.
FX.def("rd_projector", {
  name: "Projector", cat: "text",
  desc: "The room dims, a projector beam sputters on from frame-right and throws a flickering, slightly keystoned film title onto the wall above him through a haze of drifting dust, then the lamp dies.",
  use: "Chapter titles, film-style openers and 'presented by' cards: a title that feels lit into the room rather than laid on top.",
  needs: ["cut"],
  params: { title: "Rouge|Noir", sub: "Reel one · a film in red" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-click", 0.0, -14, 0.6], ["pv-thump", 0.03, -18, 0.5], ["pv-pad", 0.06, -19, 0.3], ["pv-typing", 0.12, -27, 0.6], ["pv-glow", 0.2, -20], ["pv-click", 1.0, -17, 0.6]],
  setup(L) {
    const P = this.params, [a, b] = P.title.split("|");
    // projected frame on the wall (behind him)
    const scr = el("div", "abs", L.IB);
    scr.style.cssText = "left:70px;top:196px;width:940px;height:400px;transform-origin:100% 50%;mix-blend-mode:screen;";
    const glow = el("div", "abs", scr);
    glow.style.cssText = "inset:-30px;border-radius:30px;background:radial-gradient(70% 70% at 55% 50%, rgba(255,236,214,.34), rgba(255,230,205,.16) 60%, rgba(255,230,205,0) 100%);filter:blur(14px);";
    const frame = el("div", "abs", scr);
    frame.style.cssText = "inset:0;border-radius:6px;background:rgba(255,238,220,.08);box-shadow:inset 0 0 60px rgba(255,238,220,.16);";
    const ttl = el("div", "abs", scr);
    ttl.style.cssText = "left:0;right:0;top:78px;text-align:center;font:400 196px/1 var(--serif);letter-spacing:-.02em;color:rgba(255,246,232,.95);white-space:nowrap;text-shadow:0 0 18px rgba(255,236,214,.35);";
    ttl.innerHTML = `${a} <i>${b}</i>`;
    const sub = el("div", "abs", scr);
    sub.style.cssText = "left:0;right:0;top:34px;text-align:center;font:500 24px var(--mono);letter-spacing:.42em;text-transform:uppercase;color:rgba(255,240,222,.8);white-space:nowrap;";
    sub.textContent = P.sub;
    // dust + scratches drawn per frame on a canvas inside the projected frame
    const dust = el("canvas", "abs", scr); dust.width = 940; dust.height = 400;
    // beam (in front of him) and the lens flare at the source
    const beam = el("canvas", "", L.IF); beam.width = 1080; beam.height = 1920; beam.style.mixBlendMode = "screen";
    const lens = el("div", "abs", L.OV);
    lens.style.cssText = "left:1090px;top:1060px;width:340px;height:340px;margin:-170px 0 0 -170px;border-radius:50%;background:radial-gradient(circle, rgba(255,250,240,.95) 0%, rgba(230,207,159,.6) 12%, rgba(230,207,159,.16) 38%, transparent 70%);";
    const cap = el("div", "abs", L.OV);
    cap.style.cssText = "left:72px;top:1452px;font:500 22px/1.7 var(--mono);letter-spacing:.24em;color:var(--ivory);text-transform:uppercase;white-space:nowrap;";
    cap.innerHTML = `<div style="width:56px;height:1px;background:var(--ivory);margin-bottom:18px"></div>35 mm · 24 fps<br><span style="color:var(--muted)">Carbon arc lamp</span>`;
    return { scr, ttl, sub, frame, glow, dust, dctx: dust.getContext("2d"), beam, bctx: beam.getContext("2d"), lens, cap };
  },
  frame(k, L, s) {
    L.hud("min");
    L.cut(true);
    const lt = k.lt, F = k.F, r = rng(F * 7919 + 13);
    // lamp: two sputters, then on; flicker every frame; dies at the end with one last flutter
    let lamp = 0;
    if (lt < 0) lamp = 0; else if (lt < 0.05) lamp = 0.6; else if (lt < 0.08) lamp = 0.1; else if (lt < 0.12) lamp = 0.8; else if (lt < 0.14) lamp = 0.25; else lamp = 1;
    const ex = clamp((lt - (k.d - 0.16)) / 0.16);
    if (ex > 0) lamp *= ex < 0.35 ? 0.7 : ex < 0.5 ? 0.15 : (1 - ex) * 0.6;
    const flick = 0.88 + 0.12 * r() - (r() < 0.12 ? 0.12 : 0);
    const L1 = lamp * flick;
    // room dims while the projector runs
    const dim = k.env(0.12, 0.16, oCubic, ioCubic);
    L.video({ filter: `brightness(${(1 - 0.5 * dim).toFixed(3)}) saturate(${(1 - 0.12 * dim).toFixed(3)})` });
    // projected frame: focus pull + gate weave + keystone
    const foc = oCubic(clamp((lt - 0.1) / 0.32));
    const wx = (r() - 0.5) * 2.2, wy = (r() - 0.5) * 3.2;
    s.scr.style.opacity = L1.toFixed(3);
    s.scr.style.transform = `perspective(1400px) rotateY(-9deg) translate(${wx.toFixed(2)}px,${wy.toFixed(2)}px) scale(${(1.03 - 0.03 * foc).toFixed(4)})`;
    s.ttl.style.filter = `blur(${((1 - foc) * 12).toFixed(2)}px)`;
    s.sub.style.filter = `blur(${((1 - foc) * 8).toFixed(2)}px)`;
    s.sub.style.opacity = oCubic(clamp((lt - 0.3) / 0.25)).toFixed(3);
    // dust and scratches on the film
    const d = s.dctx; d.clearRect(0, 0, 940, 400);
    d.fillStyle = "rgba(255,244,228,.75)";
    for (let i = 0; i < 9; i++) { const x = r() * 940, y = r() * 400, z = 0.8 + r() * 2.4; d.beginPath(); d.arc(x, y, z, 0, 7); d.fill(); }
    d.strokeStyle = "rgba(255,244,228,.35)"; d.lineWidth = 1;
    for (let i = 0; i < 2; i++) { const x = r() * 940; d.beginPath(); d.moveTo(x, 0); d.lineTo(x + (r() - 0.5) * 8, 400); d.stroke(); }
    // beam: a hazy cone from the lens to the frame corners, with dust motes floating in it
    const c = s.bctx; c.clearRect(0, 0, 1080, 1920);
    const sx = 1090, sy = 1060;
    if (L1 > 0.01) {
      const g = c.createLinearGradient(sx, sy, 400, 360);
      g.addColorStop(0, `rgba(255,240,220,${(0.42 * L1).toFixed(3)})`);
      g.addColorStop(0.6, `rgba(255,236,214,${(0.13 * L1).toFixed(3)})`);
      g.addColorStop(1, `rgba(255,236,214,${(0.03 * L1).toFixed(3)})`);
      c.fillStyle = g; c.filter = "blur(18px)";
      c.beginPath(); c.moveTo(sx, sy - 14); c.lineTo(80, 196); c.lineTo(70, 596); c.lineTo(sx, sy + 14); c.closePath(); c.fill();
      c.filter = "none";
      const rm = rng(4242);
      for (let i = 0; i < 70; i++) {
        const u = rm(), v = rm(), ph = rm() * 6.28, sz = 0.8 + rm() * 2.2;
        const tx = lerp(sx, 75, u), ty = lerp(sy, lerp(196, 596, v), u) + Math.sin(k.t * 1.3 + ph) * 14 - k.lt * 20 * (0.5 + rm());
        const a = (0.25 + 0.55 * rm()) * L1 * (0.4 + 0.6 * u) * (0.6 + 0.4 * Math.sin(k.t * 5 + ph));
        c.fillStyle = `rgba(255,244,228,${a.toFixed(3)})`; c.beginPath(); c.arc(tx, ty, sz, 0, 7); c.fill();
      }
    }
    vis(s.beam, L1 > 0.01);
    fx(s.lens, clamp(L1 * 1.1), 0, `scale(${(0.85 + 0.15 * flick).toFixed(3)})`);
    const ca = Math.min(oExpo(clamp((lt - 0.25) / 0.3)), 1 - k.out(0.16, iCubic));
    fx(s.cap, ca, 0, `translateY(${((1 - ca) * 22).toFixed(1)}px)`);
  },
});
