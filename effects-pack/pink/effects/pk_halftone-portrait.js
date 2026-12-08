// Halftone Portrait: an ink roller prints him as a two-plate halftone (rose + wine dots on cream stock); the screen
// refines from coarse to fine, then the printed sheet is pulled away to reveal the live shot.
FX.def("pk_halftone-portrait", {
  name: "Halftone Portrait", cat: "person",
  desc: "A print roller sweeps down and turns him into a two-plate halftone (wine dots over a rose plate on cream stock) with crop marks and a colour bar; the dot screen refines from coarse to fine, then the sheet is pulled away to the live shot.",
  use: "Editorial or magazine beats, 'in print', press and campaign moments: when the shot should feel like a page.",
  needs: ["cut"],
  params: { label: "BLUSH 02 · PLATE A" },
  pre: 0, post: 0.1,
  sfx: [["paper", 0.0, -16], ["pv-swipe", 0.02, -18], ["pv-tick", 0.42, -24, -0.2], ["pv-tick2", 0.62, -24, 0.2], ["pv-tick", 0.8, -24, 0], ["paper", 1.04, -15], ["pv-whoosh", 1.06, -20]],
  setup(L) {
    const wrap = el("div", "abs", L.IF); wrap.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const cv = el("canvas", "", wrap); cv.width = W; cv.height = H;
    // paper fibre texture (built once, deterministic)
    const tex = document.createElement("canvas"); tex.width = 540; tex.height = 960;
    const tg = tex.getContext("2d"), id = tg.createImageData(540, 960), r = rng(4417);
    for (let i = 0; i < id.data.length; i += 4) {
      const n = r(), v = n > 0.985 ? 0.75 : 0.93 + 0.07 * r();
      id.data[i] = 255 * v; id.data[i + 1] = 247 * v; id.data[i + 2] = 238 * v; id.data[i + 3] = 255;
    }
    tg.putImageData(id, 0, 0);
    // two tiny sampling canvases
    const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c.getContext("2d", { willReadFrequently: true }); };
    return { wrap, cv, g: cv.getContext("2d"), tex, sCut: mk(270, 480), sSrc: mk(135, 240), imgs: {}, tok: 0 };
  },
  frame(k, L, s) {
    const lt = k.lt, tok = ++s.tok;
    // roller edge (entry), sheet pull (exit)
    const wipe = oQuint(clamp(lt / 0.34));
    const edge = lerp(-40, 1960, wipe);
    const pull = k.out(0.22, iCubic);
    // dot pitch: coarse -> fine during the hold
    const pitch = lerp(26, 11, ioCubic(clamp((lt - 0.18) / 0.72)));
    s.wrap.style.transform = `translate(${(pull * 60).toFixed(1)}px,${(pull * 2100).toFixed(1)}px) rotate(${(pull * 7).toFixed(2)}deg)`;
    s.wrap.style.transformOrigin = "540px 1920px";
    s.wrap.style.filter = pull > 0.02 ? `drop-shadow(0 -30px 40px rgba(110,26,49,${(0.35 * Math.min(1, pull * 4)).toFixed(3)}))` : "none";
    if (pull >= 1) { s.g.clearRect(0, 0, W, H); return; }
    // the live shot dims slightly under the incoming sheet edge
    const getImg = (u) => {
      let o = s.imgs[u];
      if (!o) { const im = new Image(); im.src = u; o = s.imgs[u] = { im, p: im.decode().catch(() => {}) }; }
      if (!loaded.has(u)) loaded.set(u, o.p); else loaded.set(u, Promise.all([loaded.get(u), o.p]));
      L.need(u);
      return o;
    };
    const A = getImg(L.cutUrl(k.ft)), B = getImg(L.srcUrl(k.ft));
    const draw = () => {
      if (tok !== s.tok) return;
      const g = s.g;
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.filter = "none";
      g.clearRect(0, 0, W, H);
      g.save();
      g.beginPath(); g.rect(0, 0, W, Math.max(0, edge)); g.clip();
      // stock
      g.drawImage(s.tex, 0, 0, W, H);
      const vg = g.createRadialGradient(540, 820, 200, 540, 900, 1300);
      vg.addColorStop(0, "rgba(255,250,244,0)"); vg.addColorStop(1, "rgba(214,160,150,.22)");
      g.fillStyle = vg; g.fillRect(0, 0, W, H);
      // sample
      s.sCut.clearRect(0, 0, 270, 480); s.sCut.drawImage(A.im, 0, 0, 270, 480);
      s.sSrc.drawImage(B.im, 0, 0, 135, 240);
      const dc = s.sCut.getImageData(0, 0, 270, 480).data, ds = s.sSrc.getImageData(0, 0, 135, 240).data;
      const screen = (ang, p, ox, oy, sample, col) => {
        const ca = Math.cos(ang), sa = Math.sin(ang), R = 1300;
        g.fillStyle = col; g.beginPath();
        for (let v = -R; v <= R; v += p) for (let u = -R; u <= R; u += p) {
          const x = 540 + u * ca - v * sa + ox, y = 960 + u * sa + v * ca + oy;
          if (x < -10 || x > W + 10 || y < -10 || y > Math.min(H + 10, edge + 10)) continue;
          const d = sample(x, y); if (d <= 0.02) continue;
          const rad = 0.5 * p * Math.sqrt(d) * 1.32;
          g.moveTo(x + rad, y); g.arc(x, y, rad, 0, 6.2832);
        }
        g.fill();
      };
      // rose plate: the whole frame, light
      g.globalCompositeOperation = "multiply";
      screen(0.2618, pitch * 0.72, 3, 2, (x, y) => {
        const i = ((Math.min(239, y / 8 | 0)) * 135 + Math.min(134, x / 8 | 0)) * 4;
        const l = (0.3 * ds[i] + 0.59 * ds[i + 1] + 0.11 * ds[i + 2]) / 255;
        return clamp((1 - l) * 0.62 - 0.02);
      }, "rgba(214,128,142,1)");
      // wine plate: him only
      screen(0.7854, pitch, 0, 0, (x, y) => {
        const i = ((Math.min(479, y / 4 | 0)) * 270 + Math.min(269, x / 4 | 0)) * 4;
        const a = dc[i + 3] / 255; if (a < 0.08) return 0;
        const l = (0.3 * dc[i] + 0.59 * dc[i + 1] + 0.11 * dc[i + 2]) / 255;
        return a * clamp(0.05 + Math.pow(1 - l, 1.7) * 1.35);
      }, "#6E1A31");
      g.globalCompositeOperation = "source-over";
      // print furniture: crop marks, registration target, colour bar, slug line
      g.strokeStyle = "rgba(42,11,20,.7)"; g.lineWidth = 1.5;
      const cm = (x, y, sx, sy) => { g.beginPath(); g.moveTo(x, y + sy * 18); g.lineTo(x, y + sy * 64); g.moveTo(x + sx * 18, y); g.lineTo(x + sx * 64, y); g.stroke(); };
      cm(60, 360, -1, -1); cm(1020, 360, 1, -1); cm(60, 1560, -1, 1); cm(1020, 1560, 1, 1);
      g.beginPath(); g.arc(930, 430, 22, 0, 6.2832); g.moveTo(900, 430); g.lineTo(960, 430); g.moveTo(930, 400); g.lineTo(930, 460); g.stroke();
      g.fillStyle = "#FF5A1F"; g.beginPath(); g.arc(930, 430, 6, 0, 6.2832); g.fill();
      const sw = ["#2A0B14", "#6E1A31", "#8E2440", "#C9707F", "#E6A3AC", "#B8894A"];
      sw.forEach((c, i) => { g.fillStyle = c; g.fillRect(72, 1150 + i * 46, 30, 38); });
      g.font = "500 20px Mono"; g.fillStyle = "rgba(42,11,20,.72)";
      g.save(); g.translate(138, 1426); g.rotate(-Math.PI / 2);
      g.fillText("2 PLATES · ROSE / WINE", 0, 0); g.restore();
      g.font = "500 22px Mono"; g.fillStyle = "rgba(42,11,20,.8)";
      const lpi = Math.round(1080 / pitch * 0.55);
      g.fillText(`HALFTONE · 45° · ${lpi} LPI`, 88, 1528);
      g.textAlign = "right"; g.fillText(this.params ? this.params.label : "BLUSH 02 · PLATE A", 992, 1528); g.textAlign = "left";
      g.restore();
      // roller edge: ink lip + soft claret shadow on the live side
      if (wipe < 1) {
        const sh = g.createLinearGradient(0, edge, 0, edge + 46);
        sh.addColorStop(0, "rgba(110,26,49,.32)"); sh.addColorStop(1, "rgba(110,26,49,0)");
        g.fillStyle = sh; g.fillRect(0, edge, W, 46);
        g.fillStyle = "#6E1A31"; g.fillRect(0, edge - 5, W, 5);
        g.fillStyle = "rgba(255,247,240,.7)"; g.fillRect(0, edge - 7, W, 2);
      }
    };
    Promise.all([A.p, B.p]).then(draw);
    // HUD stays readable on the stock
    L.hud("full");
  },
});
