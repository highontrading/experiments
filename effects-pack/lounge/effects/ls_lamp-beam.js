// Lamp Beam: a volumetric shaft of warm light falls from the ceramic table lamp down across the room, behind his head
// and shoulders to the far sofa, with streaked god-rays and dust motes drifting through it (a few out-of-focus motes
// float in front of him). The camera eases in a touch and settles back.
FX.def("ls_lamp-beam", {
  name: "Lamp Beam", cat: "camera",
  desc: "A volumetric shaft of warm light falls from the table lamp across the room, passing behind him, with soft god-rays and dust motes glittering as they drift through it, while the camera eases in a touch.",
  use: "Spotlight a thought, a quiet realisation or a cinematic pause; atmosphere for storytelling, interiors and moody edits.",
  needs: ["cut"],
  params: {},
  pre: 0.0, post: 0.1,
  sfx: [["pv-glow", 0.0, -18, 0.5], ["pv-pad", 0.06, -22, 0.2], ["pv-shimmer", 0.3, -22, -0.2], ["pv-reverse", 0.86, -25, 0]],
  setup(L) {
    const mk = (box, blend) => { const c = el("canvas", "", box); c.width = 1080; c.height = 1920; c.style.mixBlendMode = blend; return c; };
    const beam = mk(L.IB, "screen"), front = mk(L.IF, "screen");
    const r = rng(2468), M = [], F = [], RAYS = [];
    for (let i = 0; i < 170; i++) M.push({ s: r(), u: r() * 2 - 1, ph: r() * 6.28, sp: 0.3 + r() * 0.9, sz: 0.7 + r() * 1.8, tw: 3 + r() * 6 });
    for (let i = 0; i < 9; i++) F.push({ s: 0.2 + r() * 0.7, u: r() * 2 - 1, ph: r() * 6.28, sz: 6 + r() * 12 });
    for (let i = 0; i < 11; i++) RAYS.push({ u0: r() * 2 - 1, w: 0.05 + r() * 0.14, a: 0.25 + r() * 0.75, ph: r() * 6.28 });
    return { beam, front, gb: beam.getContext("2d"), gf: front.getContext("2d"), M, F, RAYS };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, gb = s.gb, gf = s.gf;
    L.cut(true);
    gb.clearRect(0, 0, 1080, 1920); gf.clearRect(0, 0, 1080, 1920);
    const e = oCubic(clamp(lt / 0.3)) * (1 - ioCubic(clamp((lt - (d - 0.3)) / 0.3)));
    if (e < 0.003) return;
    L.cam({ s: 1 + 0.02 * e, ox: 600, oy: 900 });
    L.video({ filter: `brightness(${(1 - 0.14 * e).toFixed(3)}) sepia(${(0.06 * e).toFixed(3)})` });
    // beam frame: apex edge at the shade, far edge on the left sofa / wall
    const A0 = [742, 700], A1 = [800, 748];           // near edge (along the shade's lower left)
    const reach = oCubic(clamp(lt / 0.4));
    const B0 = [lerp(742, -160, reach), lerp(700, 980, reach)], B1 = [lerp(800, 60, reach), lerp(748, 1560, reach)];
    const at = (sv, u) => { const n0 = [lerp(A0[0], B0[0], sv), lerp(A0[1], B0[1], sv)], n1 = [lerp(A1[0], B1[0], sv), lerp(A1[1], B1[1], sv)], m = (u + 1) / 2;
      return [lerp(n0[0], n1[0], m), lerp(n0[1], n1[1], m)]; };
    gb.save();
    gb.filter = "blur(9px)";
    const lg = gb.createLinearGradient(A0[0], A0[1], (B0[0] + B1[0]) / 2, (B0[1] + B1[1]) / 2);
    lg.addColorStop(0, `rgba(255,214,160,${(0.6 * e).toFixed(3)})`); lg.addColorStop(0.45, `rgba(255,196,130,${(0.34 * e).toFixed(3)})`); lg.addColorStop(0.85, `rgba(255,186,120,${(0.1 * e).toFixed(3)})`); lg.addColorStop(1, "rgba(255,180,110,0)");
    gb.fillStyle = lg;
    gb.beginPath(); gb.moveTo(...A0); gb.lineTo(...B0); gb.lineTo(...B1); gb.lineTo(...A1); gb.closePath(); gb.fill();
    // a crisper core shaft gives the beam a readable edge
    gb.filter = "blur(4px)";
    const cg = gb.createLinearGradient(A0[0], A0[1], (B0[0] + B1[0]) / 2, (B0[1] + B1[1]) / 2);
    cg.addColorStop(0, `rgba(255,224,176,${(0.38 * e).toFixed(3)})`); cg.addColorStop(0.6, `rgba(255,206,146,${(0.16 * e).toFixed(3)})`); cg.addColorStop(1, "rgba(255,200,140,0)");
    gb.fillStyle = cg; gb.beginPath(); gb.moveTo(...at(0, -0.55)); gb.lineTo(...at(1, -0.55)); gb.lineTo(...at(1, 0.45)); gb.lineTo(...at(0, 0.45)); gb.closePath(); gb.fill();
    // god-rays: thin brighter wedges inside the shaft, breathing slowly
    gb.filter = "blur(3px)";
    s.RAYS.forEach((ry) => {
      const u0 = ry.u0 * 0.85, u1 = u0 + ry.w, a = ry.a * (0.7 + 0.3 * Math.sin(lt * 3 + ry.ph)) * 0.42 * e;
      const g2 = gb.createLinearGradient(A0[0], A0[1], (B0[0] + B1[0]) / 2, (B0[1] + B1[1]) / 2);
      g2.addColorStop(0, `rgba(255,226,180,${a.toFixed(3)})`); g2.addColorStop(0.7, `rgba(255,210,150,${(a * 0.3).toFixed(3)})`); g2.addColorStop(1, "rgba(255,210,150,0)");
      gb.fillStyle = g2; gb.beginPath(); gb.moveTo(...at(0, u0)); gb.lineTo(...at(1, u0)); gb.lineTo(...at(1, u1)); gb.lineTo(...at(0, u1)); gb.closePath(); gb.fill(); });
    // glow at the source
    gb.filter = "none";
    const sg = gb.createRadialGradient(790, 735, 0, 790, 735, 170);
    sg.addColorStop(0, `rgba(255,220,170,${(0.5 * e).toFixed(3)})`); sg.addColorStop(1, "rgba(255,200,140,0)");
    gb.fillStyle = sg; gb.fillRect(600, 560, 380, 360);
    // dust motes drift through the shaft
    s.M.forEach((m) => {
      const sv = (m.s + lt * 0.02 * m.sp) % 1; if (sv > reach) return;
      const u = m.u + Math.sin(lt * m.sp * 1.4 + m.ph) * 0.06;
      let [x, y] = at(sv, u); x += Math.sin(lt * 1.1 + m.ph) * 8; y += Math.cos(lt * 0.9 + m.ph) * 6 - lt * 10 * m.sp;
      const inB = (1 - Math.abs(u) ** 4) * (1 - sv * 0.75);
      const a = e * inB * 1.3 * (0.35 + 0.65 * Math.max(0, Math.sin(lt * m.tw + m.ph)));
      if (a < 0.02) return;
      gb.fillStyle = `rgba(255,236,205,${a.toFixed(3)})`; gb.beginPath(); gb.arc(x, y, m.sz, 0, 7); gb.fill(); });
    // a few big defocused motes in front of him
    gf.filter = "blur(3px)";
    s.F.forEach((m) => {
      const [x0, y0] = at(m.s * reach, m.u * 0.8);
      const x = x0 + Math.sin(lt * 0.8 + m.ph) * 14, y = y0 - lt * 22 + Math.cos(lt + m.ph) * 8;
      const a = e * 0.22 * (0.6 + 0.4 * Math.sin(lt * 4 + m.ph));
      gf.strokeStyle = `rgba(255,230,190,${a.toFixed(3)})`; gf.fillStyle = `rgba(255,230,190,${(a * 0.4).toFixed(3)})`; gf.lineWidth = 1.5;
      gf.beginPath(); gf.arc(x, y, m.sz, 0, 7); gf.fill(); gf.stroke(); });
    gf.filter = "none";
    gb.restore();
  },
});
