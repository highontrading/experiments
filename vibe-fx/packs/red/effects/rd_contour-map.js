// Contour Map: topographic contour lines ripple outward from his silhouette across the crimson wall, with index lines and elevation labels.
FX.def("rd_contour-map", {
  name: "Contour Map", cat: "decor",
  desc: "Fine ivory topographic contour lines radiate out from his silhouette and flow across the crimson wall like a survey map, with heavier index lines, engraved elevation figures and a champagne summit mark.",
  use: "Identity, 'my territory' and origin-story beats: makes the person the peak of the map, quiet enough to sit under any voice-over.",
  needs: ["cut", "head"],
  params: { summit: "2 450 M", coords: "48°51′N · 2°21′E" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-glow", 0.0, -18], ["pv-shimmer", 0.06, -22], ["pv-pad", 0.1, -24], ["pv-tick2", 0.42, -23, -0.4], ["pv-reverse", 0.98, -24]],
  setup(L) {
    const P = this.params;
    const legend = el("div", "abs", L.OV);
    legend.style.cssText = "left:72px;top:1398px;font:500 20px/1.8 var(--mono);letter-spacing:.24em;color:rgba(242,237,227,.62);text-transform:uppercase;white-space:nowrap;";
    legend.innerHTML = `<div style="display:flex;align-items:center;gap:0;margin-bottom:14px">
        <div style="width:60px;height:9px;background:var(--ivory)"></div><div style="width:60px;height:9px;border:1px solid var(--ivory);border-left:0"></div>
        <div style="width:60px;height:9px;background:var(--ivory)"></div><span style="margin-left:16px;color:var(--ivory)">500 M</span></div>
      <div style="color:var(--ivory)">Contour interval 20 m</div><div>${P.coords}</div>`;
    const peak = el("div", "abs", L.OV);
    peak.style.cssText = "left:0;top:0;white-space:nowrap;font:600 21px var(--mono);letter-spacing:.22em;color:var(--champagne);display:flex;align-items:center;gap:14px;";
    peak.innerHTML = `<svg width="22" height="20" viewBox="0 0 22 20"><path d="M11 1 L21 19 L1 19 Z" fill="#E6CF9F"/></svg><span>SUMMIT · ${P.summit}</span>`;
    // coarse field grid
    const G = 12, NX = Math.ceil(1080 / G) + 1, NY = Math.ceil(1920 / G) + 1;
    return { legend, peak, G, NX, NY, F: new Float32Array(NX * NY) };
  },
  frame(k, L, s) {
    L.cut(true);
    const g = L.cb, { G, NX, NY, F } = s, lt = k.lt;
    const [hx, ht, hw, hc] = k.head, dx = hx - 538;
    const ex = k.out(0.24, iCubic);
    // signed-ish distance to a soft body shape (head, torso, legs) + slow terrain noise
    const hcx = hx, hcy = (ht + hc) / 2 + 6, hr = (hc - ht) / 2 + 14;
    const rbox = (x, y, cx, cy, ax, ay, r) => { const qx = Math.abs(x - cx) - ax + r, qy = Math.abs(y - cy) - ay + r;
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r; };
    const smin = (a, b, kk) => { const h = clamp(0.5 + 0.5 * (b - a) / kk); return lerp(b, a, h) - kk * h * (1 - h); };
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const x = i * G, y = j * G;
      let d = Math.hypot(x - hcx, y - hcy) - hr;
      d = smin(d, rbox(x, y, 562 + dx, 905, 296, 300, 90), 70);
      d = smin(d, rbox(x, y, 566 + dx, 1580, 190, 400, 60), 60);
      const n = 46 * Math.sin(x * 0.0061 + y * 0.0023 + 1.7) + 34 * Math.sin(x * -0.0038 + y * 0.0071 + 4.1)
        + 18 * Math.sin(x * 0.013 + y * 0.011 + 0.4) + 10 * Math.sin(x * -0.021 + y * 0.017 + 2.2);
      F[j * NX + i] = d + n * clamp((d + 20) / 260);
    }
    const SP = 30, phase = (lt * 52) % SP;
    const reach = 40 + 1250 * oQuad(clamp((lt - 0.0) / 0.78));
    const maxL = Math.min(reach, 1300);
    const levels = [];
    for (let n = 0; ; n++) { const v = 8 + n * SP + phase; if (v > maxL + 60) break;
      const idx = n - Math.floor((lt * 52) / SP);   // stable identity as lines flow outward
      levels.push({ v, idx, major: ((idx % 5) + 5) % 5 === 0 }); }
    g.save(); g.lineJoin = "round"; g.lineCap = "round";
    const alphaOf = (v) => clamp((reach - v) / 140) * clamp((v - 4) / 50) * (0.95 - 0.55 * clamp(v / 1300)) * (1 - ex);
    // marching squares, one pass over the cells, emitting segments for every level they straddle
    const paths = levels.map(() => new Path2D());
    const lv = levels.map(o => o.v), nL = lv.length;
    for (let j = 0; j < NY - 1; j++) for (let i = 0; i < NX - 1; i++) {
      const a = F[j * NX + i], b = F[j * NX + i + 1], c = F[(j + 1) * NX + i + 1], d = F[(j + 1) * NX + i];
      const mn = Math.min(a, b, c, d), mx = Math.max(a, b, c, d);
      if (mx < 8 || mn > maxL + 60) continue;
      for (let li = 0; li < nL; li++) { const v = lv[li]; if (v < mn || v >= mx) continue;
        const x = i * G, y = j * G, pts = [];
        const e = (p, q, x0, y0, x1, y1) => { if ((p < v) !== (q < v)) { const t = (v - p) / (q - p); pts.push(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t); } };
        e(a, b, x, y, x + G, y); e(b, c, x + G, y, x + G, y + G); e(d, c, x, y + G, x + G, y + G); e(a, d, x, y, x, y + G);
        const P = paths[li];
        if (pts.length >= 4) { P.moveTo(pts[0], pts[1]); P.lineTo(pts[2], pts[3]); }
        if (pts.length === 8) { P.moveTo(pts[4], pts[5]); P.lineTo(pts[6], pts[7]); }
      }
    }
    for (let li = 0; li < nL; li++) {
      const o = levels[li], al = alphaOf(o.v); if (al <= 0.003) continue;
      const front = Math.exp(-Math.pow((reach - 70 - o.v) / 70, 2)) * clamp(1 - lt / 0.9) * (1 - ex);
      g.strokeStyle = `rgba(242,237,227,${Math.min(1, al * (o.major ? 0.9 : 0.52) + front * 0.5).toFixed(3)})`;
      g.lineWidth = o.major ? 2.2 : 1.1;
      g.stroke(paths[li]);
    }
    // elevation figures on the index lines, along a ray to the left of him at shoulder height
    const ry = 742, row = Math.round(ry / G);
    g.font = "500 20px Mono"; g.textAlign = "center"; g.textBaseline = "middle";
    levels.forEach(o => {
      if (!o.major) return; const al = alphaOf(o.v); if (al <= 0.02) return;
      // walk left from the body edge to the crossing
      for (let i = Math.round(300 / G); i > 3; i--) {
        const f0 = F[row * NX + i], f1 = F[row * NX + i - 1];
        if ((f0 < o.v) !== (f1 < o.v)) { const x = i * G - G * (o.v - f0) / (f1 - f0);
          if (x < 90) break;
          const label = fmt(2300 - o.idx * 20).replace(",", " ");   // each line keeps its elevation as it flows out
          const w = g.measureText(label).width + 16;
          g.save(); g.globalCompositeOperation = "destination-out"; g.fillStyle = "#000"; g.fillRect(x - w / 2, ry - 14, w, 28); g.restore();
          g.fillStyle = `rgba(242,237,227,${(al * 0.9).toFixed(3)})`; g.fillText(label, x, ry + 1);
          break; }
      }
    });
    // keep the HUD title and the caption zone clean: feather the map out there
    g.globalCompositeOperation = "destination-out";
    let fg = g.createLinearGradient(0, 110, 0, 400); fg.addColorStop(0, "rgba(0,0,0,.92)"); fg.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = fg; g.fillRect(0, 0, 1080, 400);
    fg = g.createLinearGradient(0, 1560, 0, 1800); fg.addColorStop(0, "rgba(0,0,0,0)"); fg.addColorStop(1, "rgba(0,0,0,.85)");
    g.fillStyle = fg; g.fillRect(0, 1560, 1080, 360);
    g.restore();
    // the wall sinks a touch so hairlines read
    const env = k.env(0.3, 0.24, oCubic, iCubic);
    L.video({ filter: `brightness(${(1 - 0.12 * env).toFixed(3)})` });
    const la = clamp((lt - 0.3) / 0.3);
    fx(s.legend, oCubic(la) * (1 - ex), 0, `translateY(${((1 - oExpo(la)) * 18).toFixed(1)}px)`);
    const pa = clamp((lt - 0.2) / 0.3);
    fx(s.peak, oCubic(pa) * (1 - ex), 0, `translate(${(hx + hw + 70).toFixed(1)}px, ${(ht - 6 + (1 - oExpo(pa)) * 14).toFixed(1)}px)`);
    L.cam({ s: 1 + 0.02 * ioSine(k.p) });
  },
});
