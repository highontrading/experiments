// Pin Art: the frame becomes a steel pin-art toy; he and the chair push up through the grid as a wave of pins rises from the
// bottom, their heads catching the light in his exact shape (face and folds included), then the pins drop and the video returns.
FX.def("sc_pin-art", {
  name: "Pin Art", cat: "person",
  desc: "The shot turns into a steel pin-art toy and he pushes up through it: rows of shaded pins rise from the bottom in his and the chair's exact shape, catching a passing light, before they sink back and the video returns.",
  use: "Playful reveals, tactile 'impression' moments, toys and design content, or a striking way to reintroduce the speaker.",
  needs: ["cut"],
  params: { pitch: 15 },
  pre: 0.0, post: 0.1,
  sfx: [["pv-glass", 0.0, -19, 0], ["pv-riser", 0.1, -22, 0], ["pv-typing", 0.16, -18, 0], ["pv-thump", 0.5, -15, 0], ["pv-shimmer", 0.6, -22, 0], ["pv-reverse", 0.86, -19, 0]],
  setup(L) {
    const P = this.params, S = P.pitch;
    const cv = el("canvas", "", L.OV); cv.width = 1080; cv.height = 1920;
    cv.style.cssText = "position:absolute;left:0;top:0;";
    const cols = Math.ceil(1080 / S) + 2, rows = Math.ceil(1920 / (S * 0.866)) + 2;
    // pin head sprites: 10 light levels
    const R = 7;
    const sprites = [...Array(10)].map((_, i) => { const c = document.createElement("canvas"); c.width = c.height = 2 * R + 4;
      const g = c.getContext("2d"), l = i / 9;
      const gr = g.createRadialGradient(R + 2 - R * 0.35, R + 2 - R * 0.4, 0.5, R + 2, R + 2, R);
      const hi = Math.round(150 + 105 * l), mid = Math.round(105 + 95 * l), lo = Math.round(55 + 60 * l);
      gr.addColorStop(0, `rgb(${hi},${hi + 2},${hi + 4})`); gr.addColorStop(0.45, `rgb(${mid},${mid + 8},${mid + 14})`); gr.addColorStop(1, `rgb(${lo},${lo + 8},${lo + 14})`);
      g.fillStyle = gr; g.beginPath(); g.arc(R + 2, R + 2, R, 0, 7); g.fill();
      g.strokeStyle = "rgba(20,28,36,.35)"; g.lineWidth = 0.8; g.stroke(); return c; });
    const st = { cv, ctx: cv.getContext("2d"), S, cols, rows, sprites, R, hgt: null, imgs: null, f: -1 };
    return st;
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const f = clamp(Math.floor((k.t0 + 0.3) * 24), 0, 357);
    if (s.f !== f) {   // load the capture frame's mask + colour once
      s.f = f; s.hgt = null;
      const m = new Image(), c = new Image(); m.src = L.maskUrl(f); c.src = L.srcUrl(f); s.imgs = [m, c];
    }
    L.need(L.maskUrl(f)); L.need(L.srcUrl(f));
    const build = () => {
      const [m, c] = s.imgs; if (!m.complete || !c.complete || !m.naturalWidth || !c.naturalWidth) return false;
      const o = document.createElement("canvas"); o.width = s.cols; o.height = s.rows; const g = o.getContext("2d");
      g.imageSmoothingQuality = "high";
      g.drawImage(m, 0, 0, 1080, 1920, -0.5, -0.5, 1080 / s.S, 1920 / (s.S * 0.866)); const md = g.getImageData(0, 0, s.cols, s.rows).data;
      g.clearRect(0, 0, s.cols, s.rows);
      g.drawImage(c, 0, 0, 1080, 1920, -0.5, -0.5, 1080 / s.S, 1920 / (s.S * 0.866)); const cd = g.getImageData(0, 0, s.cols, s.rows).data;
      s.hgt = new Float32Array(s.cols * s.rows); s.lum = new Float32Array(s.cols * s.rows);
      for (let i = 0; i < s.cols * s.rows; i++) { const a = md[i * 4] / 255, lu = (cd[i * 4] * 0.3 + cd[i * 4 + 1] * 0.59 + cd[i * 4 + 2] * 0.11) / 255;
        s.hgt[i] = a * (0.4 + 0.6 * lu); s.lum[i] = lu; }
      return true;
    };
    const draw = () => {
      const g = s.ctx; g.clearRect(0, 0, 1080, 1920);
      const fin = oCubic(clamp(lt / 0.14)), fout = clamp((lt - (d - 0.14)) / 0.14);
      s.cv.style.opacity = (fin * (1 - ioCubic(fout))).toFixed(3);
      if (fin <= 0) return;
      // steel plate
      const bg = g.createLinearGradient(0, 0, 1080, 1920); bg.addColorStop(0, "#B9C6CD"); bg.addColorStop(1, "#8696A0");
      g.fillStyle = bg; g.fillRect(0, 0, 1080, 1920);
      const sweep = lerp(-400, 1500, ioCubic(clamp((lt - 0.5) / 0.45)));
      const drop = ioCubic(clamp((lt - (d - 0.32)) / 0.2));
      const S = s.S, R = s.R;
      for (let r = 0; r < s.rows; r++) {
        const y = r * S * 0.866, wave = clamp((lt - 0.12 - (1 - y / 1920) * 0.3) / 0.22);
        const rise = wave <= 0 ? 0 : spring(wave * 0.22 * 2.2, 0.5, 9);
        for (let c = 0; c < s.cols; c++) {
          const x = c * S + (r % 2 ? S / 2 : 0);
          const h0 = s.hgt ? s.hgt[r * s.cols + c] : 0;
          const h = h0 * rise * (1 - drop);
          const hl = s.hgt ? (s.hgt[r * s.cols + Math.max(0, c - 1)] - s.hgt[r * s.cols + Math.min(s.cols - 1, c + 1)]) + (s.hgt[Math.max(0, r - 1) * s.cols + c] - s.hgt[Math.min(s.rows - 1, r + 1) * s.cols + c]) : 0;
          const lightBand = Math.exp(-(((x + y * 0.4) - sweep) ** 2) / 30000) * 0.35 * h;
          const lvl = clamp(0.42 + h * 0.4 + hl * 1.6 * rise * (1 - drop) + lightBand - (x / 1080) * 0.14, 0, 0.999);
          const sc = 1 + h * 0.45;
          if (h > 0.03) { g.fillStyle = `rgba(18,26,34,${(0.28 * h).toFixed(3)})`; g.beginPath(); g.arc(x + h * 9, y + h * 12, R * sc * 0.95, 0, 7); g.fill(); }
          const sz = (2 * R + 4) * sc;
          g.drawImage(s.sprites[Math.floor(lvl * 10)], x - h * 5 - sz / 2, y - h * 7 - sz / 2, sz, sz);
        }
      }
      // keep the HUD legible: a soft light wash over the top band
      const tb = g.createLinearGradient(0, 0, 0, 440); tb.addColorStop(0, "rgba(222,230,234,.92)"); tb.addColorStop(0.82, "rgba(222,230,234,.86)"); tb.addColorStop(1, "rgba(222,230,234,0)");
      g.fillStyle = tb; g.fillRect(0, 0, 1080, 440);
      // walnut toy frame
      g.lineWidth = 28; g.strokeStyle = "#5E3720"; g.strokeRect(14, 14, 1052, 1892);
      g.lineWidth = 2; g.strokeStyle = "rgba(255,214,176,.35)"; g.strokeRect(2, 2, 1076, 1916); g.strokeStyle = "rgba(20,10,4,.45)"; g.strokeRect(28, 28, 1024, 1864);
      // vignette for depth
      const vg = g.createRadialGradient(540, 900, 300, 540, 900, 1200); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(20,28,36,.22)");
      g.fillStyle = vg; g.fillRect(0, 0, 1080, 1920);
    };
    if (!s.hgt && !build()) {
      Promise.all(s.imgs.map(im => im.decode().catch(() => {}))).then(() => { if (build()) draw(); });
    }
    draw();
    if (lt > 0.1 && lt < d - 0.05) L.wm(true);
  },
});
