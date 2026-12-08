// Low Poly: he and the chair rebuild as flat-shaded triangles sampled from the video, first coarse then finer,
// then the facets fall away back to smooth footage.
FX.def("sc_low-poly", {
  name: "Low Poly", cat: "person",
  desc: "He and the walnut chair rebuild as flat-shaded triangles sampled from the footage, coarse facets first, then a finer mesh with crisp light edges, before the facets fall away top to bottom and the smooth video returns.",
  use: "3D, gaming, AI or 'building the look' moments; a sharp stylised beat for tech, design and fashion reels.",
  needs: ["cut"],
  params: { coarse: 66, fine: 34 },
  pre: 0.0, post: 0.08,
  sfx: [["pv-glass", 0.0, -18, 0], ["pv-pop3", 0.06, -21, 0], ["pv-tick2", 0.44, -18, 0], ["pv-shimmer", 0.48, -23, 0], ["pv-reverse", 0.92, -20, 0]],
  setup(L) {
    const a = document.createElement("canvas"); a.width = 270; a.height = 480;
    const b = document.createElement("canvas"); b.width = 270; b.height = 480;
    const mesh = (cs, seed) => {
      const X0 = 96, Y0 = 470, X1 = 900, Y1 = 1660;
      const nx = Math.ceil((X1 - X0) / cs) + 1, ny = Math.ceil((Y1 - Y0) / cs) + 1, r = rng(seed), V = [];
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const edge = i === 0 || j === 0 || i === nx - 1 || j === ny - 1;
        V.push([X0 + i * cs + (edge ? 0 : (r() - .5) * cs * 0.7) + (j % 2 ? cs * 0.5 : 0), Y0 + j * cs + (edge ? 0 : (r() - .5) * cs * 0.7)]);
      }
      const T = [];
      for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
        const p = j * nx + i, q = p + 1, u = p + nx, v = u + 1;
        if ((i + j) % 2) { T.push([p, q, u], [q, v, u]); } else { T.push([p, q, v], [p, v, u]); }
      }
      return { V, T, r: T.map(() => r()) };
    };
    const cap = el("div", "abs", L.OV);
    cap.style.cssText = "left:72px;top:392px";
    cap.innerHTML = `<div style="display:flex;align-items:center;gap:12px;font:500 21px var(--mono);letter-spacing:.2em;color:rgba(18,24,32,.78)"><span class="dot"></span>FLAT SHADED MESH</div>
      <div style="display:flex;align-items:baseline;gap:14px;margin-top:10px"><div class="n serif" style="font-size:76px;line-height:1;color:var(--ink);font-variant-numeric:tabular-nums">0</div>
      <div style="font:500 21px var(--mono);letter-spacing:.16em;color:rgba(18,24,32,.72)">POLYGONS</div></div>`;
    const off = document.createElement("canvas"); off.width = 1080; off.height = 1920;
    return { off, ox: off.getContext("2d"), a, ax: a.getContext("2d", { willReadFrequently: true }), b, bx: b.getContext("2d", { willReadFrequently: true }),
      M: [mesh(this.params.coarse, 11), mesh(this.params.fine, 23)], imgs: new Map(), cap, n: cap.querySelector(".n") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const get = (u) => { let im = s.imgs.get(u); if (!im) { im = new Image(); im.src = u; s.imgs.set(u, im); if (s.imgs.size > 8) s.imgs.delete(s.imgs.keys().next().value); } L.need(u); return im; };
    const si = get(L.srcUrl(k.ft)), ci = get(L.cutUrl(k.ft));
    const stage = lt < 0.44 ? 0 : 1;
    const ca = k.env(0.2, 0.18, oExpo);
    fx(s.cap, ca, (1 - ca) * 6, `translateY(${((1 - ca) * 16).toFixed(1)}px)`);
    const F = k.F; s.tok = F;
    const draw = () => {
      if (s.tok !== F) return;
      s.ax.drawImage(si, 0, 0, 270, 480); s.bx.clearRect(0, 0, 270, 480); s.bx.drawImage(ci, 0, 0, 270, 480);
      const SD = s.ax.getImageData(0, 0, 270, 480).data, AD = s.bx.getImageData(0, 0, 270, 480).data;
      const at = (x, y) => { const i = (clamp(Math.round(y / 4), 0, 479) * 270 + clamp(Math.round(x / 4), 0, 269)) * 4; return i; };
      const M = s.M[stage], c = s.ox;
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; c.clearRect(0, 0, 1080, 1920);
      c.save(); c.lineJoin = "round";
      let count = 0;
      const t0 = stage ? 0.44 : 0.02;
      const outP = (lt - (d - 0.3)) / 0.28;    // exit sweep 0..1 top -> bottom
      for (let n = 0; n < M.T.length; n++) {
        const [i0, i1, i2] = M.T[n], A = M.V[i0], B = M.V[i1], C = M.V[i2];
        const cx = (A[0] + B[0] + C[0]) / 3, cy = (A[1] + B[1] + C[1]) / 3;
        const al = Math.max(AD[at(A[0], A[1]) + 3], AD[at(B[0], B[1]) + 3], AD[at(C[0], C[1]) + 3], AD[at(cx, cy) + 3], AD[at((A[0] + B[0]) / 2, (A[1] + B[1]) / 2) + 3], AD[at((B[0] + C[0]) / 2, (B[1] + C[1]) / 2) + 3], AD[at((A[0] + C[0]) / 2, (A[1] + C[1]) / 2) + 3]);
        if (al < 6) continue;
        // build-in: sweep down from the head with a little randomness; exit: same sweep, falling away
        const yN = (cy - 470) / 1190;
        const pin = stage ? 1 : spring(lt - t0 - yN * 0.22 - M.r[n] * 0.08, 0.6, 20);
        const po = clamp((outP - yN * 0.6 - M.r[n] * 0.2) / 0.25);
        const sc = clamp(pin, 0, 1.15) * (1 - oCubic(po));
        if (sc <= 0.01) continue;
        count++;
        // flat colour: average of centroid + vertices from the footage, with a facet light term
        let r = 0, g = 0, b = 0, wsum = 0;
        [[cx, cy], A, B, C, [(A[0] + cx) / 2, (A[1] + cy) / 2], [(B[0] + cx) / 2, (B[1] + cy) / 2], [(C[0] + cx) / 2, (C[1] + cy) / 2]].forEach(([x, y], q) => {
          const i = at(x, y); if (AD[i + 3] < 150) return; const w = q ? 1 : 2; r += SD[i] * w; g += SD[i + 1] * w; b += SD[i + 2] * w; wsum += w; });
        // sunglasses/face region: let dark samples dominate so the lenses stay graphite and the face keeps reading
        if (Math.abs(cx - k.head[0]) < 110 && cy > k.head[1] + 50 && cy < k.head[1] + 150) {
          let dk = null; [[cx, cy], A, B, C].forEach(([x, y]) => { const i = at(x, y); const l = SD[i] + SD[i + 1] + SD[i + 2]; if (AD[i + 3] > 150 && l < 200 && (!dk || l < dk[3])) dk = [SD[i], SD[i + 1], SD[i + 2], l]; });
          if (dk) { r = dk[0] * 3; g = dk[1] * 3; b = dk[2] * 3; wsum = 3; }
        }
        if (wsum === 0) { const i = at(cx, cy); r = SD[i]; g = SD[i + 1]; b = SD[i + 2]; wsum = 1; }
        r /= wsum; g /= wsum; b /= wsum;
        const nx = (B[1] - A[1]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[1] - A[1]);
        const lit = 1 + (M.r[n] - 0.5) * 0.12 + (nx > 0 ? 0.03 : -0.03);
        r = clamp(r * lit, 0, 255); g = clamp(g * lit, 0, 255); b = clamp(b * lit, 0, 255);
        const T = (P) => [cx + (P[0] - cx) * sc, cy + (P[1] - cy) * sc];
        const a = T(A), bb = T(B), cc = T(C);
        c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(bb[0], bb[1]); c.lineTo(cc[0], cc[1]); c.closePath();
        c.globalAlpha = clamp(sc * 1.4, 0, 1) * (1 - po);
        c.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`; c.fill();
        c.lineWidth = 1; c.strokeStyle = `rgba(${Math.min(255, r + 40) | 0},${Math.min(255, g + 40) | 0},${Math.min(255, b + 40) | 0},.55)`; c.stroke();
      }
      c.restore();
      // keep the real silhouette: mask the facets with the cut-out, then composite in front
      c.globalCompositeOperation = "destination-in"; c.drawImage(ci, 0, 0, 1080, 1920); c.globalCompositeOperation = "source-over";
      L.cf.drawImage(s.off, 0, 0);
      txt(s.n, fmt(count));
    };
    if (si.complete && si.naturalWidth && ci.complete && ci.naturalWidth) draw();
    else Promise.all([si.decode(), ci.decode()]).then(draw).catch(() => {});
  },
});
