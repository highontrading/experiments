// Speed Lines: manga focus lines rush in from the frame edges toward him while the camera pushes forward.
// Lines are tapered ivory wedges drawn behind him (cut-out on top), each one streaming inward on its own cycle.
FX.def("speed-lines", {
  name: "Speed Lines", cat: "decor",
  desc: "Crisp ivory manga focus lines stream in from every edge and converge on the speaker as the camera punches forward, leaving a clean halo around them, then retract.",
  use: "Hype, intensity and 'main character' beats: when the next line should land with impact.",
  needs: ["cut", "head"],
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -14], ["pv-riser", 0.04, -22], ["pv-thump", 0.2, -12], ["pv-whip", 0.98, -18]],
  setup(L) {
    const r = rng(6061), N = 210;
    const lines = [...Array(N)].map((_, i) => ({ a: (i / N) * Math.PI * 2 + (r() - 0.5) * 0.05, w: 2.5 + r() * r() * 18, al: 0.62 + r() * 0.38,
      ph: r(), sp: 0.7 + r() * 0.6, depth: r(), ember: i === 37 }));
    const vg = el("div", "abs", L.IB);
    vg.style.cssText = "inset:0;";
    return { lines, vg };
  },
  frame(k, L, s) {
    L.cut(true);
    const lt = k.lt;
    const inn = oExpo(clamp(lt / 0.22)), out = iCubic(clamp((lt - (k.d - 0.2)) / 0.2));
    const e = inn * (1 - out);
    const [hx, ht, , chin] = k.head;
    const cx = hx, cy = (ht + chin) / 2 + 170;
    // camera: punch forward on entry, keep creeping, return by t1
    const push = 0.12 * spring(lt - 0.02, 0.55, 15) + 0.035 * clamp((lt - 0.25) / 0.7);
    L.cam({ s: 1 + push * (1 - ioCubic(clamp((lt - (k.d - 0.24)) / 0.24))), ox: cx, oy: cy, blur: 2.5 * Math.sin(clamp(lt / 0.2) * Math.PI) });
    // darkening vignette so the lines read
    s.vg.style.background = `radial-gradient(46% 34% at ${(cx / 10.8).toFixed(1)}% ${(cy / 19.2).toFixed(1)}%, rgba(10,10,11,${(0.15 * e).toFixed(3)}) 45%, rgba(10,10,11,${(0.72 * e).toFixed(3)}) 100%)`;
    if (e <= 0.001) return;
    const c = L.cb;
    c.save();
    const R1 = 1500;
    for (const ln of s.lines) {
      // each line streams inward on a 0.45 s cycle: inner tip travels from far to the halo edge
      const cyc = ((lt * ln.sp * 2.2 + ln.ph) % 1);
      const halo = 200 + ln.depth * 150;
      // entry: lines shoot in from beyond the frame; exit: they retract outward
      const r0 = halo + (1 - e) * 900 + (1 - cyc) * 260;
      const ex = 1.0, ey = 1.55;   // elliptical halo, taller than wide (a standing figure)
      const ca = Math.cos(ln.a), sa = Math.sin(ln.a);
      const x0 = cx + ca * r0 * ex, y0 = cy + sa * r0 * ey, x1 = cx + ca * R1 * ex, y1 = cy + sa * R1 * ey;
      const w = ln.w * 1.25 * (0.6 + 0.4 * Math.sin(cyc * Math.PI)) * (0.5 + 0.5 * e);
      const nx = -sa * w, ny = ca * w;
      const a = ln.al * e * (0.55 + 0.45 * Math.sin(cyc * Math.PI));
      c.fillStyle = ln.ember ? `rgba(255,90,31,${Math.min(1, a * 1.3).toFixed(3)})` : `rgba(242,237,227,${a.toFixed(3)})`;
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1 + nx, y1 + ny); c.lineTo(x1 - nx, y1 - ny); c.closePath(); c.fill();
    }
    c.restore();
  },
});
