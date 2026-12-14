// Bayer Dither: he and the chair dissolve (through the Bayer matrix itself) into a 1-bit ordered-dither print in
// graphite on paper white, the dot pitch refines in steps, then the pattern dissolves back to video.
FX.def("sc_bayer-dither", {
  name: "Bayer Dither", cat: "person",
  desc: "He and the walnut chair dissolve through an 8x8 Bayer pattern into a crisp 1-bit print in graphite on paper white, the dot pitch refining in three steps like a printer warming up, then the pattern dissolves back to video.",
  use: "Retro-tech, print, zine or 'lo-fi' moments, music and design reels, or a stylish beat to reset attention.",
  needs: ["cut"],
  params: { steps: "7 5 3" },
  pre: 0.0, post: 0.08,
  sfx: [["glitch", 0.0, -24, 0], ["pv-tick2", 0.02, -18, 0], ["pv-tick", 0.38, -19, 0], ["pv-tick2", 0.6, -18, 0], ["pv-shimmer", 0.64, -24, 0], ["pv-reverse", 0.9, -20, 0]],
  setup(L) {
    const sm = document.createElement("canvas"), smx = sm.getContext("2d", { willReadFrequently: true });
    const out = document.createElement("canvas"), outx = out.getContext("2d");
    const B = [[0, 32, 8, 40, 2, 34, 10, 42], [48, 16, 56, 24, 50, 18, 58, 26], [12, 44, 4, 36, 14, 46, 6, 38], [60, 28, 52, 20, 62, 30, 54, 22],
      [3, 35, 11, 43, 1, 33, 9, 41], [51, 19, 59, 27, 49, 17, 57, 25], [15, 47, 7, 39, 13, 45, 5, 37], [63, 31, 55, 23, 61, 29, 53, 21]];
    const cap = el("div", "abs", L.OV);
    cap.style.cssText = "left:72px;top:392px;";
    cap.innerHTML = `<div style="display:flex;align-items:center;gap:12px;font:500 21px var(--mono);letter-spacing:.2em;color:rgba(18,24,32,.78)"><span class="dot"></span>ORDERED DITHER · 8×8</div>
      <div style="display:flex;align-items:baseline;gap:16px;margin-top:10px"><div class="serif" style="font-size:76px;line-height:1;color:var(--ink)">1-bit <i>print</i></div>
      <div class="pt" style="font:500 21px var(--mono);letter-spacing:.14em;color:rgba(18,24,32,.7);font-variant-numeric:tabular-nums">7 PX</div></div>`;
    return { sm, smx, out, outx, B, imgs: new Map(), cap, pt: cap.querySelector(".pt") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    // dissolve amount through the matrix: in 0..0.22, out over the last 0.24
    const m = Math.min(oCubic(clamp(lt / 0.22)), 1 - ioCubic(clamp((lt - (d - 0.26)) / 0.24)));
    const cell = lt < 0.38 ? 7 : lt < 0.6 ? 5 : 3;
    const ca = k.env(0.2, 0.18, oExpo);
    fx(s.cap, ca, (1 - ca) * 6, `translateY(${((1 - ca) * 16).toFixed(1)}px)`);
    txt(s.pt, `${cell} PX`);
    if (m <= 0.001) return;
    const url = L.cutUrl(k.ft); L.need(url);
    let im = s.imgs.get(url);
    if (!im) { im = new Image(); im.src = url; s.imgs.set(url, im); if (s.imgs.size > 6) s.imgs.delete(s.imgs.keys().next().value); }
    const F = k.F; s.tok = F;
    const draw = () => {
      if (s.tok !== F) return;
      // work only on the person's bounding area (with margin)
      const bd = k.body || [100, 480, 880, 1660];
      const X0 = Math.max(0, Math.min(100, bd[0] - 60)), Y0 = Math.max(0, Math.min(480, bd[1] - 60));
      const X1 = Math.min(1080, Math.max(880, bd[2] + 60)), Y1 = Math.min(1920, Math.max(1660, bd[3] + 60));
      const w = Math.ceil((X1 - X0) / cell), h = Math.ceil((Y1 - Y0) / cell);
      s.sm.width = w; s.sm.height = h; s.out.width = w; s.out.height = h;
      s.smx.imageSmoothingEnabled = true; s.smx.imageSmoothingQuality = "high";
      s.smx.drawImage(im, X0, Y0, X1 - X0, Y1 - Y0, 0, 0, w, h);
      const src = s.smx.getImageData(0, 0, w, h), dd = src.data;
      const o = s.outx.createImageData(w, h), od = o.data;
      const thr = m * 64;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4; if (dd[i + 3] < 110) continue;
        const bv = s.B[y & 7][x & 7];
        if (bv >= thr) continue;                        // not yet dissolved in: video shows through
        let l = (dd[i] * 0.3 + dd[i + 1] * 0.59 + dd[i + 2] * 0.11) / 255;
        l = clamp((l - 0.5) * 1.35 + 0.56);              // a little contrast so the tee stays paper and the sandals graphite
        const on = l * 64 > bv + 0.5;
        if (on) { od[i] = 245; od[i + 1] = 247; od[i + 2] = 246; } else { od[i] = 27; od[i + 1] = 35; od[i + 2] = 44; }
        od[i + 3] = 255;
      }
      s.outx.putImageData(o, 0, 0);
      const c = L.cf; c.save(); c.imageSmoothingEnabled = false;
      c.drawImage(s.out, 0, 0, w, h, X0, Y0, w * cell, h * cell);
      c.restore();
    };
    if (im.complete && im.naturalWidth) draw(); else im.decode().then(draw).catch(() => {});
  },
});
