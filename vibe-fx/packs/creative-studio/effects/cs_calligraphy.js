// Calligraphy: a cream laid-paper card rises; a dip-pen nib writes "lovely" in copperplate (hairline upstrokes,
// swelling downstrokes), glossy wet ink pools behind the nib and dries to a matte iron-gall brown; a vermilion seal stamps.
FX.def("cs_calligraphy", {
  name: "Calligraphy", cat: "text",
  desc: "A cream laid-paper card rises and a brass dip-pen nib writes 'lovely' in copperplate, hairline upstrokes swelling into heavy downstrokes; glossy wet ink pools behind the nib and dries to matte iron-gall brown before a small vermilion seal stamps the corner.",
  use: "Compliments, reactions, elegant sign-offs or any single word that should feel handwritten and personal.",
  needs: [],
  pre: 0.02, post: 0.1,
  sfx: [["paper", 0.0, -17, -0.2], ["pv-swipe", 0.02, -22, -0.2], ["pv-typing", 0.16, -27, 0.1], ["paper", 0.5, -26, 0.2], ["pv-tick", 0.84, -20, 0.3], ["pv-thump", 0.88, -19, 0.3]],
  setup(L) {
    // copperplate centreline "lovely" (unslanted units: x-height 1, baseline 0, y up)
    const K = [[-0.35, 0.05], [0.0, 0.3], [0.45, 1.25], [0.78, 2.0], [0.74, 2.36], [0.55, 2.42], [0.4, 2.2], [0.38, 1.5], [0.43, 0.6], [0.55, 0.1], [0.75, 0.0], [1.0, 0.28], [1.22, 0.78],
      [1.5, 1.0], [1.34, 0.9], [1.24, 0.5], [1.34, 0.08], [1.58, 0.0], [1.8, 0.2], [1.84, 0.65], [1.72, 0.97], [1.56, 1.0], [1.66, 0.9], [1.9, 0.92], [2.14, 0.96],
      [2.3, 0.9], [2.4, 0.5], [2.5, 0.06], [2.58, 0.0], [2.9, 0.5], [3.14, 1.0], [3.06, 0.9], [3.14, 0.86], [3.26, 0.74], [3.34, 0.56],
      [3.62, 0.6], [4.08, 0.88], [3.98, 1.04], [3.72, 0.96], [3.52, 0.6], [3.5, 0.14], [3.72, 0.0], [4.04, 0.3], [4.4, 0.78],
      [4.87, 1.45], [5.14, 2.1], [5.08, 2.38], [4.88, 2.42], [4.74, 2.15], [4.74, 1.4], [4.80, 0.5], [4.92, 0.08], [5.12, 0.0], [5.37, 0.3], [5.52, 0.8],
      [5.62, 0.96], [5.66, 0.6], [5.80, 0.1], [6.02, 0.0], [6.22, 0.3], [6.38, 0.96], [6.32, 0.2], [6.22, -0.6], [6.06, -1.2], [5.86, -1.36], [5.74, -1.1], [5.90, -0.6], [6.32, -0.14], [6.72, 0.3], [6.98, 0.56]];
    // Catmull-Rom sampling
    const pts = [];
    for (let i = 0; i < K.length - 1; i++) {
      const p0 = K[Math.max(0, i - 1)], p1 = K[i], p2 = K[i + 1], p3 = K[Math.min(K.length - 1, i + 2)];
      const n = Math.max(6, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) * 40));
      for (let j = 0; j < n; j++) { const t = j / n, t2 = t * t, t3 = t2 * t;
        const f = (a, b, c, d) => 0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
        pts.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]); }
    }
    pts.push(K[K.length - 1]);
    // to screen: x-height 64 px, slant 34deg, origin
    const XH = 76, SL = Math.tan(34 * Math.PI / 180), OX = 262, OY = 1376;
    const S = pts.map(([x, y]) => [OX + (x + y * SL) * XH * 0.92, OY - y * XH]);
    // cumulative length + pointed-pen width (swells on downstrokes along the slant axis)
    const len = [0]; for (let i = 1; i < S.length; i++) len.push(len[i - 1] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]));
    const ax = Math.sin(34 * Math.PI / 180), ay = Math.cos(34 * Math.PI / 180);   // slant axis pointing down-left
    const wid = S.map((p, i) => { const q = S[Math.min(S.length - 1, i + 1)], o = S[Math.max(0, i - 1)];
      const dx = q[0] - o[0], dy = q[1] - o[1], m = Math.hypot(dx, dy) || 1;
      const down = clamp((-dx * ax + dy * ay) / m); return 2.6 + 9.6 * Math.pow(down, 1.8); });
    // smooth widths
    const W2 = wid.map((w, i) => { let a = 0, n = 0; for (let j = -3; j <= 3; j++) { const v = wid[i + j]; if (v !== undefined) { a += v; n++; } } return a / n; });
    // paper card
    const card = el("div", "abs", L.IF);
    const pc = document.createElement("canvas"); pc.width = 800; pc.height = 344; const pg = pc.getContext("2d"), r = rng(77);
    const bg = pg.createLinearGradient(0, 0, 800, 330); bg.addColorStop(0, "#F7EFE1"); bg.addColorStop(1, "#EADCC4"); pg.fillStyle = bg; pg.fillRect(0, 0, 800, 344);
    for (let x = 10; x < 800; x += 26) { pg.fillStyle = "rgba(120,90,50,.045)"; pg.fillRect(x, 0, 1.4, 330); }          // chain lines
    for (let y = 0; y < 330; y += 3) { pg.fillStyle = `rgba(120,90,50,${(0.012 + r() * 0.012).toFixed(3)})`; pg.fillRect(0, y, 800, 1); } // laid lines
    for (let i = 0; i < 2500; i++) { pg.fillStyle = `rgba(${r() < 0.5 ? "110,80,45" : "255,252,244"},${(r() * 0.07).toFixed(3)})`; pg.fillRect(r() * 800, r() * 330, 1 + r() * 2, 1); }
    pg.strokeStyle = "rgba(200,167,122,.5)"; pg.lineWidth = 1; pg.beginPath(); pg.moveTo(48, 226); pg.lineTo(752, 226); pg.stroke();   // pencil baseline guide
    card.style.cssText = `left:140px;top:1150px;width:800px;height:344px;background:url(${pc.toDataURL("image/jpeg", 0.92)}) 0 0/100% 100%;border-radius:4px;
      box-shadow:0 30px 60px rgba(24,12,4,.5),0 6px 16px rgba(24,12,4,.35),inset 0 0 0 1px rgba(160,120,70,.18);transform-origin:50% 100%;`;
    card.innerHTML = `<div style="position:absolute;left:48px;bottom:26px;font:500 20px var(--mono);letter-spacing:.2em;color:rgba(60,40,22,.55)">Nº 07 · COPPERPLATE</div>
      <div class="seal" style="position:absolute;right:44px;bottom:20px;width:42px;height:42px;border-radius:5px;background:radial-gradient(circle at 60% 35%,#EE7A55,#E4572E 55%,#B8401F);
        box-shadow:0 2px 3px rgba(60,20,8,.4),inset 0 0 0 2px rgba(255,220,200,.25);display:flex;align-items:center;justify-content:center;font:italic 400 26px/1 var(--serif);color:#F7E6D6">b</div>`;
    const cv = el("canvas", "", card); cv.width = 800; cv.height = 344; cv.style.cssText = "position:absolute;left:0;top:0;";
    const pen = el("canvas", "", L.IF); pen.width = 520; pen.height = 520; pen.style.cssText = "position:absolute;left:0;top:0;transform-origin:0 0;";
    // draw the dip pen once: nib tip at (20, 20), holder running down-right
    const g = pen.getContext("2d");
    g.save(); g.translate(20, 20); g.rotate(Math.atan2(0.78, 1)); g.scale(1.25, 1.25);
    // holder (black lacquer with a highlight on the window side)
    const hg = g.createLinearGradient(0, -13, 0, 13); hg.addColorStop(0, "#5A4636"); hg.addColorStop(0.35, "#1E140D"); hg.addColorStop(0.8, "#0F0A06"); hg.addColorStop(1, "#3A2A1E");
    g.fillStyle = hg; g.beginPath(); g.moveTo(96, -11); g.lineTo(220, -12); g.quadraticCurveTo(232, 0, 220, 12); g.lineTo(96, 11); g.closePath(); g.fill();
    g.fillStyle = "rgba(255,236,205,.28)"; g.fillRect(110, -9, 108, 2.4);
    // brass ferrule
    const fgd = g.createLinearGradient(0, -12, 0, 12); fgd.addColorStop(0, "#FFF0D2"); fgd.addColorStop(0.4, "#E3C08A"); fgd.addColorStop(0.75, "#A97B42"); fgd.addColorStop(1, "#F3D9A6");
    g.fillStyle = fgd; g.fillRect(60, -11, 40, 22);
    g.fillStyle = "rgba(60,40,15,.35)"; [70, 80, 90].forEach(x => g.fillRect(x, -11, 1.5, 22));
    // steel nib with slit and vent hole
    const ng = g.createLinearGradient(0, -9, 0, 9); ng.addColorStop(0, "#E9E2D6"); ng.addColorStop(0.5, "#9C948A"); ng.addColorStop(1, "#5E574F");
    g.fillStyle = ng; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(26, -3, 62, -9); g.lineTo(62, 9); g.quadraticCurveTo(26, 3, 0, 0); g.fill();
    g.strokeStyle = "rgba(30,20,10,.75)"; g.lineWidth = 1; g.beginPath(); g.moveTo(1, 0); g.lineTo(36, 0); g.stroke();
    g.fillStyle = "#2A1E15"; g.beginPath(); g.arc(38, 0, 2.4, 0, 6.283); g.fill();
    g.fillStyle = "rgba(20,12,6,.9)"; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(8, -1.2, 16, -2.2); g.lineTo(16, 2.2); g.quadraticCurveTo(8, 1.2, 0, 0); g.fill();   // inked tip
    g.restore();
    return { S, len, W: W2, total: len[len.length - 1], card, cv, cg: cv.getContext("2d"), pen, seal: card.querySelector(".seal"), cx: 140, cy: 1150 };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const inP = spring(lt, 0.7, 13), outP = iCubic(clamp((lt - (d - 0.18)) / 0.18));
    fx(s.card, clamp(lt / 0.08) * (1 - outP), outP * 3, `translateY(${((1 - inP) * 120 + outP * 60).toFixed(1)}px) rotate(${(-1.6 + (1 - inP) * 3).toFixed(2)}deg)`);
    // writing progress along the stroke (eases at the start, steady, decelerates at the flourish)
    const W0 = 0.14, W1 = 0.84;
    const wp = ioSine(clamp((lt - W0) / (W1 - W0)));
    const L0 = wp * s.total;
    const g = s.cg; g.clearRect(0, 0, 800, 344);
    const S = s.S, len = s.len, Wd = s.W, ox = s.cx, oy = s.cy;
    let last = 0;
    // ink: dried colour for old strokes, glossy wet ink near the nib (time since written ~ distance behind the nib)
    const speed = s.total / (W1 - W0);
    for (let i = 0; i < S.length; i++) {
      if (len[i] > L0) break; last = i;
      const age = (L0 - len[i]) / speed + Math.max(0, lt - W1);   // seconds since this point was written
      const wet = clamp(1 - age / 0.42);
      const x = S[i][0] - ox, y = S[i][1] - oy, w = Wd[i] * (1 + 0.12 * wet);
      const R = lerp(70, 22, wet), G = lerp(46, 14, wet), B = lerp(28, 8, wet);
      g.fillStyle = `rgb(${R | 0},${G | 0},${B | 0})`;
      g.beginPath(); g.arc(x, y, w / 2, 0, 6.283); g.fill();
    }
    // wet sheen on the freshest ink (window light from the right)
    g.lineCap = "round";
    for (let i = 1; i <= last; i++) {
      const age = (L0 - len[i]) / speed + Math.max(0, lt - W1); const wet = clamp(1 - age / 0.42);
      if (wet <= 0 || Wd[i] < 3.5) continue;
      const w = Wd[i], w0 = Wd[i - 1];
      g.strokeStyle = `rgba(255,236,210,${(0.26 * wet * clamp((w - 3.5) / 4)).toFixed(3)})`; g.lineWidth = w * 0.16;
      g.beginPath(); g.moveTo(S[i - 1][0] - ox + w0 * 0.24, S[i - 1][1] - oy - w0 * 0.1); g.lineTo(S[i][0] - ox + w * 0.24, S[i][1] - oy - w * 0.1); g.stroke();
    }
    // ink pool at the nib while writing, and at the final flourish (absorbs as it dries)
    const nib = S[last];
    if (wp > 0) {
      const pool = lt < W1 ? 1 : clamp(1 - (lt - W1) / 0.3);
      g.fillStyle = `rgba(20,12,6,${(0.85 * pool).toFixed(3)})`; g.beginPath(); g.ellipse(nib[0] - ox, nib[1] - oy, 4.5 * pool + 1, 3.6 * pool + 1, 0.6, 0, 6.283); g.fill();
      g.fillStyle = `rgba(255,240,220,${(0.5 * pool).toFixed(3)})`; g.beginPath(); g.arc(nib[0] - ox + 1.6, nib[1] - oy - 1.4, 1.3 * pool, 0, 6.283); g.fill();
    }
    // pen: tip follows the nib, slight pressure bob; lifts and leaves after writing
    const lift = oCubic(clamp((lt - W1) / 0.22));
    const pin = oCubic(clamp((lt - 0.04) / 0.14));
    const press = 1 - 0.04 * (Wd[last] / 12);
    const px = nib[0] + lift * 220 + (1 - pin) * 200, py = nib[1] + lift * 160 + (1 - pin) * 180 - 2;
    fx(s.pen, pin * (1 - lift) * (1 - outP), lift * 2, `translate(${(px - 20 * press).toFixed(1)}px,${(py - 20).toFixed(1)}px) scale(${press.toFixed(3)})`);
    s.pen.style.filter = `drop-shadow(-14px 16px 10px rgba(24,12,4,${(0.35 * (1 - lift)).toFixed(2)}))`;
    // seal stamps in
    const sp = clamp((lt - 0.86) / 0.16);
    const ss = sp <= 0 ? 0 : 1 + 0.5 * (1 - oBack(sp, 2.6));
    fx(s.seal, sp > 0 ? clamp(sp * 3) : 0, 0, `scale(${ss.toFixed(3)}) rotate(${(-8 + 8 * oCubic(sp)).toFixed(2)}deg)`);
  },
});
