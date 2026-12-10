// Blow Away: the speaker erodes from one side with an ember-lit edge and streams away as dust on the wind, leaving the empty set.
(() => {
  const ID = "blow-away";
  // The particles need the cut-out's pixels synchronously inside frame(), so the one frozen cut-out frame this effect uses
  // is decoded before rendering starts (chained onto window.ready; the engine has no async preload hook).
  const it = ((window.CFG && CFG.reel && CFG.reel.items) || []).find(x => x.id === ID);
  const F0 = it ? Math.min(CFG.srcN - 1, Math.floor(it.t0 * CFG.srcFps + 1e-6)) : 0;
  const IMG = new Image();
  if (it) {
    IMG.src = cutUrl(F0);
    const p = IMG.decode().catch(() => {});
    const prev = window.ready;
    window.ready = Promise.resolve(prev).then(() => p);
  }
  const GW = 270, GH = 480, SC = 1080 / GW;   // analysis grid (1/4 res)
  // erosion front over time (0..1 across the body): starts at once, accelerates, sweeps through by ~0.86 s
  const T0F = 0.02, TDF = 0.84, front = (lt) => { const u = clamp((lt - T0F) / TDF); return lerp(0.0, 1.08, 0.4 * u + 0.6 * ioSine(u)); };
  const INV = []; for (let i = 0; i <= 512; i++) INV.push(front(T0F + TDF * i / 512));
  const release = (dd) => { let lo = 0, hi = 512; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (INV[m] < dd) lo = m; else hi = m; }
    return T0F + TDF * hi / 512; };

  FX.def(ID, {
    name: "Blow Away", cat: "person",
    desc: "The speaker erodes from one shoulder with a glowing ember edge and streams off sideways as thousands of dust particles carrying their real colours, leaving the empty room and a quiet closing line.",
    use: "Endings, exits and 'gone' moments: the last beat of an edit, or any time someone should vanish.",
    needs: ["cut", "plate"],
    params: { outro: "and just like that." },
    pre: 0.0, post: 0.0,
    sfx: [["pv-whoosh", 0.04, -16], ["pv-shimmer", 0.1, -20], ["whoosh-long", 0.2, -22, 0.5], ["pv-reverse", 0.55, -24], ["pv-pad", 0.8, -22]],
    setup(L) {
      const P = this.params;
      const body = document.createElement("canvas"); body.width = 1080; body.height = 1920;
      const mask = document.createElement("canvas"); mask.width = GW; mask.height = GH;
      const edge = document.createElement("canvas"); edge.width = GW; edge.height = GH;
      const out = el("div", "abs", L.OV);
      out.style.cssText = "left:0;width:1080px;top:820px;text-align:center;white-space:nowrap;font:italic 400 110px/1 var(--serif);color:var(--ivory);";
      const ch = splitChars(out, P.outro);
      const lab = el("div", "abs label", L.OV);
      lab.style.cssText += ";left:0;width:1080px;top:968px;text-align:center;letter-spacing:.32em;";
      lab.innerHTML = `<span class="ember">●</span>&nbsp; VIBE FX · VOL.01 · FIN`;
      return { body, bg: body.getContext("2d"), mask, mg: mask.getContext("2d"), edge, eg: edge.getContext("2d"), out, ch, lab, data: null };
    },
    analyse(s) {
      // one-time, deterministic sampling of the frozen cut-out: dissolve field + particle seeds with real colours
      const c = document.createElement("canvas"); c.width = GW; c.height = GH;
      const g = c.getContext("2d"); g.drawImage(IMG, 0, 0, GW, GH);
      const px = g.getImageData(0, 0, GW, GH).data;
      const r = rng(4242);
      // smooth value noise for a ragged erosion front
      const NG = 24, nz = Array.from({ length: (NG + 1) * (NG + 1) }, () => r());
      const noise = (x, y) => { const gx = x * NG, gy = y * NG, ix = Math.floor(gx), iy = Math.floor(gy), fx = gx - ix, fy = gy - iy;
        const v = (a, b) => nz[Math.min(NG, b) * (NG + 1) + Math.min(NG, a)], sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
        return lerp(lerp(v(ix, iy), v(ix + 1, iy), sx), lerp(v(ix, iy + 1), v(ix + 1, iy + 1), sx), sy); };
      const d = new Float32Array(GW * GH);
      let lo = 9, hi = -9;
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
        const i = y * GW + x, nx = (x * SC - 270) / 590, ny = (y * SC - 350) / 1570;
        const v = 0.85 * nx + 0.12 * ny + 0.3 * noise(x / GW, y / GH) + 0.1 * noise(x / GW * 4 % 1, y / GH * 4 % 1);
        d[i] = v; if (px[i * 4 + 3] > 40) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
      }
      for (let i = 0; i < d.length; i++) d[i] = (d[i] - lo) / (hi - lo);
      const parts = [];
      let guard = 0;
      while (parts.length < 7000 && guard++ < 600000) {
        const x = Math.floor(r() * GW), y = Math.floor(r() * GH), i = y * GW + x;
        if (px[i * 4 + 3] < 160) continue;
        parts.push({ x: (x + r()) * SC, y: (y + r()) * SC, d: d[i], c: `rgb(${px[i * 4]},${px[i * 4 + 1]},${px[i * 4 + 2]})`,
          s: 1.4 + r() * r() * 4, vx: 520 + r() * 900, vy: -60 - r() * 260, ax: 500 + r() * 900, w: r() * 6.28, sw: 10 + r() * 34, life: 0.55 + r() * 0.7, sp: r() < 0.16 });
      }
      const al = new Float32Array(GW * GH); for (let i = 0; i < al.length; i++) al[i] = px[i * 4 + 3] / 255;
      s.data = { d, parts, al };
    },
    frame(k, L, s) {
      if (k.lt < 0) return;
      if (!s.data) { if (!IMG.complete || !IMG.naturalWidth) return; this.analyse(s); }
      L.need(IMG.src);
      L.foot(F0);
      L.video({ hide: true });
      const gone = ioSine(clamp((k.lt - 0.3) / 0.7));
      L.plate(true, `blur(${(4 * gone).toFixed(2)}px) brightness(${(1 - 0.12 * gone).toFixed(3)})`);
      const lt = k.lt;
      const prog = front(lt);
      // --- remaining body: cut-out masked by the field, with an ember-lit eroding edge
      const { d, parts, al } = s.data;
      const mi = s.mg.createImageData(GW, GH), ei = s.eg.createImageData(GW, GH);
      for (let i = 0; i < d.length; i++) {
        const q = d[i] - prog, a = clamp(q / 0.022), e = a * clamp(1 - q / 0.04) * al[i];
        mi.data[i * 4 + 3] = 255 * a;
        ei.data[i * 4] = 255; ei.data[i * 4 + 1] = 120; ei.data[i * 4 + 2] = 50; ei.data[i * 4 + 3] = 255 * e;
      }
      s.mg.putImageData(mi, 0, 0); s.eg.putImageData(ei, 0, 0);
      const bg = s.bg;
      bg.globalCompositeOperation = "source-over"; bg.clearRect(0, 0, 1080, 1920);
      if (prog < 1.02) {
        bg.drawImage(IMG, 0, 0, 1080, 1920);
        bg.imageSmoothingEnabled = true; bg.imageSmoothingQuality = "high";
        bg.globalCompositeOperation = "destination-in"; bg.drawImage(s.mask, 0, 0, 1080, 1920);
        bg.globalCompositeOperation = "source-atop"; bg.drawImage(s.edge, 0, 0, 1080, 1920);
        bg.globalCompositeOperation = "source-over";
        L.cb.drawImage(s.body, 0, 0);
        // outer glow of the burning edge
        const cf = L.cf; cf.globalCompositeOperation = "lighter"; cf.filter = "blur(9px)"; cf.globalAlpha = 0.5;
        cf.drawImage(s.edge, 0, 0, 1080, 1920);
        cf.filter = "none"; cf.globalAlpha = 1; cf.globalCompositeOperation = "source-over";
      }
      // --- dust: each grain leaves when the front passes it, rides the wind, cools from ember to its own colour
      const cf = L.cf;
      for (const p of parts) {
        const tr = release(p.d), a = lt - tr;
        if (a <= 0 || a > p.life) continue;
        const lifeP = a / p.life;
        const x = p.x + p.vx * a + 0.5 * p.ax * a * a + Math.sin(p.w + a * 5) * p.sw * a;
        const y = p.y + p.vy * a - 120 * a * a + Math.cos(p.w * 1.3 + a * 4) * p.sw * 0.6 * a;
        const al = (1 - lifeP) * (1 - lifeP) * clamp(a / 0.04);
        const v = p.vx + p.ax * a, len = Math.min(6, v * 0.0035);
        const sz = p.s * (1 - 0.5 * lifeP);
        cf.globalAlpha = al;
        if (p.sp && a < 0.25) { cf.fillStyle = "#FF7A45"; }
        else cf.fillStyle = a < 0.06 ? "#FFB08A" : p.c;
        cf.fillRect(x - len, y - sz / 2, len + sz, sz);
      }
      cf.globalAlpha = 1;
      // --- the closing line drifts in on the same wind
      s.ch.forEach((c, i) => {
        const a = clamp((lt - 0.78 - i * 0.018) / 0.3), e = oCubic(a);
        c.style.opacity = e.toFixed(3);
        c.style.transform = `translateX(${((1 - e) * -40).toFixed(1)}px)`;
        c.style.filter = a < 1 ? `blur(${((1 - e) * 8).toFixed(2)}px)` : "none";
      });
      const la = oCubic(clamp((lt - 1.0) / 0.25));
      fx(s.lab, la * 0.9, 0, `translateY(${((1 - la) * 12).toFixed(1)}px)`);
    },
  });
})();
