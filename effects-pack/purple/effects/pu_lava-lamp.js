// Lava Lamp: glossy metaball blobs swell, rise and merge on the backdrop behind him (computed field, per-pixel shading).
FX.def("pu_lava-lamp", {
  name: "Lava Lamp", cat: "decor",
  desc: "Glossy lilac and pearl wax blobs swell up from the floor seam, drift upward and melt into each other on the backdrop behind him, one warm saffron blob mixing through like a real lava lamp.",
  use: "Chill, mood and 'vibe' moments, music or night-time beats, or any slow, dreamy line.",
  needs: ["cut"],
  pre: 0.02, post: 0.12,
  sfx: [["pv-pad", 0.0, -18], ["bubble", 0.12, -22, -0.4], ["bubble", 0.36, -23, 0.4], ["pv-glow", 0.5, -21], ["bubble", 0.7, -24, -0.2], ["pv-reverse", 0.96, -21]],
  setup(L) {
    const SW = 360, SH = 640;
    const cv = document.createElement("canvas"); cv.width = SW; cv.height = SH;
    const g = cv.getContext("2d");
    const img = g.createImageData(SW, SH);
    const field = new Float32Array(SW * SH), wr = new Float32Array(SW * SH), wg = new Float32Array(SW * SH), wb = new Float32Array(SW * SH);
    const r = rng(7707);
    // blobs: [x, startY, rise px/s, radius, colour index, wobble phase]
    const B = [
      [190, 1480, 420, 92, 0], [250, 1640, 520, 70, 1], [140, 1250, 300, 64, 0], [230, 980, 240, 58, 1], [175, 760, 200, 48, 0],
      [880, 1520, 470, 98, 2], [820, 1700, 560, 66, 0], [930, 1180, 330, 70, 1], [860, 900, 260, 54, 0], [905, 640, 180, 44, 1],
      [540, 1350, 380, 120, 0], [470, 1000, 300, 86, 1], [620, 760, 260, 78, 0],
    ].map(b => [...b, r() * 6.28]);
    return { cv, g, img, field, wr, wg, wb, B, SW, SH };
  },
  frame(k, L, s) {
    L.cut(true);
    const lt = k.lt, { SW, SH, B, field, wr, wg, wb, img } = s, sc = 1080 / SW;
    const ein = oCubic(clamp(lt / 0.4)), ex = k.out(0.24, iCubic);
    const grow = ein * (1 - ex);
    // colours: lilac, pearl-lilac, saffron
    const COL = [[185, 168, 242], [214, 204, 245], [255, 181, 71]];
    const bl = B.map(([x, y0, v, rad, ci, ph], i) => {
      const st = clamp((lt - i * 0.018) / 0.5);
      const R = rad * (0.25 + 0.75 * oBack(st, 1.2)) * grow * (1 + 0.08 * Math.sin(lt * 4 + ph));
      const y = y0 - v * (lt + 0.15) * 0.9;
      const xx = x + 26 * Math.sin(lt * 2.4 + ph) ;
      return [xx / sc, y / sc, (R / sc) ** 2, COL[ci]];
    });
    field.fill(0); wr.fill(0); wg.fill(0); wb.fill(0);
    for (const [bx, by, r2, c] of bl) {
      if (r2 <= 0.01) continue;
      const rr = Math.sqrt(r2) * 3.2, tail = r2 / (rr * rr);
      const x0 = Math.max(0, Math.floor(bx - rr)), x1 = Math.min(SW - 1, Math.ceil(bx + rr));
      const y0 = Math.max(0, Math.floor(by - rr)), y1 = Math.min(SH - 1, Math.ceil(by + rr));
      for (let y = y0; y <= y1; y++) { const dy = y - by; let o = y * SW + x0;
        for (let x = x0; x <= x1; x++, o++) { const dx = x - bx; const f = r2 / (dx * dx + dy * dy + 1) - tail; if (f <= 0) continue;
          field[o] += f; wr[o] += f * c[0]; wg[o] += f * c[1]; wb[o] += f * c[2]; } }
    }
    const d = img.data;
    for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) {
      const o = y * SW + x, v = field[o], p = o * 4;
      if (v < 0.55) { d[p + 3] = 0; continue; }
      // edge: smooth threshold at 1.0 + soft outer glow
      const a = clamp((v - 0.97) / 0.06), glow = clamp((v - 0.55) / 0.4) * 0.16;
      // pseudo normal from field gradient -> top-left light
      const gx = (field[o + 1] || v) - (field[o - 1] || v), gy = (field[o + SW] || v) - (field[o - SW] || v);
      const gl = Math.sqrt(gx * gx + gy * gy) + 1e-6;
      const rim = clamp(1 - (v - 1) / 0.9);                // 1 at edge, 0 deep inside
      const light = clamp(0.5 + 0.5 * ((gx + gy) / gl) * 0.75) * rim;
      const cr = wr[o] / v, cg = wg[o] / v, cbb = wb[o] / v;
      // body: colour darkened at the rim (thickness), pearl specular on the lit side
      const lam = ((gx + gy) / gl) * Math.min(1, rim * 1.4);
      const dark = 0.8 + 0.3 * lam - 0.12 * rim * rim;
      const spec = Math.pow(light, 8) * 1.1;
      d[p] = Math.min(255, cr * dark + spec * 255);
      d[p + 1] = Math.min(255, cg * dark + spec * 250);
      d[p + 2] = Math.min(255, cbb * dark + spec * 255);
      d[p + 3] = Math.round(255 * Math.max(a * 0.94, glow));
    }
    s.g.putImageData(img, 0, 0);
    const c = L.cb;
    c.save();
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high";
    // soft studio glow behind the wax
    c.filter = "blur(30px)"; c.globalAlpha = 0.32; c.drawImage(s.cv, 0, 0, 1080, 1920);
    c.filter = "none"; c.globalAlpha = 1; c.drawImage(s.cv, 0, 0, 1080, 1920);
    c.restore();
  },
});
