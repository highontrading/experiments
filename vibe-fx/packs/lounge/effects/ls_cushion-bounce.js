// Cushion Bounce: he pops up off the seat and drops back into the velvet, bouncing once with squash and stretch; the
// seat cushion visibly compresses under each landing and springs back, a puff of lamp-lit lint rises, the camera bumps.
FX.def("ls_cushion-bounce", {
  name: "Cushion Bounce", cat: "person",
  desc: "He hops up off the sofa and drops back into the cushion, bouncing once with cartoon squash and stretch while the velvet seat compresses under him, springs back and puffs a little lamp-lit lint into the air.",
  use: "Energy and excitement beats, 'let's go' openers, landing a point with a bump, or a playful reset between ideas.",
  needs: ["cut", "plate"],
  params: { hop: 95 },
  pre: 0.0, post: 0.08,
  sfx: [["pv-whoosh", 0.05, -19, 0], ["pv-thump", 0.37, -11, 0], ["pv-pop", 0.39, -22, 0], ["pv-thump", 0.67, -17, 0], ["pv-pad", 0.4, -27, 0]],
  setup(L) {
    const seat = el("div", "abs", L.IB);   // plate copy of the lower sofa, stretched down to fake compression
    seat.style.cssText = `left:0;top:0;width:1080px;height:1920px;background-image:url("${L.plateUrl}");background-size:1080px 1920px;
      clip-path:inset(1300px 0 0 0);transform-origin:540px 1300px;
      -webkit-mask-image:linear-gradient(90deg,rgba(0,0,0,.25) 0,#000 260px,#000 100%);mask-image:linear-gradient(90deg,rgba(0,0,0,.25) 0,#000 260px,#000 100%);`;
    // the AI matte has holes in the dark shorts on these frames: a patch of the raw frame, masked to the body's inner
    // area (baked from the matte, frames 0-30), rides under the cut-out so nothing of the empty sofa shows through him
    const PATCH = "data:image/png;base64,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"; L.need(PATCH);
    const patch = el("div", "abs", L.IB);
    patch.style.cssText = `left:0;top:0;width:1080px;height:1920px;background-size:100% 100%;-webkit-mask-image:url("${PATCH}");mask-image:url("${PATCH}");-webkit-mask-size:1080px 1920px;mask-size:1080px 1920px;`;
    const r = rng(512), lint = [];
    for (let i = 0; i < 26; i++) lint.push([r(), r(), r(), r()]);
    L.need(L.plateUrl);
    return { seat, lint, patch, PATCH };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, H = this.params.hop;
    // keyframed hop (down = +): rise (ease out), fall (ease in), rebound, fall, settle
    const KT = [0.05, 0.25, 0.38, 0.53, 0.67, 0.86], KV = [0, -H, 24, -H * 0.36, 8, 0];
    const yAt = (t) => { if (t <= KT[0]) return 0; if (t >= KT[5]) return 0;
      let i = 0; while (t > KT[i + 1]) i++;
      const p = (t - KT[i]) / (KT[i + 1] - KT[i]); const up = KV[i + 1] < KV[i];
      const e = up ? oCubic(p) : (i % 2 === 1 ? iQuad(p) : ioCubic(p));
      return lerp(KV[i], KV[i + 1], e); };
    const y = yAt(lt), v = (yAt(lt + 1 / 60) - yAt(lt - 1 / 60)) * 30;
    const g = (t0, w) => Math.exp(-Math.pow((lt - t0) / w, 2));
    const imp = g(0.385, 0.045) + 0.45 * g(0.675, 0.04);
    const st = clamp(Math.abs(v) / 1600) * 0.05;
    const sy = 1 - y * 0.85 / 1195 - 0.03 * imp + st, sx = 1 / Math.sqrt(sy) + 0.02 * imp;
    const fin = clamp((lt - (d - 0.16)) / 0.16);
    L.plate(true); L.video({ opacity: ioCubic(fin) });
    const ptf = `translate(0px,${(y * 0.15).toFixed(2)}px) translate(600px,1920px) scale(${sx.toFixed(4)},${sy.toFixed(4)}) translate(-600px,-1920px)`;
    L.cut(fin < 1, { transform: ptf });
    vis(s.patch, fin < 1); L.need(s.PATCH); L.frameEl(s.patch); s.patch.style.transform = ptf;
    // the seat compresses under each landing (stretch the lower plate band downward), springs back
    const comp = Math.max(0, y) / 24 * 0.035 + 0.02 * imp;
    s.seat.style.transform = `scaleY(${(1 + comp).toFixed(4)})`;
    vis(s.seat, fin < 1); s.seat.style.opacity = (1 - ioCubic(fin)).toFixed(3);
    // camera bump on impact
    const bump = Math.sin(clamp((lt - 0.38) / 0.18) * Math.PI * 2) * Math.exp(-(lt - 0.38) * 9) * 7 * (lt > 0.38 ? 1 : 0)
      + Math.sin(clamp((lt - 0.67) / 0.14) * Math.PI * 2) * 3 * (lt > 0.67 && lt < 0.81 ? 1 : 0);
    L.cam({ y: bump });
    // contact shadow: tight and dark on the seat, softer while airborne
    const c = L.cb, air = clamp(-y / H);
    if (fin < 1) {
      c.save(); c.translate(610, 1600); c.scale(1, 0.15); c.filter = `blur(${(8 + 20 * air).toFixed(1)}px)`;
      const sg = c.createRadialGradient(0, 0, 0, 0, 0, 420);
      const a = (0.5 - 0.25 * air + 0.15 * imp) * clamp(lt / 0.08) * (1 - fin);
      sg.addColorStop(0, `rgba(16,12,6,${a.toFixed(3)})`); sg.addColorStop(1, "rgba(16,12,6,0)");
      c.fillStyle = sg; c.beginPath(); c.arc(0, 0, 420, 0, Math.PI * 2); c.fill(); c.restore(); c.filter = "none";
    }
    // lint puff from the cushion at the big landing, drifting up through the lamp light
    const f = L.cf;
    s.lint.forEach(([a, b, cc, dd], i) => {
      const tt = lt - 0.39 - a * 0.05; if (tt <= 0) return;
      const side = i % 2 ? 1 : -1;
      const x0 = side > 0 ? 880 + b * 140 : 180 + b * 140, y0 = 1470 + cc * 40;
      const x = x0 + side * tt * (40 + dd * 90) + Math.sin(tt * 6 + i) * 8, y = y0 - tt * (110 + cc * 160) + tt * tt * 60;
      const al = clamp(tt / 0.06) * (1 - clamp(tt / 0.7)) * (0.35 + 0.45 * dd);
      if (al < 0.01) return;
      const rr = 1.4 + dd * 2.4, gg = f.createRadialGradient(x, y, 0, x, y, rr * 3);
      gg.addColorStop(0, `rgba(255,236,206,${al.toFixed(3)})`); gg.addColorStop(1, "rgba(255,220,180,0)");
      f.fillStyle = gg; f.fillRect(x - rr * 3, y - rr * 3, rr * 6, rr * 6);
    });
  },
});
