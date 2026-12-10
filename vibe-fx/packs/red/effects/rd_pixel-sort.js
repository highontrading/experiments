// Pixel Sort: a sorting front scans down his figure; every bright run of pixels it passes is sorted by luminance and pours down in long vertical streaks.
(() => {
  const ID = "rd_pixel-sort";
  // the sort needs the cut-out's pixels synchronously in frame(): decode every footage frame of the window before rendering starts
  const it = ((window.CFG && CFG.reel && CFG.reel.items) || []).find(x => x.id === ID);
  const IMGS = {};
  if (it) {
    const f0 = Math.max(0, Math.floor((it.t0 - 0.1) * CFG.srcFps)), f1 = Math.min(CFG.srcN - 1, Math.ceil((it.t1 + 0.2) * CFG.srcFps));
    const ps = [];
    for (let f = f0; f <= f1; f++) { const im = new Image(); im.src = cutUrl(f); IMGS[f] = im; ps.push(im.decode().catch(() => {})); }
    const prev = window.ready; window.ready = Promise.resolve(prev).then(() => Promise.all(ps));
  }
  const GW = 360, GH = 640, SC = 3;   // analysis grid (1/3 res): 3 px columns read as crisp "pixel" streaks

  FX.def(ID, {
    name: "Pixel Sort", cat: "camera",
    desc: "A hairline scan bar travels down his body and every bright run of pixels it touches is sorted by brightness and pours downward in long vertical streaks of ivory, skin and lacquer, then drains back up into him.",
    use: "Glitch-art beats, drops and 'melting' transitions: a gallery-grade alternative to a cheap glitch.",
    needs: ["cut"],
    params: { threshold: 0.5 },
    pre: 0.02, post: 0.1,
    sfx: [["pv-riser", 0.0, -24], ["pv-glass", 0.04, -19], ["glitch", 0.12, -27], ["pv-shimmer", 0.3, -22], ["pv-reverse", 0.88, -21]],
    setup(L) {
      const off = document.createElement("canvas"); off.width = GW; off.height = GH;
      const og = off.getContext("2d", { willReadFrequently: true });
      const outC = document.createElement("canvas"); outC.width = GW; outC.height = GH;
      const outG = outC.getContext("2d");
      const R = rng(9091), jit = new Float32Array(GW); for (let i = 0; i < GW; i++) jit[i] = R();
      // smooth the per-column lengths a little so streaks fall in clumps, like real sorts
      const len = new Float32Array(GW); for (let i = 0; i < GW; i++) { let a = 0, n = 0; for (let j = -2; j <= 2; j++) { const q = jit[clamp(i + j, 0, GW - 1)]; a += q; n++; } len[i] = 0.35 * jit[i] + 0.65 * a / n; }
      // scan bar + readout
      const bar = el("div", "abs", L.IF);
      bar.style.cssText = "left:0;top:0;width:1080px;height:2px;background:linear-gradient(90deg,transparent,rgba(242,237,227,.0) 12%,rgba(242,237,227,.85) 30%,rgba(242,237,227,.85) 70%,rgba(242,237,227,0) 88%,transparent);";
      const tag = el("div", "abs", L.OV);
      tag.style.cssText = "left:72px;top:0;white-space:nowrap;font:500 21px/1 var(--mono);letter-spacing:.22em;color:var(--ivory);text-transform:uppercase;";
      const box = el("div", "abs", L.OV);
      box.style.cssText = "left:72px;top:1416px;white-space:nowrap;";
      box.innerHTML = `<div style="width:56px;height:1px;background:var(--ivory);margin-bottom:20px"></div>
        <div style="font:500 21px/1.75 var(--mono);letter-spacing:.24em;text-transform:uppercase;color:var(--muted)">
        <div style="color:var(--ivory)">Sort <span style="color:var(--champagne)">↓</span> luminance</div>
        <div>Threshold <span class="th" style="color:var(--ivory)">0.00</span></div>
        <div>Runs <span class="rn" style="color:var(--ivory)">0000</span></div></div>`;
      // column bands: only some groups of columns sort, so the figure stays legible between the pours
      const act = new Float32Array(GW); { const r2 = rng(311); let x = 0; while (x < GW) { const w = 2 + Math.floor(r2() * 8), on = r2() < 0.52 ? 0.35 + r2() * 0.65 : 0; for (let j = 0; j < w && x < GW; j++, x++) act[x] = on; } }
      return { off, og, outC, outG, len, act, bar, tag, box, th: box.querySelector(".th"), rn: box.querySelector(".rn") };
    },
    frame(k, L, s) {
      const im = IMGS[k.ft];
      if (!im || !im.naturalWidth) return;
      L.need(im.src);
      // timeline: the scan front sweeps top -> bottom (0.04 - 0.55 s), streaks keep growing, then drain up and out
      const scan = ioCubic(clamp((k.lt - 0.03) / 0.52));
      const grow = oCubic(clamp((k.lt - 0.03) / 0.7));
      const drain = k.out(0.32, ioCubic);
      const body = k.body, yTop = k.head[3] + 24, yBot = 1920;
      const frontY = lerp(yTop, yBot, scan);
      const thr = lerp(0.78, 0.5, oCubic(clamp(k.lt / 0.6)));
      // read the cut-out at 1/3 res
      const og = s.og; og.clearRect(0, 0, GW, GH); og.drawImage(im, 0, 0, GW, GH);
      const src = og.getImageData(0, 0, GW, GH), d = src.data;
      const out = s.outG.createImageData(GW, GH), o = out.data;
      const fy = Math.floor(lerp(frontY, yTop, drain) / SC);
      let runs = 0;
      const lum = (i) => (0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]) / 255;
      for (let x = 0; x < GW; x++) {
        if (!s.act[x]) continue;
        let y = Math.floor(yTop / SC);
        const reach = (0.2 + 0.9 * s.len[x]) * s.act[x] * GH * 0.4 * grow * (1 - drain);
        while (y < fy && y < GH) {
          let i = (y * GW + x) * 4;
          if (d[i + 3] < 200 || lum(i) < thr) { y++; continue; }
          // collect a bright run inside the scanned region
          const a = y, px = [];
          while (y < fy && y < GH) { i = (y * GW + x) * 4; if (d[i + 3] < 200 || lum(i) < thr * 0.82) break; px.push([d[i], d[i + 1], d[i + 2], lum(i)]); y++; }
          if (px.length < 3) continue;
          runs++;
          px.sort((p, q) => q[3] - p[3]);       // bright at the top, falling to the darkest
          const n = px.length, total = Math.min(GH - a, Math.round(n + reach * (0.4 + 0.6 * clamp(n / 40))));
          for (let j = 0; j < total; j++) {
            const yy = a + j; if (yy >= GH) break;
            const u = j / Math.max(1, total - 1);
            const p = px[Math.min(n - 1, Math.floor(u * n))];
            const oi = (yy * GW + x) * 4;
            const tail = j < n ? 1 : 1 - ((j - n) / Math.max(1, total - n)) ** 1.6;
            const al = 255 * tail;
            if (al > o[oi + 3]) { o[oi] = p[0]; o[oi + 1] = p[1]; o[oi + 2] = p[2]; o[oi + 3] = al; }
          }
        }
      }
      s.outG.putImageData(out, 0, 0);
      const cf = L.cf;
      cf.imageSmoothingEnabled = false;
      cf.globalAlpha = 1 - clamp((drain - 0.85) / 0.15);
      cf.drawImage(s.outC, 0, 0, GW * SC, GH * SC);
      cf.globalAlpha = 1; cf.imageSmoothingEnabled = true;
      // keep the wall a touch darker so the streaks glow like a print
      const dim = k.env(0.2, 0.3);
      L.video({ filter: `brightness(${(1 - 0.12 * dim).toFixed(3)}) contrast(${(1 + 0.06 * dim).toFixed(3)})` });
      // scan bar
      const ba = scan > 0 && scan < 1 ? Math.sin(scan * Math.PI) ** 0.5 : 0;
      fx(s.bar, ba * (1 - drain), 0, `translateY(${frontY.toFixed(1)}px)`);
      // readout
      const ca = k.env(0.26, 0.2, oExpo);
      fx(s.box, ca, (1 - ca) * 4, `translateY(${((1 - ca) * 22).toFixed(1)}px)`);
      txt(s.th, thr.toFixed(2)); txt(s.rn, String(Math.round(runs * 3.1)).padStart(4, "0"));
      fx(s.tag, 0);
    },
  });
})();
