// Caustics: rippling pool-light caustics play over the wall, the floor and him, as if the studio sat beside a sunlit pool.
FX.def("rd_caustics", {
  name: "Caustics", cat: "decor",
  desc: "The studio dims and a web of rippling pool-light caustics washes across the crimson wall, the floor and over him, warm champagne light dancing like sun through water.",
  use: "Summer, holiday, dreamy or calm moments: instantly gives the shot a sunlit, poolside, luxury-hotel mood.",
  needs: ["cut"],
  params: { scale: 2.3, speed: 1.5 },
  pre: 0.04, post: 0.12,
  sfx: [["pv-pad", 0.0, -19], ["pv-shimmer", 0.06, -20], ["bubble", 0.3, -27, -0.3], ["pv-glow", 0.5, -24, 0.3]],
  setup(L) {
    const RW = 360, RH = 640;
    const off = document.createElement("canvas"); off.width = RW; off.height = RH;
    const og = off.getContext("2d"), img = og.createImageData(RW, RH);
    const back = el("canvas", "", L.IB); back.width = 1080; back.height = 1920; back.style.mixBlendMode = "screen";
    const front = el("canvas", "", L.IF); front.width = 1080; front.height = 1920; front.style.mixBlendMode = "soft-light";
    return { RW, RH, off, og, img, back, front, bg: back.getContext("2d"), fg: front.getContext("2d") };
  },
  frame(k, L, s) {
    const P = this.params, { RW, RH, img } = s, d = img.data;
    const ea = k.env(0.3, 0.22, ioSine, ioCubic);
    const time = 0.7 + k.lt * P.speed;
    const TAU = Math.PI * 2, inten = 0.005;
    for (let y = 0; y < RH; y++) {
      // floor (below the seam) gets a flatter, stretched pattern: light lying on a plane
      const fy = y * 3;
      const floor = fy > 1560 ? clamp((fy - 1560) / 80) : 0;
      for (let x = 0; x < RW; x++) {
        let ux = (x / RW) * P.scale * 1.0, uy = (y / RW) * P.scale * (1 - 0.35 * floor);
        let px = ((ux * TAU) % TAU) - 250, py = ((uy * TAU) % TAU) - 250, ix = px, iy = py, c = 1;
        for (let n = 0; n < 4; n++) {
          const t = time * (1 - 3.5 / (n + 1));
          const nx = px + Math.cos(t - ix) + Math.sin(t + iy), ny = py + Math.sin(t - iy) + Math.cos(t + ix);
          ix = nx; iy = ny;
          c += 1 / Math.hypot(px / (Math.sin(ix + t) / inten), py / (Math.cos(iy + t) / inten));
        }
        c /= 4; c = 1.17 - Math.pow(c, 1.4);
        let v = Math.pow(Math.abs(c), 16);
        // light pool: stronger top-centre, fading to the edges
        const dx = (x / RW - 0.5), dy = (y / RH - 0.38);
        const pool = clamp(1.1 - (dx * dx * 2.6 + dy * dy * 3.6)) * (1 - 0.45 * floor);
        v = clamp(v * pool * 2.4);
        const o = (y * RW + x) * 4;
        d[o] = 250; d[o + 1] = 236; d[o + 2] = 210; d[o + 3] = v * 255;
      }
    }
    s.og.putImageData(img, 0, 0);
    // behind him: soft + crisp passes for a believable light web
    const g = s.bg;
    g.clearRect(0, 0, 1080, 1920);
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high";
    g.globalAlpha = 0.5 * ea; g.filter = "blur(18px)"; g.drawImage(s.off, 0, 0, 1080, 1920);
    g.globalAlpha = 1 * ea; g.filter = "blur(0.8px)"; g.drawImage(s.off, 0, 0, 1080, 1920);
    g.filter = "none"; g.globalAlpha = 1;
    // over him: the same light, softer, so it wraps across the tee and skin
    const f = s.fg;
    f.clearRect(0, 0, 1080, 1920);
    f.globalAlpha = 1 * ea; f.filter = "blur(1.5px)"; f.drawImage(s.off, 0, 0, 1080, 1920);
    f.filter = "none"; f.globalAlpha = 1;
    // the room dims and warms so the light reads
    L.cut(true);
    L.video({ filter: `brightness(${(1 - 0.24 * ea).toFixed(3)}) saturate(${(1 - 0.06 * ea).toFixed(3)})` });
    // a gentle bob, as if seen through moving water
    L.cam({ s: 1 + 0.02 * ea, y: Math.sin(k.lt * 4.2) * 3 * ea, ox: 540, oy: 960 });
  },
});
