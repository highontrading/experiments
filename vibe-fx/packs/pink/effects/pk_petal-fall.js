// Petal Fall: hand-drawn, shaded rose petals in blush, rose and claret tumble through the shot in 3D, with real depth
// of field: soft giant petals past the lens, crisp ones around him and small ones falling behind him. A gust clears them.
FX.def("pk_petal-fall", {
  name: "Petal Fall", cat: "decor",
  desc: "Shaded rose petals in blush, rose and claret tumble through the shot in three dimensions, with real depth of field: soft oversized petals drift past the lens, crisp ones swirl around him and small ones fall behind him, until a gust sweeps them away.",
  use: "Romance, celebration, launches, 'flowers for you' or Valentine beats: a premium alternative to confetti.",
  needs: ["cut"],
  pre: 0.04, post: 0.12,
  sfx: [["pv-shimmer", 0.0, -20], ["pv-whoosh", 0.02, -23, -0.3], ["pv-pad", 0.1, -24], ["pv-whoosh", 0.94, -18, 0.6]],
  setup(L) {
    const SZ = 150;
    const COLS = [
      ["#F7CDD1", "#EAA4AF", "#D98393"],   // blush
      ["#EE9CA9", "#D06C80", "#A8435C"],   // rose
      ["#B8405C", "#8E2440", "#5E1229"],   // claret
    ];
    const mkPetal = (col, back, blur, seed) => {
      const pad = 4 + blur * 2.5;
      const c = document.createElement("canvas"); c.width = SZ * 0.86 + pad * 2; c.height = SZ + pad * 2;
      const g = c.getContext("2d");
      g.translate(pad, pad);
      if (blur > 0) g.filter = `blur(${blur}px)`;
      const w = SZ * 0.86, h = SZ, r = rng(seed);
      const k1 = 0.9 + 0.2 * r(), k2 = 0.9 + 0.2 * r();
      const path = new Path2D();
      path.moveTo(w * 0.5, h * 0.97);
      path.bezierCurveTo(w * 0.18, h * 0.86, -w * 0.02, h * 0.52 * k1, w * 0.1, h * 0.2);
      path.bezierCurveTo(w * 0.17, h * 0.0, w * 0.38, h * 0.0, w * 0.5, h * 0.05);
      path.bezierCurveTo(w * 0.62, h * 0.0, w * 0.83, h * 0.0, w * 0.9, h * 0.2);
      path.bezierCurveTo(w * 1.02, h * 0.52 * k2, w * 0.82, h * 0.86, w * 0.5, h * 0.97);
      const [lo, mid, hi] = back ? [col[0], col[0], col[1]] : col;
      const gr = g.createRadialGradient(w * 0.5, h * 0.95, 4, w * 0.5, h * 0.6, h * 0.78);
      gr.addColorStop(0, hi); gr.addColorStop(0.45, mid); gr.addColorStop(1, lo);
      g.fillStyle = gr; g.fill(path);
      g.save(); g.clip(path);
      // soft sheen and cupped shading
      const sh = g.createLinearGradient(0, 0, w, h);
      sh.addColorStop(0, "rgba(255,250,246,.38)"); sh.addColorStop(0.45, "rgba(255,250,246,0)");
      sh.addColorStop(1, "rgba(80,10,30,.18)");
      g.fillStyle = sh; g.fillRect(0, 0, w, h);
      // fine veins from the base
      g.strokeStyle = back ? "rgba(255,255,255,.12)" : "rgba(90,15,35,.10)"; g.lineWidth = 1.1;
      for (let i = 0; i < 7; i++) { const a = -0.9 + i * 0.3 + (r() - 0.5) * 0.1;
        g.beginPath(); g.moveTo(w * 0.5, h * 0.95);
        g.quadraticCurveTo(w * 0.5 + Math.sin(a) * w * 0.25, h * 0.6, w * 0.5 + Math.sin(a) * w * 0.48, h * 0.12 + Math.abs(a) * h * 0.12); g.stroke(); }
      // rim light along the edge
      g.lineWidth = 3; g.strokeStyle = back ? "rgba(255,248,244,.25)" : "rgba(255,240,236,.30)"; g.stroke(path);
      g.restore();
      return c;
    };
    const BL = [0, 2.5, 7, 14];
    const S = COLS.map((col, ci) => [false, true].map(b => BL.map(bl => mkPetal(col, b, bl, 7 + ci * 31 + (b ? 5 : 0)))));
    const r = rng(4242), P = [];
    for (let i = 0; i < 46; i++) {
      const z = r();                               // 0 = at the lens, 1 = far wall
      let x = 40 + r() * 1000;
      if (z < 0.3 && x > 300 && x < 780) x = x < 540 ? x - 260 : x + 260;   // lens petals stay off his face
      P.push({ z, x, y0: 1150 - r() * 1900, v: lerp(1250, 520, z) * (0.85 + 0.3 * r()),
        sw: 30 + 60 * r(), sf: 2 + 3 * r(), sp: r() * 6.28, rot: r() * 6.28, spin: (r() - 0.5) * 5,
        fl: r() * 6.28, fls: 4 + 6 * r(), col: z < 0.2 ? (r() < 0.5 ? 0 : 2) : Math.floor(r() * 3) % 3, s: 0.8 + 0.4 * r() });
    }
    P.sort((a, b) => b.z - a.z);   // far first
    return { S, P, SZ };
  },
  frame(k, L, s) {
    L.cut(true);
    const lt = k.lt + 0.3, ex = k.out(0.3, iCubic);
    for (const p of s.P) {
      const behind = p.z > 0.55;
      const g = behind ? L.cb : L.cf;
      // depth: scale + depth-of-field level (focus plane ~ his distance, z ≈ 0.45)
      const sc = lerp(1.25, 0.32, p.z) * p.s;
      const dof = Math.abs(p.z - 0.45);
      const bi = p.z < 0.12 ? 3 : p.z < 0.25 ? 2 : dof > 0.4 ? 1 : 0;
      // fall + sway + the closing gust
      let y = p.y0 + p.v * lt + 180 * lt * lt;
      let x = p.x + Math.sin(lt * p.sf + p.sp) * p.sw + 60 * lt;
      x += ex * lerp(1300, 700, p.z); y -= ex * 160 * (1 - p.z);
      // arrival: the shower is carried in on a gust from the upper left
      const gi = 1 - oCubic(clamp(k.lt / 0.42));
      x -= gi * lerp(900, 600, p.z); y -= gi * lerp(800, 520, p.z);
      if (y < -200 || y > 2120 || x > 1300) continue;
      const fl = Math.cos(lt * p.fls + p.fl);              // 3D tumble around the petal's long axis
      const back = fl < 0 ? 1 : 0;
      const spr = s.S[p.col][back][bi];
      const rot = p.rot + p.spin * lt + ex * 3;
      let a = clamp(lerp(1, 0.75, p.z)) * (p.z < 0.12 ? 0.85 : 1);
      if (!behind) {   // front petals thin out as they pass his face, so it always stays readable
        const [hx, ht, hw, chin] = k.head;
        const fd = Math.hypot((x - hx) / (hw + 70 * sc), (y - (ht + chin) / 2) / ((chin - ht) / 2 + 70 * sc));
        a *= lerp(0.12, 1, clamp((fd - 0.8) / 0.5));
      }
      g.globalAlpha = a;
      g.setTransform(1, 0, 0, 1, x, y);
      g.rotate(rot);
      g.scale(sc, sc * Math.max(0.16, Math.abs(fl)));
      g.drawImage(spr, -spr.width / 2, -spr.height / 2);
    }
    for (const g of [L.cb, L.cf]) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; }
    // a breath of warmth on the set while it rains petals
    const e = k.env(0.3, 0.3, ioSine, ioSine);
    L.video({ filter: `saturate(${(1 + 0.05 * e).toFixed(3)}) brightness(${(1 + 0.02 * e).toFixed(3)})` });
  },
});
