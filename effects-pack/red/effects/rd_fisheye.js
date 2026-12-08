// Fisheye: the shot is pushed through a barrel lens: the centre swells toward camera, the edges bend away into a
// dark lens falloff, a focal-length readout rolls 35 -> 8 mm, then the glass relaxes back to a flat frame.
FX.def("rd_fisheye", {
  name: "Fisheye", cat: "camera",
  desc: "The shot is pushed through a barrel lens: his face and chest swell toward camera, the room curves away into a dark lens falloff while a focal readout rolls from 35 to 8 mm, then the glass relaxes back flat.",
  use: "Skate-video energy, comedic close-ups, 'in your face' lines and playful emphasis on the speaker.",
  needs: ["head"],
  params: { amount: 0.36 },
  pre: 0.0, post: 0.06,
  sfx: [["pv-whip", 0.0, -17], ["zoom", 0.02, -22], ["pv-thump", 0.12, -15], ["pv-tick2", 0.3, -24], ["pv-reverse", 0.74, -20], ["pv-glass", 1.06, -24]],
  setup(L) {
    const back = el("div", "abs", L.OV);
    back.style.cssText = "inset:0;background:#120306;";
    const cv = el("canvas", "", L.OV); cv.width = 1080; cv.height = 1920;
    const lens = el("div", "abs", L.OV);
    lens.style.cssText = "inset:0;";
    const read = el("div", "abs", L.OV);
    read.style.cssText = "left:72px;top:1468px;font:500 22px/1.7 var(--mono);letter-spacing:.24em;text-transform:uppercase;color:var(--ivory);white-space:nowrap;";
    read.innerHTML = `<div style="width:56px;height:1px;background:var(--ivory);margin-bottom:18px"></div><span class="mm">35 MM</span><br><span style="color:var(--muted)">Barrel lens</span>`;
    const src = document.createElement("canvas"); src.width = 1080; src.height = 1920;
    const sctx = src.getContext("2d", { willReadFrequently: true });
    const ctx = cv.getContext("2d");
    return { back, cv, ctx, src, sctx, out: ctx.createImageData(1080, 1920), lens, read, mm: read.querySelector(".mm"), imgs: {} };
  },
  frame(k, L, s) {
    const lt = k.lt, A = this.params.amount;
    // bulge: fast swell with a little overshoot, a breath, then relax back to flat exactly at t1
    const up = spring(lt, 0.55, 13);
    const rel = ioCubic(clamp((lt - 0.74) / (k.d - 0.74)));
    const a = lt >= k.d ? 0 : A * clamp(up, 0, 1.25) * (1 + 0.05 * Math.sin(lt * 9)) * (1 - rel);
    const on = a > 0.0008;
    [s.back, s.cv, s.lens].forEach(e => vis(e, on));
    // focal readout
    const mm = Math.round(35 - 27 * clamp(a / A));
    s.mm.textContent = `${String(mm).padStart(2, "0")} MM`;
    const ra = k.env(0.25, 0.2, oExpo);
    fx(s.read, ra, 0, `translateY(${((1 - ra) * 20).toFixed(1)}px)`);
    if (!on) return;
    const cx = k.head[0], cy = k.head[3] + 10, RN = 1060;
    s.lens.style.background = `radial-gradient(${(760 - 90 * a / A).toFixed(0)}px ${(1180 - 140 * a / A).toFixed(0)}px at ${cx}px ${cy.toFixed(0)}px, rgba(18,3,6,0) 62%, rgba(18,3,6,${(0.75 * a / A).toFixed(3)}) 100%)`;
    // warp the current footage frame on the CPU (bilinear), drawn as soon as the frame is decoded
    const url = L.srcUrl(k.ft); L.need(url);
    let img = s.imgs[url];
    if (!img) { img = new Image(); img.src = url; s.imgs[url] = img; }
    const draw = () => {
      s.sctx.drawImage(img, 0, 0, 1080, 1920);
      const S = s.sctx.getImageData(0, 0, 1080, 1920).data, O = s.out.data;
      const k2 = a / (RN * RN);
      for (let y = 0; y < 1920; y++) {
        const dy = y - cy, dy2 = dy * dy;
        let o = y * 4320;
        for (let x = 0; x < 1080; x++, o += 4) {
          const dx = x - cx, g = 1 - a + k2 * (dx * dx + dy2);
          let sx = cx + dx * g, sy = cy + dy * g, w = 1;
          if (sx < 0 || sy < 0 || sx > 1078.999 || sy > 1918.999) {   // outside the plate: soft optical falloff, not a hard edge
            const ov = Math.max(-sx, sx - 1078.999, -sy, sy - 1918.999);
            w = Math.max(0, 1 - ov / 70); w *= w;
            sx = Math.min(1078.999, Math.max(0, sx)); sy = Math.min(1918.999, Math.max(0, sy));
          }
          const x0 = sx | 0, y0 = sy | 0, fx1 = sx - x0, fy1 = sy - y0;
          const i00 = (y0 * 1080 + x0) * 4, i10 = i00 + 4, i01 = i00 + 4320, i11 = i01 + 4;
          const w00 = (1 - fx1) * (1 - fy1), w10 = fx1 * (1 - fy1), w01 = (1 - fx1) * fy1, w11 = fx1 * fy1;
          O[o] = (S[i00] * w00 + S[i10] * w10 + S[i01] * w01 + S[i11] * w11) * w + 18 * (1 - w);
          O[o + 1] = (S[i00 + 1] * w00 + S[i10 + 1] * w10 + S[i01 + 1] * w01 + S[i11 + 1] * w11) * w + 3 * (1 - w);
          O[o + 2] = (S[i00 + 2] * w00 + S[i10 + 2] * w10 + S[i01 + 2] * w01 + S[i11 + 2] * w11) * w + 6 * (1 - w);
          O[o + 3] = 255;
        }
      }
      s.ctx.putImageData(s.out, 0, 0);
    };
    if (img.complete && img.naturalWidth) draw(); else img.decode().then(draw).catch(() => {});
  },
});
