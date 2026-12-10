// Throw Blanket: a chunky knitted throw (oatmeal wool, sage stripes, fringed hem) is tossed over the lens from the left,
// drapes and settles with soft vertical folds, then is yanked up and away to the top-right, revealing the room again.
// Cloth is faked with vertical strips of a pre-rendered knit texture, each displaced by the hem curve, with fold shading.
FX.def("ls_throw-blanket", {
  name: "Throw Blanket", cat: "frame",
  desc: "A chunky oatmeal knit throw with sage stripes and a fringed hem is tossed over the camera, drapes into soft folds with its woven label showing, then is pulled up and away to reveal the scene.",
  use: "A cosy full-frame transition: switching topics, 'let's get comfortable', a reveal after a pause, or bridging two clips.",
  needs: [],
  params: { tag: "Lamp Hour", tag2: "MERINO · Nº 12" },
  pre: 0.02, post: 0.06,
  sfx: [["pv-whoosh", 0.0, -14, -0.5], ["paper", 0.18, -18, -0.2], ["pv-thump", 0.3, -20, 0], ["pv-pad", 0.36, -26, 0], ["pv-swipe", 0.64, -15, 0.4], ["pv-whoosh", 0.7, -19, 0.5]],
  setup(L) {
    const TW = 1180, TH = 2400, CW = 72, RH = 46;
    const tx = document.createElement("canvas"); tx.width = TW; tx.height = TH;
    const g = tx.getContext("2d"), r = rng(4242);
    g.fillStyle = "#5E4D3A"; g.fillRect(0, 0, TW, TH);
    const rows = Math.ceil(TH / RH), cols = Math.ceil(TW / CW);
    const stripe = (row) => { const fromHem = rows - 1 - row; return (fromHem >= 3 && fromHem <= 4) || fromHem === 7 || (fromHem >= 40 && fromHem <= 41); };
    // stockinette: columns of V stitches; rows are painted bottom-up so each row's V tips tuck over the tops of the row
    // below, the way real knit stitches interlock (no scallop rows)
    for (let row = rows - 1; row >= 0; row--) for (let c = 0; c < cols; c++) {
      const x = c * CW + (row % 2 ? 0 : 0), y = row * RH;
      const sg = stripe(row);
      [[-1, 23], [1, 49]].forEach(([dir, ox]) => {
        g.save(); g.translate(x + ox, y + 26); g.rotate(dir * 0.62);
        const gr = g.createRadialGradient(-dir * 4, -12, 2, 0, 2, 34);
        if (sg) { gr.addColorStop(0, "#8E9E78"); gr.addColorStop(0.55, "#62734F"); gr.addColorStop(1, "#33402A"); }
        else { gr.addColorStop(0, "#EEE1C7"); gr.addColorStop(0.55, "#CDB894"); gr.addColorStop(1, "#7A6448"); }
        g.shadowColor = "rgba(30,20,10,.55)"; g.shadowBlur = 6; g.shadowOffsetY = 4;
        g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, 15, 33, 0, 0, Math.PI * 2); g.fill(); g.shadowColor = "transparent";
        // plied yarn twist lines
        g.strokeStyle = sg ? "rgba(40,48,30,.35)" : "rgba(120,96,64,.32)"; g.lineWidth = 1.2;
        for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(-11, k * 9 - 7); g.quadraticCurveTo(0, k * 9, 11, k * 9 + 7); g.stroke(); }
        g.restore();
      });
    }
    for (let i = 0; i < 9000; i++) {   // fuzzy fibres
      const x = r() * TW, y = r() * TH, a = r() * Math.PI, l = 3 + r() * 7;
      g.strokeStyle = `rgba(255,246,228,${(0.05 + r() * 0.1).toFixed(3)})`; g.lineWidth = 0.7;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    }
    const cv = el("canvas", "", L.TOP); cv.width = 1080; cv.height = 1920;
    cv.style.cssText = "position:absolute;left:0;top:0;filter:blur(.5px);";
    return { tx, TW, TH, cv };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, P = this.params;
    const c = s.cv.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 1080, 1920);
    if (lt >= d) return;
    // hem curve e(x): toss in from the top-left, settle, then yank up to the top-right
    const fall = clamp((lt - 0.0) / 0.34), fE = oQuint(fall);
    const pull = clamp((lt - 0.54) / 0.38), pE = ioCubic(pull);
    const settle = spring(lt - 0.3, 0.42, 16);
    const swing = (1 - clamp((lt - 0.3) / 0.5));
    const e = (x) => {
      let y = lerp(-260, 2010, fE) + (1 - fE) * (540 - x) * 0.9;                    // diagonal arrival, left first
      y += Math.sin(x * 0.009 + lt * 7) * 34 * (1 - fE * 0.7) + Math.sin(x * 0.021 - lt * 5) * 12;
      y += (fall >= 1 ? (1 - settle) * 40 * Math.sin(x * 0.006) : 0) * swing;
      if (pull > 0) y = lerp(y, -900 - (x - 540) * 1.1, pE) - Math.sin(Math.PI * pull) * 120 * (x / 1080);
      return y;
    };
    // vertical fold field (shading + slight compression)
    const foldA = 0.6 + 0.4 * (1 - settle) + 0.5 * Math.sin(Math.PI * pull);
    const fold = (x) => Math.sin(x * 0.011 + 1.3 + lt * 1.2) * 0.6 + Math.sin(x * 0.027 - lt * 2.4) * 0.3 + Math.sin(x * 0.0043 + 0.5) * 0.5;
    const SW = 12, N = Math.ceil(1080 / SW);
    // hem shadow on the footage below the cloth
    for (let i = 0; i < N; i++) {
      const x = i * SW, ey = e(x + SW / 2);
      if (ey < -40) continue;
      const g = c.createLinearGradient(0, ey, 0, ey + 90);
      g.addColorStop(0, "rgba(18,10,4,.5)"); g.addColorStop(1, "rgba(18,10,4,0)");
      c.fillStyle = g; c.fillRect(x, ey, SW, 90);
    }
    const push = 1 + 0.03 * oCubic(clamp((lt - 0.3) / 0.4)) * (1 - pE);
    c.save(); c.translate(540, 960); c.scale(push, push); c.translate(-540, -960);
    for (let i = 0; i < N; i++) {
      const x = i * SW, ey = e(x + SW / 2);
      if (ey < -20) continue;
      const fx = fold(x), dfx = fold(x + 6) - fold(x - 6);
      const sx = clamp(x + 30 + fx * 16 * foldA, 0, s.TW - SW);
      c.drawImage(s.tx, sx, 0, SW, s.TH, x, ey - s.TH, SW + 0.6, s.TH);
      // fold shading: the side of each fold that faces away from the lamps darkens
      const sh = dfx * 6 * foldA;
      c.fillStyle = sh > 0 ? `rgba(255,230,196,${clamp(sh * 0.3, 0, 0.22).toFixed(3)})` : `rgba(24,14,6,${clamp(-sh * 0.7, 0, 0.6).toFixed(3)})`;
      c.fillRect(x, Math.max(0, ey - s.TH), SW + 0.6, Math.min(1920, ey) - Math.max(0, ey - s.TH));
    }
    // warm lamp-side falloff across the cloth (lit from the left lamp)
    const top = Math.min(e(0), e(540), e(1080));
    if (top > -20) {
      const lg = c.createRadialGradient(150, 500, 60, 400, 900, 1500);
      lg.addColorStop(0, "rgba(255,160,80,.16)"); lg.addColorStop(0.45, "rgba(0,0,0,0)"); lg.addColorStop(1, "rgba(20,10,4,.5)");
      c.globalCompositeOperation = "source-atop"; c.fillStyle = lg; c.fillRect(0, 0, 1080, 1920);
      c.globalCompositeOperation = "source-over";
    }
    // fringe along the hem
    for (let x = 6; x < 1080; x += 18) {
      const ey = e(x); if (ey < -60 || ey > 1990) continue;
      const sw = Math.sin(x * 0.3 + lt * 9) * 6 + (pull > 0 ? -10 * Math.sin(Math.PI * pull) : 8 * (1 - fE));
      c.strokeStyle = "#CDBB98"; c.lineWidth = 4.5; c.lineCap = "round";
      c.beginPath(); c.moveTo(x, ey - 4); c.quadraticCurveTo(x + sw * 0.4, ey + 22, x + sw, ey + 44); c.stroke();
      c.strokeStyle = "rgba(90,70,45,.35)"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x + 1.5, ey); c.quadraticCurveTo(x + sw * 0.4 + 1.5, ey + 22, x + sw + 1, ey + 42); c.stroke();
    }
    // woven label sewn into the cloth (rides with the strip it sits on)
    const lx = 150, ly = e(lx + 90) - 760;
    if (ly > -80 && ly < 1920) {
      c.save(); c.translate(lx, ly); c.rotate(-0.02);
      c.shadowColor = "rgba(18,10,4,.45)"; c.shadowBlur = 10; c.shadowOffsetY = 4;
      c.fillStyle = "#2B2219"; c.beginPath(); c.roundRect(0, 0, 220, 74, 6); c.fill();
      c.shadowColor = "transparent";
      c.strokeStyle = "rgba(246,238,223,.35)"; c.setLineDash([5, 4]); c.lineWidth = 1.5; c.strokeRect(7, 7, 206, 60); c.setLineDash([]);
      c.fillStyle = "#F6EEDF"; c.font = "400 30px Serif"; c.textAlign = "center"; c.fillText(P.tag, 110, 38);
      c.fillStyle = "rgba(246,238,223,.62)"; c.font = "500 12px Mono"; c.fillText(P.tag2, 110, 58);
      c.restore();
    }
    c.restore();
  },
});
