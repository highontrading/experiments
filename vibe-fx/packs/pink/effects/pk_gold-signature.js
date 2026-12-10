// Gold Signature: a champagne-gold signature writes itself across the lower frame with real pen pressure, then a foil glint runs along it.
FX.def("pk_gold-signature", {
  name: "Gold Signature", cat: "text",
  desc: "A champagne-gold foil signature writes itself across the lower frame with real pen pressure (thick downstrokes, hairline upstrokes) and a sweeping underline, the i is dotted in ember, then a bright foil glint travels the whole autograph.",
  use: "Sign-offs, 'approved by', personal brand moments, signature looks or anything that should feel authored and luxurious.",
  needs: [],
  params: { label: "AUTHENTIC|Nº 0326 · BLUSH" },
  pre: 0.02, post: 0.12,
  sfx: [["pv-glow", 0.0, -20], ["pv-typing", 0.04, -27], ["pv-swipe", 0.08, -22, -0.3], ["pv-swipe", 0.46, -22, 0.3], ["pv-pop3", 0.5, -20, -0.2], ["pv-shimmer", 0.7, -17, 0.2], ["pv-reverse", 1.02, -22]],
  setup(L) {
    const P = this.params;
    // signature strokes in local px (baseline y = 0); smoothed with Catmull-Rom
    const S = [
      [[-14, -112], [8, -146], [30, -138], [50, -88], [68, -32], [84, 0], [101, -42], [124, -118], [150, -176], [176, -198], [188, -182], [170, -160]],
      [[150, -20], [168, -54], [181, -68], [186, -40], [193, -10], [206, 0], [224, -22], [251, -92], [274, -190], [268, -216], [252, -204], [248, -150],
        [249, -62], [255, -10], [271, 2], [293, -16], [302, -46], [291, -63], [270, -50], [262, -30], [292, -28], [330, -40], [352, -62], [344, -80],
        [323, -74], [311, -44], [318, -12], [342, 2], [378, -8], [414, -36], [456, -62], [496, -72], [528, -64]],
      [[30, 60], [170, 42], [340, 30], [500, 26], [622, 30], [664, 42], [646, 56], [602, 50]],
    ];
    const SC = 1.16, OX = 176, OY = 1352;
    const cr = (p0, p1, p2, p3, t) => { const t2 = t * t, t3 = t2 * t;
      return [0, 1].map(i => 0.5 * ((2 * p1[i]) + (-p0[i] + p2[i]) * t + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * t2 + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * t3)); };
    const strokes = [];
    let total = 0;
    S.forEach((pts, si) => {
      const P2 = pts.map(([x, y]) => [OX + x * SC, OY + y * SC]);
      const ext = [P2[0], ...P2, P2[P2.length - 1]];
      const out = [];
      for (let i = 1; i < ext.length - 2; i++) for (let j = 0; j < 14; j++) out.push(cr(ext[i - 1], ext[i], ext[i + 1], ext[i + 2], j / 14));
      out.push(P2[P2.length - 1]);
      const pts2 = []; let len = total;
      for (let i = 0; i < out.length; i++) {
        if (i) len += Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]);
        pts2.push({ x: out[i][0], y: out[i][1], l: len });
      }
      // pen pressure: downstrokes heavy, upstrokes hairline
      for (let i = 0; i < pts2.length; i++) { const a = pts2[Math.max(0, i - 1)], b = pts2[Math.min(pts2.length - 1, i + 1)];
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
        pts2[i].w0 = 2.8 + 9.6 * clamp((dy / d + 0.15) / 1.15) * (si === 2 ? 0.55 : 1); }
      for (let pass = 0; pass < 3; pass++) for (let i = 1; i < pts2.length - 1; i++) pts2[i].w0 = (pts2[i - 1].w0 + pts2[i].w0 * 2 + pts2[i + 1].w0) / 4;
      // taper the ends
      const L0 = pts2[0].l, L1 = pts2[pts2.length - 1].l;
      pts2.forEach(p => { p.w = p.w0 * clamp((p.l - L0) / 24 + 0.25) * clamp((L1 - p.l) / 40 + 0.15); });
      strokes.push(pts2); total = len + 60;   // pen lift
    });
    const lab = el("div", "abs", L.OV);
    const [a, b] = P.label.split("|");
    lab.style.cssText = "left:72px;top:1052px;font:500 22px/1.7 var(--mono);letter-spacing:.22em;color:var(--wine);white-space:nowrap;";
    lab.innerHTML = `<div style="width:120px;height:2px;margin-bottom:16px;background:linear-gradient(90deg,#E2C18A,#B8894A)"></div><div style="color:var(--ink);font-weight:700">${a}</div><div>${b}</div>`;
    const g = L.cf;
    const grad = g.createLinearGradient(OX, OY - 240, OX + 760, OY + 80);
    [[0, "#F6E2B0"], [0.18, "#C99A55"], [0.36, "#8A5D28"], [0.52, "#E9CB8E"], [0.7, "#B8894A"], [0.86, "#7E5424"], [1, "#E2C18A"]].forEach(([o, c]) => grad.addColorStop(o, c));
    return { strokes, total, lab, grad, dot: { x: OX + 190 * SC, y: OY - 116 * SC } };
  },
  draw(g, s, upto, style, w = 1) {
    g.strokeStyle = style; g.lineCap = "round"; g.lineJoin = "round";
    for (const st of s.strokes) {
      if (st[0].l > upto) break;
      for (let i = 1; i < st.length; i++) {
        const a = st[i - 1], b = st[i];
        if (a.l > upto) break;
        let bx = b.x, by = b.y;
        if (b.l > upto) { const f = (upto - a.l) / (b.l - a.l); bx = a.x + (b.x - a.x) * f; by = a.y + (b.y - a.y) * f; }
        g.lineWidth = ((a.w + b.w) / 2) * w;
        g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(bx, by); g.stroke();
      }
    }
  },
  frame(k, L, s) {
    const lt = k.lt, ex = k.out(0.2, iCubic);
    const wp = ioSine(clamp((lt - 0.03) / 0.66));
    const upto = wp * s.total;
    const alpha = clamp(lt / 0.05) * (1 - ex);
    const lp = oExpo(clamp((lt - 0.2) / 0.4));
    fx(s.lab, lp * (1 - ex), 0, `translateX(${((1 - lp) * -26).toFixed(1)}px)`);
    if (alpha <= 0) return;
    if (!s.off) { s.off = document.createElement("canvas"); s.off.width = 1080; s.off.height = 760; s.sh = document.createElement("canvas"); s.sh.width = 1080; s.sh.height = 760; }
    const YO = 900;   // offscreen canvases cover y 900..1660
    const o = s.off.getContext("2d"), h = s.sh.getContext("2d");
    o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, 1080, 760); o.translate(0, -YO);
    h.setTransform(1, 0, 0, 1, 0, 0); h.clearRect(0, 0, 1080, 760); h.translate(0, -YO);
    // letterpress shadow (claret, never black), blurred once when composited
    this.draw(h, s, upto, "rgba(90,19,42,.9)", 1.15);
    // bronze edge, foil body, inner specular hairline
    this.draw(o, s, upto, "#6A4318", 1.28);
    this.draw(o, s, upto, s.grad, 1);
    o.save(); o.translate(-0.8, -1.2); o.globalAlpha = 0.55; this.draw(o, s, upto, "#FFF3D6", 0.28); o.restore();
    // foil glint: a bright band travelling along the signature after it is written
    const gp = ioCubic(clamp((lt - 0.66) / 0.42));
    if (gp > 0 && gp < 1) {
      const gx = lerp(80, 1060, gp);
      const gl = o.createLinearGradient(gx - 140, 1000, gx + 140, 1500);
      gl.addColorStop(0, "rgba(255,248,228,0)"); gl.addColorStop(0.5, "rgba(255,250,236,.95)"); gl.addColorStop(1, "rgba(255,248,228,0)");
      this.draw(o, s, upto, gl, 0.8);
    }
    // ember dot on the i (lands when the pen passes it)
    if (lt > 0.36) { const dp = spring(lt - 0.36, 0.45, 22);
      o.fillStyle = "#FF5A1F"; o.beginPath(); o.arc(s.dot.x, s.dot.y, Math.max(0, 9 * dp), 0, Math.PI * 2); o.fill(); }
    // pen tip glint while writing
    if (wp > 0 && wp < 1) {
      let tip = null;
      for (const st of s.strokes) for (const p of st) if (p.l <= upto) tip = p;
      if (tip) { const r = 16, rg = o.createRadialGradient(tip.x, tip.y, 0, tip.x, tip.y, r);
        rg.addColorStop(0, "rgba(255,246,220,.95)"); rg.addColorStop(1, "rgba(255,230,180,0)");
        o.fillStyle = rg; o.beginPath(); o.arc(tip.x, tip.y, r, 0, Math.PI * 2); o.fill(); }
    }
    const g = L.cf, dy = YO - ex * 30;
    g.save();
    g.globalAlpha = alpha * 0.55; g.filter = `blur(${(5 + ex * 5).toFixed(1)}px)`; g.drawImage(s.sh, 2, dy + 5);
    g.globalAlpha = alpha; g.filter = ex > 0.01 ? `blur(${(ex * 5).toFixed(2)}px)` : "none"; g.drawImage(s.off, 0, dy);
    g.restore();
  },
});
