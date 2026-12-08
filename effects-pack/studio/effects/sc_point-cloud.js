// Point Cloud: he and the chair dissolve into a 3D point cloud sampled from the cut-out (colour + depth from brightness),
// the cloud turns slightly around its vertical axis like a LiDAR scan with a scan-plane readout, then re-forms into the video.
FX.def("sc_point-cloud", {
  name: "Point Cloud", cat: "person",
  desc: "He and the chair dissolve into thousands of coloured points that lift into 3D and turn slightly like a LiDAR scan, with a scan line and a point counter, before snapping back together into the live shot.",
  use: "Tech, AI, 3D and 'digital twin' themes, glitchy transitions, or any moment that should feel scanned and futuristic.",
  needs: ["cut", "plate"],
  params: { step: 5 },
  pre: 0.0, post: 0.1,
  sfx: [["pv-shimmer", 0.0, -19, 0], ["pv-riser", 0.04, -22, 0], ["pv-glow", 0.3, -21, 0], ["pv-tick", 0.5, -23, 0.3], ["pv-reverse", 0.76, -18, 0], ["pv-thump", 0.98, -16, 0]],
  setup(L) {
    const cv = el("canvas", "", L.IF); cv.width = 1080; cv.height = 1920; cv.style.cssText = "position:absolute;left:0;top:0;";
    const rd = el("div", "abs", L.OV);
    rd.style.cssText = "left:72px;top:400px;display:flex;flex-direction:column;gap:8px;font:500 21px var(--mono);letter-spacing:.16em;color:var(--ivory);";
    const ttl = el("div", "abs serif", L.OV);
    ttl.style.cssText = "left:66px;top:196px;font-size:96px;line-height:116px;color:var(--ivory);letter-spacing:-.015em;white-space:nowrap;";
    ttl.innerHTML = `Point <i>Cloud</i>`;
    rd.innerHTML = `<div style="display:flex;align-items:center;gap:12px;font-weight:700"><span class="dot"></span>LIDAR SCAN</div>
      <div><span class="n" style="font-variant-numeric:tabular-nums">0</span> POINTS</div><div class="ang" style="color:rgba(245,247,246,.75);font-variant-numeric:tabular-nums">YAW 0.0°</div>`;
    return { cv, ctx: cv.getContext("2d"), rd, ttl, n: rd.querySelector(".n"), ang: rd.querySelector(".ang"), pts: null, f: -1, img: null };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, P = this.params;
    const f = clamp(Math.floor((k.t0 + 0.12) * 24), 0, 357);
    L.need(L.cutUrl(f)); L.need(L.plateUrl);
    if (s.f !== f) { s.f = f; s.pts = null; s.img = new Image(); s.img.src = L.cutUrl(f); }
    const build = () => {
      const im = s.img; if (!im.complete || !im.naturalWidth) return false;
      const o = document.createElement("canvas"); o.width = 1080; o.height = 1920; const g = o.getContext("2d");
      g.drawImage(im, 0, 0, 1080, 1920); const dt = g.getImageData(0, 0, 1080, 1920).data;
      const pts = [], r = rng(77), st = P.step;
      for (let y = 500; y < 1640; y += st) for (let x = 120; x < 860; x += st) {
        const jx = Math.floor(x + r() * st), jy = Math.floor(y + r() * st), i = (jy * 1080 + jx) * 4;
        if (dt[i + 3] < 140) continue;
        const R = dt[i], G = dt[i + 1], B = dt[i + 2], lu = (R * 0.3 + G * 0.59 + B * 0.11) / 255;
        // depth guess: body volume (closer near the torso centre line) + brightness relief
        const knee = Math.exp(-(((jx - 330) / 170) ** 2 + ((jy - 1090) / 110) ** 2)) * 170;   // raised leg reaches toward camera
        const sx = clamp((jx - 690) / 140), sy = clamp((jy - 900) / 120);
        const back = -120 * sx * sx * (3 - 2 * sx) * sy * sy * (3 - 2 * sy);                                       // chair back + rear legs sit further away
        const z = (1 - Math.abs(jx - 560) / 340) * 170 + knee + back + lu * 50 + (r() - 0.5) * 10;
        pts.push([jx, jy, z, R, G, B, r()]);
      }
      s.pts = pts; return true;
    };
    const g = s.ctx; g.clearRect(0, 0, 1080, 1920);
    const din = ioCubic(clamp(lt / 0.3)), dout = ioCubic(clamp((lt - (d - 0.44)) / 0.38));
    const e = din * (1 - dout);   // 0 = video, 1 = full cloud
    const ri = oCubic(clamp((lt - 0.18) / 0.2)), ro = clamp((lt - (d - 0.44)) / 0.12);
    fx(s.rd, ri * (1 - ro), 0, `translateY(${((1 - ri) * 14).toFixed(1)}px)`);
    s.ttl.style.opacity = "0";
    if (e <= 0.001) { txt(s.n, "0"); return; }
    // hide the real person, show the plate behind the cloud
    L.plate(true, `brightness(${(1 - 0.62 * e).toFixed(3)}) saturate(${(1 - 0.3 * e).toFixed(3)})`); L.video({ opacity: clamp(1 - e * 1.15) });
    if (e > 0.5) L.wm(true);
    const dark = e > 0.4; if (dark) L.hud(false);
    s.ttl.style.opacity = dark ? "1" : "0";
    const draw = () => {
    const yaw = Math.sin(clamp((lt - 0.2) / (d - 0.4)) * Math.PI) * 40 * e * Math.PI / 180;
    const cx = 500, cz = 60, cs = Math.cos(yaw), sn = Math.sin(yaw), F = 1600;
    const scanY = lerp(480, 1660, ioSine(clamp((lt - 0.08) / 0.5)));
    const vis = Math.round((s.pts ? s.pts.length : 0) * clamp(e * 1.3));
    for (let i = 0; i < s.pts.length; i++) {
      const [x, y, z0, R, G, B, rr] = s.pts[i];
      const z = z0 * e;
      const dx = x - cx, dz = z - cz;
      let X = cx + dx * cs - dz * sn, Z = cz + dx * sn + dz * cs;
      const pz = F / (F - Z);
      X = 540 + (X - 540) * pz; const Y = 900 + (y - 900) * pz;
      const near = Math.abs(y - scanY) < 7 && lt < 0.6;
      const a = clamp(e * 2 - rr * 0.5) * (0.55 + 0.45 * (Z / 200 + 0.5));
      if (a <= 0.01) continue;
      const sz = (1.15 + (Z / 260)) * pz * (near ? 1.25 : 1);
      g.fillStyle = near ? `rgba(${Math.round(R * 0.4 + 245 * 0.6)},${Math.round(G * 0.4 + 230 * 0.6)},${Math.round(B * 0.4 + 215 * 0.6)},${a.toFixed(3)})` : `rgba(${R},${G},${B},${a.toFixed(3)})`;
      g.fillRect(X - sz, Y - sz, sz * 2, sz * 2);
    }
    // scan line (copper)
    if (lt < 0.62) { const sa = Math.sin(Math.PI * clamp((lt - 0.08) / 0.5));
      const gr = g.createLinearGradient(0, scanY - 30, 0, scanY + 4); gr.addColorStop(0, "rgba(184,112,63,0)"); gr.addColorStop(1, `rgba(184,112,63,${(0.5 * sa).toFixed(3)})`);
      g.fillStyle = gr; g.fillRect(100, scanY - 30, 800, 34); g.fillStyle = `rgba(184,112,63,${(0.95 * sa).toFixed(3)})`; g.fillRect(100, scanY, 800, 2); }
    txt(s.n, fmt(vis));
    txt(s.ang, `YAW ${(yaw * 180 / Math.PI).toFixed(1)}°`);
    };
    if (s.pts || build()) draw();
    else s.img.decode().catch(() => {}).then(() => { if (build()) draw(); });
  },
});
