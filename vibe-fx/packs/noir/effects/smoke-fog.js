// Smoke & Fog: layered volumetric fog rolls across the concrete floor and behind him, with a soft light shaft cutting through.
FX.def("smoke-fog", {
  name: "Smoke & Fog", cat: "decor",
  desc: "Layers of soft volumetric fog rise from the floor and drift at different speeds behind and in front of the speaker, swallowing their legs, while a faint light shaft cuts through the haze: a moody stage-smoke look.",
  use: "Mood shifts, mystery or 'enter the scene' moments, or to add atmosphere to a plain room.",
  needs: ["cut"],
  pre: 0.02, post: 0.1,
  sfx: [["pv-pad", 0.0, -15], ["pv-whoosh", 0.04, -24, -0.6], ["pv-glow", 0.36, -24, 0.3]],
  setup(L) {
    // periodic (in x) value-noise fBm baked into small RGBA tiles; the vertical falloff is baked into alpha
    const hash = (i, j, s) => { let h = (i * 374761393 + j * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
    const sm = (t) => t * t * (3 - 2 * t);
    const vn = (x, y, P, s) => { const xi = Math.floor(x), yi = Math.floor(y), fx_ = sm(x - xi), fy = sm(y - yi);
      const a = hash(((xi % P) + P) % P, yi, s), b = hash((((xi + 1) % P) + P) % P, yi, s), c = hash(((xi % P) + P) % P, yi + 1, s), d = hash((((xi + 1) % P) + P) % P, yi + 1, s);
      return lerp(lerp(a, b, fx_), lerp(c, d, fx_), fy); };
    const tile = (w, h, seed, base, prof, gamma) => {
      const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
      const g = cv.getContext("2d"), im = g.createImageData(w, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        let v = 0, amp = 0.55, f = base, tot = 0;
        for (let o = 0; o < 5; o++) { const P = Math.round(f);
          v += amp * vn(x / w * P, y / h * P * (h / w) * 2.2, P, seed + o * 31); tot += amp; amp *= 0.5; f *= 2; }
        v = clamp((v / tot - 0.36) / 0.4);
        const a = Math.pow(v, gamma) * prof(y / h);
        const i = (y * w + x) * 4; im.data[i] = 214; im.data[i + 1] = 216; im.data[i + 2] = 214; im.data[i + 3] = Math.round(255 * clamp(a));
      }
      g.putImageData(im, 0, 0); return cv;
    };
    const bell = (c, wdt) => (t) => Math.exp(-Math.pow((t - c) / wdt, 2));
    return {
      back: tile(384, 160, 11, 4, (t) => bell(0.62, 0.34)(t) * 0.9, 1.7),      // haze band behind him, around the horizon
      mid: tile(320, 140, 23, 3, (t) => bell(0.7, 0.3)(t), 1.5),               // thicker rolls on the back floor
      front: tile(320, 150, 47, 3, (t) => clamp(t * 1.6) * bell(0.78, 0.36)(t), 1.35), // low floor fog in front of his legs
    };
  },
  frame(k, L, s) {
    L.cut(true);
    const lt = k.lt;
    const ein = k.inn(0.42, oCubic), eout = k.out(0.24, iCubic);
    const amt = ein * (1 - eout);
    if (amt <= 0.001) return;
    const rise = (1 - ein) * 140 - eout * 60;
    const breathe = 0.92 + 0.08 * Math.sin(lt * 4.1);
    const layer = (c, img, y, h, speed, alpha) => {
      const w = 2160, off = ((lt * speed) % w + w) % w;
      c.save(); c.globalAlpha = clamp(alpha * amt); c.imageSmoothingQuality = "high";
      c.drawImage(img, -off, y + rise, w, h); c.drawImage(img, -off + w, y + rise, w, h);
      c.restore();
    };
    // grade: a touch of atmosphere (lifted blacks), not a colour filter
    L.video({ filter: `contrast(${(1 - 0.08 * amt).toFixed(3)}) brightness(${(1 - 0.06 * amt).toFixed(3)})` });
    // behind him: light shaft + haze + rolling floor fog
    const c = L.cb;
    c.save();
    c.globalAlpha = 0.16 * amt * breathe;
    c.globalCompositeOperation = "screen";
    const g = c.createLinearGradient(80, 380, 600, 1500);
    g.addColorStop(0, "rgba(242,237,227,.0)"); g.addColorStop(0.25, "rgba(242,237,227,.55)"); g.addColorStop(1, "rgba(242,237,227,0)");
    c.fillStyle = g; c.filter = "blur(36px)";
    c.beginPath(); c.moveTo(60, 360); c.lineTo(300, 360); c.lineTo(860, 1500); c.lineTo(330, 1500); c.closePath(); c.fill();
    c.restore();
    layer(c, s.back, 560 - lt * 24, 900, 60, 0.7 * breathe);
    layer(c, s.mid, 960 - lt * 16, 760, -110, 0.75);
    // in front of him: low fog over legs and floor
    const f = L.cf;
    layer(f, s.front, 1180 - lt * 20, 860, 170, 0.85);
    layer(f, s.mid, 1380 - lt * 12, 640, -90, 0.6);
  },
});
