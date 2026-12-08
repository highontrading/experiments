// Aurora: the backdrop dims to night and rippling aurora curtains unfurl across it behind him.
FX.def("pu_aurora", {
  name: "Aurora", cat: "decor",
  desc: "The violet backdrop falls to night and three aurora curtains unfurl behind him, pearl and lilac rays rippling with a thin saffron fringe and a dusting of stars, then fade back into the paper.",
  use: "Dreamy, cosmic or 'magic hour' beats: moods, music drops and moments that should feel otherworldly.",
  needs: ["cut"],
  pre: 0.02, post: 0.12,
  sfx: [["pv-pad", 0.0, -16], ["pv-shimmer", 0.1, -19, -0.3], ["pv-glow", 0.34, -20, 0.3], ["pv-shimmer", 0.62, -22, 0.1], ["pv-reverse", 0.84, -22]],
  setup(L) {
    const off = document.createElement("canvas"); off.width = 540; off.height = 960;
    const sprite = (stops) => { const c = document.createElement("canvas"); c.width = 2; c.height = 256; const g = c.getContext("2d");
      const gr = g.createLinearGradient(0, 0, 0, 256); stops.forEach(([o, col]) => gr.addColorStop(o, col)); g.fillStyle = gr; g.fillRect(0, 0, 2, 256); return c; };
    const SP = [
      sprite([[0, "rgba(110,91,214,0)"], [0.45, "rgba(110,91,214,.55)"], [0.86, "rgba(185,168,242,.95)"], [0.97, "rgba(235,228,255,1)"], [1, "rgba(235,228,255,0)"]]),
      sprite([[0, "rgba(185,168,242,0)"], [0.5, "rgba(185,168,242,.5)"], [0.88, "rgba(245,241,250,.95)"], [0.98, "rgba(255,255,255,1)"], [1, "rgba(255,255,255,0)"]]),
      sprite([[0, "rgba(110,91,214,0)"], [0.55, "rgba(150,130,235,.5)"], [0.85, "rgba(220,211,240,.9)"], [0.94, "rgba(255,214,170,.75)"], [0.985, "rgba(255,181,71,.8)"], [1, "rgba(255,181,71,0)"]]),
    ];
    const r = rng(777), stars = [];
    for (let i = 0; i < 70; i++) stars.push([r() * 1080, 360 + r() * 1000, 0.6 + r() * 1.6, r() * 6.28, 0.3 + r() * 0.7]);
    return { off, og: off.getContext("2d"), SP, stars };
  },
  frame(k, L, s) {
    const g = L.cb, lt = k.lt, d = k.d, t = k.t;
    L.cut(true);
    const env = k.env(0.3, 0.24, oCubic, ioCubic);
    if (env <= 0.001) return;
    // night falls on the paper (behind him only)
    const ng = g.createLinearGradient(0, 0, 0, 1500);
    ng.addColorStop(0, `rgba(10,7,26,${(0.62 * env).toFixed(3)})`); ng.addColorStop(0.6, `rgba(13,10,28,${(0.42 * env).toFixed(3)})`); ng.addColorStop(1, `rgba(13,10,28,${(0.12 * env).toFixed(3)})`);
    g.fillStyle = ng; g.fillRect(0, 0, 1080, 1540);
    // stars
    for (const [x, y, rad, ph, a] of s.stars) {
      const tw = 0.55 + 0.45 * Math.sin(t * 5 + ph);
      g.fillStyle = `rgba(245,241,250,${(a * tw * env * 0.8).toFixed(3)})`;
      g.beginPath(); g.arc(x, y, rad, 0, 6.283); g.fill();
    }
    // curtains at half resolution
    const o = s.og; o.globalCompositeOperation = "source-over"; o.clearRect(0, 0, 540, 960); o.globalCompositeOperation = "lighter";
    const unfurl = oExpo(clamp((lt - 0.02) / 0.5)), sweep = ioCubic(clamp((lt - 0.0) / 0.55));
    const C = [ // base y (half-res), height, amplitude, freq, speed, phase, sprite, gain
      [430, 300, 46, 0.010, 0.9, 0.0, 0, 0.55],
      [470, 240, 34, 0.014, -1.2, 2.1, 1, 0.42],
      [520, 170, 28, 0.019, 1.6, 4.0, 2, 0.5],
    ];
    for (const [by, H, A, f, sp, ph, si, gain] of C) {
      for (let x = -4; x < 544; x += 2) {
        const rev = clamp((sweep * 700 - x) / 160);   // left-to-right reveal
        if (rev <= 0) continue;
        const yb = by + A * Math.sin(x * f + t * sp + ph) + A * 0.45 * Math.sin(x * f * 2.3 - t * sp * 1.4 + ph * 2) - (1 - unfurl) * -60;
        const ray = 0.62 + 0.22 * Math.sin(x * 0.075 + t * 2.4 + ph) + 0.12 * Math.sin(x * 0.23 - t * 3.7 + ph * 3) + 0.06 * Math.sin(x * 0.61 + t * 6);
        const hh = H * (0.65 + 0.35 * Math.sin(x * f * 0.7 + t * 0.8 + ph)) * unfurl;
        const al = clamp(ray) * gain * rev * env;
        if (al < 0.01 || hh < 2) continue;
        o.globalAlpha = al;
        o.drawImage(s.SP[si], x, yb - hh, 2.6, hh);
      }
    }
    o.globalAlpha = 1; o.globalCompositeOperation = "source-over";
    // composite: wide glow + soft body
    g.save(); g.globalCompositeOperation = "lighter";
    g.filter = "blur(34px)"; g.globalAlpha = 0.7; g.drawImage(s.off, 0, 0, 1080, 1920);
    g.filter = "blur(7px)"; g.globalAlpha = 0.8; g.drawImage(s.off, 0, 0, 1080, 1920);
    g.restore(); g.filter = "none"; g.globalAlpha = 1;
  },
});
