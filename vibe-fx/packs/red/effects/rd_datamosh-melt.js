// Datamosh Melt: the keyframe drops, the picture drips down in codec macroblocks along a live motion-vector field,
// then the next frame resolves block by block from the top until the image is clean again.
const rdMoshR = (sd) => { const r = rng(sd * 7919 + 104729); r(); r(); r(); return r; };
FX.def("rd_datamosh-melt", {
  name: "Datamosh Melt", cat: "camera",
  desc: "The keyframe drops out: the shot drips downward in codec macroblocks along a faint ivory motion-vector field, then the next frame resolves block by block from the top until the picture is clean.",
  use: "Glitch-art transitions, drops and edits that should feel broken on purpose, without colour noise or RGB clichés.",
  needs: [],
  params: { label: "I-frame dropped|P 031 · MV 24 px" },
  pre: 0.0, post: 0.06,
  sfx: [["glitch", 0.0, -19], ["pv-thump", 0.02, -16], ["pv-reverse", 0.12, -20], ["pv-tick2", 0.5, -22, -0.3], ["pv-tick2", 0.62, -22, 0.3], ["pv-swipe", 0.74, -20]],
  setup(L) {
    const P = this.params, [a, b] = P.label.split("|");
    const c = el("canvas", "", L.IF); c.width = 1080; c.height = 1920;
    const cap = el("div", "abs", L.OV);
    cap.style.cssText = "right:120px;top:400px;text-align:right;font:500 22px/1.7 var(--mono);letter-spacing:.24em;color:var(--ivory);text-transform:uppercase;white-space:nowrap";
    cap.innerHTML = `<div style="display:flex;align-items:center;justify-content:flex-end;gap:12px"><span style="width:9px;height:9px;border-radius:50%;background:var(--ember)"></span>${a}</div><span style="color:var(--muted)">${b}</span>`;
    return { c, g: c.getContext("2d"), cap, imgs: new Map() };
  },
  img(s, u) { let i = s.imgs.get(u); if (!i) { i = new Image(); i.src = u; s.imgs.set(u, i); } return i; },
  frame(k, L, s) {
    const BS = 24, NX = 45, NY = 80, tau = k.lt;
    const fA = clamp(Math.floor(k.t0 * 24), 0, 357);
    const A = this.img(s, L.srcUrl(fA)), B = this.img(s, L.srcUrl(k.ft));
    const done = tau > 1.13;
    vis(s.c, !done);
    const ca = k.env(0.18, 0.16, oExpo);
    fx(s.cap, ca, 0, `translateY(${((1 - ca) * 18).toFixed(1)}px)`);
    if (done) return;
    const draw = () => {
      const g = s.g;
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
      g.drawImage(B, 0, 0, 1080, 1920);
      const D = 330 * ioSine(clamp((tau - 0.03) / 0.62));
      const m = (x) => 0.55 + 0.25 * Math.sin(x * 0.011 + 1.3) + 0.2 * Math.sin(x * 0.029 + 4.1) + 0.12 * Math.sin(x * 0.071);
      const vec = (x, y) => {
        const dy = D * m(x) * clamp((y - 260) / 1500);
        const dx = D * 0.18 * Math.sin(y * 0.0062 + x * 0.0021 + 2.0);
        return [dx, dy];
      };
      // rows that smear sideways (macroblocks repeating their neighbour)
      const smear = new Map();
      const rs = rdMoshR(17);
      for (let i = 0; i < 16; i++) smear.set(Math.floor(rs() * NY), [Math.floor(rs() * NX), 3 + Math.floor(rs() * 8), rs() < 0.5 ? -1 : 1]);
      const tear = tau < 0.1 ? 1 - tau / 0.1 : 0;
      for (let by = 0; by < NY; by++) {
        const y = by * BS;
        const sm = smear.get(by);
        const tearX = tear * ((by % 7 === 3) ? 46 : (by % 11 === 5) ? -38 : 0);
        for (let bx = 0; bx < NX; bx++) {
          const x = bx * BS;
          const nr = rdMoshR(bx * 131 + by * 7 + 5);
          const sw = 0.36 + 0.44 * (y / 1920) + 0.14 * nr();
          let [dx, dy] = vec(x + BS / 2, y + BS / 2);
          let src = A, q = 0;
          if (tau >= sw) { src = B; q = oCubic(clamp((tau - sw) / 0.2)); dx *= 1 - q; dy *= 1 - q; }
          let sx = x - dx + tearX, sy = y - dy;
          if (src === A && sm && tau > 0.06) {
            const [c0, len, dir] = sm; const off = (bx - c0) * dir;
            if (off >= 0 && off < len * clamp((tau - 0.06) / 0.25)) sx = c0 * BS - dx;   // repeat the same block: streak
          }
          if (src === B && q >= 1) continue;   // identical to the clean frame underneath
          sx = clamp(Math.round(sx), 0, 1080 - BS); sy = clamp(Math.round(sy), 0, 1920 - BS);
          g.drawImage(src, sx, sy, BS, BS, x, y, BS, BS);
        }
      }
      // codec-analyser overlay: sparse ivory motion vectors on the blocks still moshing
      const va = clamp((tau - 0.08) / 0.15) * (1 - clamp((tau - 0.7) / 0.25));
      if (va > 0.01) {
        g.lineCap = "round";
        for (let by = 22; by < NY; by += 4) for (let bx = 1; bx < NX; bx += 4) {
          const x = bx * BS + BS / 2, y = by * BS + BS / 2;
          const sw = 0.36 + 0.44 * (y / 1920);
          if (tau > sw) continue;
          const [dx, dy] = vec(x, y), len = Math.hypot(dx, dy);
          if (len < 6) continue;
          const sc = 0.22;
          g.strokeStyle = `rgba(242,237,227,${(0.55 * va).toFixed(3)})`; g.lineWidth = 1.5;
          g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx * sc, y + dy * sc); g.stroke();
          g.fillStyle = `rgba(242,237,227,${(0.8 * va).toFixed(3)})`;
          g.beginPath(); g.arc(x + dx * sc, y + dy * sc, 2.2, 0, Math.PI * 2); g.fill();
        }
        // one macroblock outlined in champagne: the block being "decoded"
        const hy = Math.floor(lerp(14, 60, clamp((tau - 0.36) / 0.5))) * BS, hx = 31 * BS;
        g.strokeStyle = `rgba(230,207,159,${(0.9 * va).toFixed(3)})`; g.lineWidth = 2;
        g.strokeRect(hx + 1, hy + 1, BS * 2 - 2, BS * 2 - 2);
      }
    };
    const imgs = [A, B];
    if (imgs.every(i => i.complete && i.naturalWidth)) draw();
    else {   // first touch of a frame: draw once both are decoded; the runtime awaits this before the screenshot
      const key = `rd_mosh:${k.F}`;
      loaded.set(key, Promise.all(imgs.map(i => i.decode().catch(() => {}))).then(draw));
      L.need(key);
    }
  },
});
