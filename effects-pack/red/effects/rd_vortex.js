// Vortex: a true per-pixel twirl. The shot winds into a whirlpool around his chest (strongest at the centre, fading to
// nothing at the edges), keeps turning, then unwinds with a small counter-swing back to the clean frame.
// The warp is computed on a canvas from the raw footage frame; the decode/draw promise is registered with the runtime's
// loader so the screenshot waits for it (keeps the effect a pure function of time).
FX.def("rd_vortex", {
  name: "Vortex", cat: "frame",
  desc: "The whole shot winds into a whirlpool around his chest, strongest at the centre and still at the edges, keeps turning for a beat, then unwinds with a small counter-swing back to the clean frame.",
  use: "Hypnotic transitions, 'down the rabbit hole' moments, dizzy or mind-bending beats, and closers that should spin out.",
  needs: [],
  params: { turns: 0.6, center: [540, 820], radius: 1250 },
  pre: 0.0, post: 0.06,
  sfx: [["pv-riser", 0.0, -19], ["pv-whoosh", 0.05, -16, -0.3], ["pv-pad", 0.3, -21], ["pv-reverse", 0.88, -18, 0.3], ["pv-thump", 1.42, -15]],
  setup(L) {
    const cv = el("canvas", "", L.OV); cv.width = 1080; cv.height = 1920;
    const shade = el("div", "abs", L.OV);
    shade.style.cssText = `inset:0;background:radial-gradient(48% 30% at ${this.params.center[0] / 10.8}% ${this.params.center[1] / 19.2}%, rgba(20,0,4,.42), rgba(20,0,4,0) 100%);`;
    const tag = el("div", "abs", L.OV);
    tag.style.cssText = "left:72px;top:1452px;font:500 22px/1.7 var(--mono);letter-spacing:.24em;color:var(--ivory);text-transform:uppercase;white-space:nowrap;";
    tag.innerHTML = `<div style="width:56px;height:1px;background:var(--champagne);margin-bottom:18px"></div>Twist <span class="v">0°</span><br><span style="color:var(--muted)">Centre · Fig. 10</span>`;
    const src = document.createElement("canvas"); src.width = 1080; src.height = 1920;
    return { cv, ctx: cv.getContext("2d"), src, sctx: src.getContext("2d", { willReadFrequently: true }), shade, tag, tv: tag.querySelector(".v") };
  },
  frame(k, L, s) {
    const P = this.params, lt = k.lt, AM = P.turns * Math.PI * 2;
    // twist amount over time: wind up, keep turning, unwind with a counter-swing, exactly zero before t1
    const up = ioCubic(clamp(lt / 0.55));
    const hold = 0.18 * ioSine(clamp((lt - 0.55) / 0.4));
    const u2 = clamp((lt - 0.95) / 0.5);
    let A = AM * (up + hold);
    if (u2 > 0) A = AM * 1.18 * (1 - ioCubic(u2)) - AM * 0.12 * Math.sin(Math.PI * u2) * (1 - u2 * 0.3);
    if (lt >= 1.45) A = 0;
    const str = Math.abs(A) / AM;
    const on = Math.abs(A) > 0.002;
    vis(s.cv, on);
    fx(s.shade, clamp(str), 0);
    s.tv.textContent = `${Math.round(A * 57.2958)}°`;
    const ta = Math.min(oExpo(clamp((lt - 0.12) / 0.3)), 1 - k.out(0.2, iCubic));
    fx(s.tag, ta, 0, `translateY(${((1 - ta) * 22).toFixed(1)}px)`);
    if (!on) return;
    const url = L.srcUrl(k.ft), key = `vortex:${k.F}:${A.toFixed(5)}`;
    const Z = 1 + 0.06 * clamp(str);
    const draw = () => {
      const W = 1080, H = 1920, cx = P.center[0], cy = P.center[1], R = P.radius;
      const sd = s.sctx.getImageData(0, 0, W, H).data, out = s.ctx.createImageData(W, H), od = out.data;
      for (let y = 0; y < H; y++) {
        const dy = y - cy;
        for (let x = 0; x < W; x++) {
          const dx = x - cx, r = Math.sqrt(dx * dx + dy * dy);
          let sx = x, sy = y;
          if (r < R) {
            const f = 1 - r / R, a = -A * f * f, ca = Math.cos(a), sa = Math.sin(a);
            const zz = 1 / (1 + (Z - 1) * f);
            sx = cx + (dx * ca - dy * sa) * zz; sy = cy + (dx * sa + dy * ca) * zz;
          }
          // bilinear sample (clamped)
          if (sx < 0) sx = 0; else if (sx > W - 1.001) sx = W - 1.001;
          if (sy < 0) sy = 0; else if (sy > H - 1.001) sy = H - 1.001;
          const x0 = sx | 0, y0 = sy | 0, fx1 = sx - x0, fy1 = sy - y0;
          const i00 = (y0 * W + x0) * 4, i10 = i00 + 4, i01 = i00 + W * 4, i11 = i01 + 4, o = (y * W + x) * 4;
          const w00 = (1 - fx1) * (1 - fy1), w10 = fx1 * (1 - fy1), w01 = (1 - fx1) * fy1, w11 = fx1 * fy1;
          od[o] = sd[i00] * w00 + sd[i10] * w10 + sd[i01] * w01 + sd[i11] * w11;
          od[o + 1] = sd[i00 + 1] * w00 + sd[i10 + 1] * w10 + sd[i01 + 1] * w01 + sd[i11 + 1] * w11;
          od[o + 2] = sd[i00 + 2] * w00 + sd[i10 + 2] * w10 + sd[i01 + 2] * w01 + sd[i11 + 2] * w11;
          od[o + 3] = 255;
        }
      }
      s.ctx.putImageData(out, 0, 0);
    };
    if (typeof loaded !== "undefined" && !loaded.has(key)) {
      const im = new Image(); im.src = url;
      loaded.set(key, im.decode().then(() => { s.sctx.drawImage(im, 0, 0, 1080, 1920); draw(); }).catch(e => console.error("vortex", e)));
    }
    L.need(key);
  },
});
