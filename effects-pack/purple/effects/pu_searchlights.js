// Searchlights: the studio dims, four floor-mounted searchlights strike up one after another and sweep,
// crossing behind him through the haze. One of them burns warm saffron.
FX.def("pu_searchlights", {
  name: "Searchlights", cat: "decor",
  desc: "The studio dims and four floor searchlights strike up behind him one by one, sweeping and crossing through soft haze, pearl beams with a single warm saffron one, before they cut out.",
  use: "Premieres, drops, launches and 'presenting…' moments: anything that deserves a red-carpet entrance.",
  needs: ["cut"],
  params: { beams: 4 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-thump", 0.0, -16], ["pv-click", 0.05, -18, -0.7], ["pv-click", 0.11, -19, -0.25], ["pv-click", 0.17, -19, 0.25], ["pv-click", 0.23, -18, 0.7], ["pv-pad", 0.1, -20], ["pv-reverse", 0.96, -20]],
  setup(L) {
    // pre-render a haze texture once (deterministic)
    const hz = document.createElement("canvas"); hz.width = 270; hz.height = 480;
    const g = hz.getContext("2d"), r = rng(4242);
    for (let i = 0; i < 70; i++) { const x = r() * 270, y = r() * 480, rad = 20 + r() * 70;
      const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, `rgba(245,241,250,${0.05 + r() * 0.07})`); gr.addColorStop(1, "rgba(245,241,250,0)");
      g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
    const motes = []; const r2 = rng(777); for (let i = 0; i < 90; i++) motes.push([r2() * 1080, 300 + r2() * 1250, 0.8 + r2() * 1.8, r2()]);
    return { hz, motes };
  },
  frame(k, L, s) {
    L.cut(true);
    const c = L.cb, lt = k.lt;
    const ex = k.out(0.18, iCubic);
    const dim = Math.min(k.inn(0.2, oCubic), 1 - ex);
    c.save();
    // stage dims (behind him only)
    c.fillStyle = `rgba(10,7,26,${(0.5 * dim).toFixed(3)})`; c.fillRect(0, 0, 1080, 1920);
    const vg = c.createRadialGradient(540, 900, 300, 540, 900, 1200);
    vg.addColorStop(0, "rgba(10,7,26,0)"); vg.addColorStop(1, `rgba(10,7,26,${(0.45 * dim).toFixed(3)})`);
    c.fillStyle = vg; c.fillRect(0, 0, 1080, 1920);
    // beams
    const B = [
      { x: 120, a0: 24, amp: 15, ph: 0.0, col: [220, 211, 240] },
      { x: 330, a0: -16, amp: 14, ph: 1.9, col: [245, 241, 250] },
      { x: 750, a0: 16, amp: 14, ph: 3.6, col: [255, 181, 71] },
      { x: 960, a0: -24, amp: 15, ph: 5.1, col: [220, 211, 240] },
    ];
    const Y = 1528;
    c.globalCompositeOperation = "lighter";
    B.forEach((b, i) => {
      const st = lt - 0.05 - i * 0.06;
      const on = st <= 0 ? 0 : clamp(st / 0.05) * (1 + 0.35 * Math.exp(-st / 0.06) * Math.cos(st * 60)); // strike with a flicker
      const I = on * (1 - ex) * (b.col[1] < 200 ? 0.95 : 1);
      if (I <= 0.001) return;
      const ang = (b.a0 + b.amp * Math.sin(lt * 3.1 + b.ph) * (0.4 + 0.6 * clamp(lt / 0.5))) * Math.PI / 180;
      const [R, G, Bc] = b.col;
      c.save(); c.translate(b.x, Y); c.rotate(ang);
      [[170, 0.12, 14], [84, 0.17, 6], [30, 0.3, 1.5]].forEach(([w, a, bl]) => {
        c.filter = `blur(${bl}px)`;
        const gr = c.createLinearGradient(0, 0, 0, -2100);
        gr.addColorStop(0, `rgba(${R},${G},${Bc},${(a * I).toFixed(3)})`);
        gr.addColorStop(0.45, `rgba(${R},${G},${Bc},${(a * I * 0.45).toFixed(3)})`);
        gr.addColorStop(1, `rgba(${R},${G},${Bc},0)`);
        c.fillStyle = gr; c.beginPath(); c.moveTo(-10, 0); c.lineTo(-w, -2100); c.lineTo(w, -2100); c.lineTo(10, 0); c.closePath(); c.fill();
      });
      c.filter = "none";
      // haze inside the beam
      c.globalAlpha = 0.55 * I; c.beginPath(); c.moveTo(-10, 0); c.lineTo(-150, -2100); c.lineTo(150, -2100); c.lineTo(10, 0); c.closePath();
      c.save(); c.clip(); c.drawImage(s.hz, -160, -2100 - ((lt * 160) % 0), 320, 2100); c.restore();
      c.globalAlpha = 1;
      c.restore();
      // lamp head + floor glow
      const fg = c.createRadialGradient(b.x, Y + 6, 0, b.x, Y + 6, 120);
      fg.addColorStop(0, `rgba(${R},${G},${Bc},${(0.45 * I).toFixed(3)})`); fg.addColorStop(1, `rgba(${R},${G},${Bc},0)`);
      c.fillStyle = fg; c.save(); c.translate(b.x, Y + 6); c.scale(1, 0.32); c.translate(-b.x, -(Y + 6)); c.fillRect(b.x - 120, Y - 114, 240, 240); c.restore();
      c.save(); c.translate(b.x, Y); c.rotate(ang);
      const lg = c.createRadialGradient(0, -4, 0, 0, -4, 22); lg.addColorStop(0, `rgba(255,255,255,${(0.95 * I).toFixed(3)})`); lg.addColorStop(0.5, `rgba(${R},${G},${Bc},${(0.7 * I).toFixed(3)})`); lg.addColorStop(1, `rgba(${R},${G},${Bc},0)`);
      c.fillStyle = lg; c.beginPath(); c.ellipse(0, -4, 22, 9, 0, 0, Math.PI * 2); c.fill();
      c.restore();
      // dust motes caught in this beam
      c.fillStyle = `rgba(${R},${G},${Bc},1)`;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      s.motes.forEach(([mx, my, mr, mp], j) => {
        if (j % 4 !== i) return;
        const yy = my - lt * (30 + mp * 40), dy = Y - yy;                   // distance up the beam
        const bx = b.x + Math.tan(ang) * dy;                                 // beam centre at that height
        const wv = 10 + (150 - 10) * dy / 2100;
        const off = (mx / 1080 - 0.5) * 2 * wv;
        const al = I * 0.55 * (1 - dy / 1800) * (0.4 + 0.6 * mp);
        if (al <= 0.01) return;
        c.globalAlpha = al; c.beginPath(); c.arc(bx + off * ca, yy, mr, 0, Math.PI * 2); c.fill();
      });
      c.globalAlpha = 1;
    });
    c.restore();
    // a touch of contrast on him so he reads against the light
    L.cut(true, { filter: `contrast(${(1 + 0.06 * dim).toFixed(3)}) brightness(${(1 - 0.04 * dim).toFixed(3)})` });
  },
});
