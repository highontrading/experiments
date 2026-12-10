// Peony Bloom: a large hand-drawn peony unfolds behind him, ring by ring, pale blush outer petals to a claret heart.
FX.def("pk_peony-bloom", {
  name: "Peony Bloom", cat: "decor",
  desc: "A huge drawn peony blooms open behind him: ruffled petals unfold ring by ring from pale blush to a deep claret heart with champagne stamens, breathes as it turns, then folds shut and sinks away.",
  use: "Beauty, spring drops, romance and 'glow-up' beats: whenever the frame should feel soft, lush and editorial.",
  needs: ["cut"],
  params: { label: "Paeonia", sub: "PEONY · Nº 04" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-glow", 0.0, -18], ["pv-shimmer", 0.08, -20], ["paper", 0.14, -24, -0.3], ["paper", 0.26, -24, 0.3], ["pv-chime", 0.42, -21], ["pv-reverse", 1.0, -22]],
  setup(L) {
    const P = this.params;
    // rings, outer -> inner: [count, length, width, base colour, mid, tip, angle offset]
    const rings = [
      [9, 410, 300, "#C25F72", "#EAAAB3", "#FCE6E4", 0],
      [8, 345, 262, "#B65468", "#E8A6B0", "#FADCDC", 21],
      [8, 272, 214, "#A0405A", "#DB8C9A", "#F4C7CB", 8],
      [7, 200, 166, "#8E2440", "#C96C7F", "#EBAEB6", 30],
      [6, 132, 116, "#6E1A31", "#A63E57", "#DE8E9B", 14],
      [5, 76, 74, "#5A1227", "#8E2440", "#C96C7F", 40],
    ];
    const petals = [];
    rings.forEach((rg, ri) => {
      const [n, len, wid, c0, c1, c2, off] = rg, r = rng(300 + ri * 17);
      for (let i = 0; i < n; i++) {
        const tops = []; const S = 5;
        for (let j = 0; j <= S; j++) tops.push(0.9 + (r() - 0.5) * 0.06 + (j % 2 ? 0.08 : 0));
        petals.push({ ri, a: (i / n) * 360 + off + (r() - 0.5) * 10, len: len * (0.9 + r() * 0.16), wid: wid * (0.88 + r() * 0.2),
          c0, c1, c2, tops, lean: (r() - 0.5) * 0.18 });
      }
    });
    const tag = el("div", "abs", L.OV);
    tag.style.cssText = "left:790px;top:1250px;white-space:nowrap;";
    tag.innerHTML = `<div style="font:italic 400 70px/1 var(--serif);color:var(--wine)">${P.label}</div>
      <div style="width:170px;height:1px;background:var(--faint);margin:16px 0 14px"></div>
      <div style="font:500 21px var(--mono);letter-spacing:.2em;color:var(--ink)"><span class="dot" style="width:9px;height:9px;margin-right:12px;vertical-align:2px;box-shadow:none"></span>${P.sub}</div>`;
    return { petals, tag };
  },
  frame(k, L, s) {
    L.cut(true);
    const g = L.cb, ex = k.out(0.22, iCubic);
    const hold = ioSine(clamp(k.lt / k.d));
    // two blooms, asymmetric: a hero flower bleeding off the right edge beside his head, a smaller one low left
    const blooms = [[858, 640, 1.0, 0, 1], [176, 1150, 0.56, 0.12, -1]];
    for (const [CX, CY, SC, DL, dir] of blooms) {
    const lt = k.lt - DL;
    g.save();
    g.translate(CX, CY);
    g.rotate(dir * (hold * 6 + ex * 24) * Math.PI / 180);
    const gs = SC * (1 + 0.035 * hold) * (1 - 0.35 * ex);
    g.scale(gs, gs);
    g.globalAlpha = 1 - ex;
    if (ex > 0.01) g.filter = `blur(${(ex * 10).toFixed(2)}px)`;
    for (const p of s.petals) {
      const pr = spring(lt - 0.02 - p.ri * 0.06, 0.72, 12);
      if (pr <= 0.001) continue;
      const ang = (p.a + (1 - pr) * 38) * Math.PI / 180;
      const sx = lerp(0.3, 1, pr), sy = lerp(0.12, 1, pr);
      g.save();
      g.rotate(ang);
      g.scale(sx, sy);
      const L0 = p.len, W0 = p.wid;
      // petal outline: rounded body, ruffled crown
      g.beginPath();
      g.moveTo(0, 0);
      g.bezierCurveTo(-W0 * 0.3, -L0 * 0.1, -W0 * 0.64, -L0 * 0.5, -W0 * 0.5, -L0 * p.tops[0]);
      const S = p.tops.length - 1;
      for (let j = 1; j <= S; j++) {
        const xa = lerp(-W0 * 0.5, W0 * 0.5, (j - 1) / S), xb = lerp(-W0 * 0.5, W0 * 0.5, j / S);
        g.quadraticCurveTo((xa + xb) / 2, -L0 * (p.tops[j] + 0.1 - Math.abs(j / S - 0.5) * 0.1), xb, -L0 * p.tops[j] * (1 - Math.abs(j / S - 0.5) * 0.03));
      }
      g.bezierCurveTo(W0 * 0.64, -L0 * 0.5, W0 * 0.3, -L0 * 0.1, 0, 0);
      g.closePath();
      const gr = g.createLinearGradient(0, 0, 0, -L0);
      gr.addColorStop(0, p.c0); gr.addColorStop(0.42, p.c1); gr.addColorStop(1, p.c2);
      g.shadowColor = "rgba(110,26,49,.30)"; g.shadowBlur = 26; g.shadowOffsetY = 10;
      g.globalAlpha = (1 - ex) * clamp(pr * 3);
      g.fillStyle = gr; g.fill();
      g.shadowColor = "transparent";
      // curl: one side in shade, the other catching daylight
      const cl = g.createLinearGradient(-W0 * 0.55, 0, W0 * 0.55, 0);
      cl.addColorStop(0, "rgba(110,26,49,.20)"); cl.addColorStop(0.45, "rgba(110,26,49,0)"); cl.addColorStop(0.7, "rgba(255,247,240,.16)"); cl.addColorStop(1, "rgba(110,26,49,.10)");
      g.fillStyle = cl; g.fill();
      // veins
      g.strokeStyle = "rgba(255,247,240,.22)"; g.lineWidth = 1.6 / Math.max(sx, 0.3);
      for (let v = -2; v <= 2; v++) { g.beginPath(); g.moveTo(0, -L0 * 0.08); g.quadraticCurveTo(v * W0 * 0.1, -L0 * 0.45, v * W0 * 0.2, -L0 * 0.8); g.stroke(); }
      // crown rim highlight
      g.strokeStyle = "rgba(255,250,246,.35)"; g.lineWidth = 2; g.stroke();
      g.restore();
    }
    // heart: champagne stamens
    const cp = spring(lt - 0.36, 0.6, 14);
    if (cp > 0.001) {
      g.globalAlpha = (1 - ex) * clamp(cp * 2);
      const r = rng(9);
      for (let i = 0; i < 26; i++) {
        const a = r() * Math.PI * 2, d = (8 + r() * 34) * cp, rr = 4 + r() * 4;
        const x = Math.cos(a) * d, y = Math.sin(a) * d;
        const sg = g.createRadialGradient(x - rr * 0.3, y - rr * 0.3, 0, x, y, rr);
        sg.addColorStop(0, "#F6E2B8"); sg.addColorStop(0.6, "#E2C18A"); sg.addColorStop(1, "#B8894A");
        g.fillStyle = sg; g.beginPath(); g.arc(x, y, rr, 0, Math.PI * 2); g.fill();
      }
    }
    g.restore();
    }
    g.globalAlpha = 1; g.filter = "none"; g.shadowColor = "transparent";
    const lt = k.lt;
    // botanical tag
    const ta = clamp((lt - 0.3) / 0.3), te = k.out(0.18);
    fx(s.tag, oCubic(ta) * (1 - te), (1 - oCubic(ta)) * 6 + te * 5, `translateY(${((1 - oExpo(ta)) * 26 - te * 12).toFixed(1)}px)`);
  },
});
