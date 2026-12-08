// LED dot matrix: a black panel of tiny LEDs; each spoken word lights up in glowing dots, the current word in hot magenta.
VFX.style({
  id: "vi-led-matrix", name: "LED Matrix", bg: "violet", family: "format",
  fonts: ["Silkscreen"],
  desc: "A black LED panel with a grid of unlit dots; each word lights up dot by dot in glowing amber-white, the word being spoken in hot magenta.",
  use: "Event, gaming, retro-tech and announcement reels: reads like a stadium or station display board.",
  needs: [],
  render(c, S) {
    const { pg } = VI.page(S, { max: 4, chars: 18 });
    if (!pg) return;
    const pitch = 13, cols = 70, fsz = 8;
    const sm = U.layer("vi-led-s", cols, 40);
    const sc = sm.c; sc.font = U.font(fsz, "Silkscreen", 400); sc.textBaseline = "top";
    const ws = pg.words.map(w => ({ ...w, w: w.w.toUpperCase() }));
    const lines = U.lines(sc, ws, cols - 4, 5);
    const nl = Math.min(3, lines.length), rows = nl * 10 + 4;
    const act = U.activeIdx(S.words, S.lt);
    const PW = cols * pitch, PH = rows * pitch, X0 = 540 - PW / 2, Y0 = 1225 - PH / 2;
    const out = 1 - S.outP, inK = U.outCubic(U.inv(0, 0.3, S.lt));
    // draw lit words into small canvas (two passes: current word, others)
    const draw = (pred) => {
      const L = U.layer("vi-led-s", cols, rows); const lc = L.c; lc.font = U.font(fsz, "Silkscreen", 400); lc.textBaseline = "top"; lc.fillStyle = "#fff";
      lines.slice(0, nl).forEach((ln, li) => { const x0 = Math.round((cols - ln.width) / 2); ln.words.forEach(w => { if (S.lt >= w.t0 - 0.02 && pred(w)) lc.fillText(w.w, x0 + Math.round(w.x), 2 + li * 10 + 1); }); });
      return lc.getImageData(0, 0, cols, rows).data;
    };
    const dOther = draw(w => w.i !== act), dAct = draw(w => w.i === act);
    c.save(); c.globalAlpha = out * inK;
    // panel
    c.shadowColor = "rgba(0,0,0,0.6)"; c.shadowBlur = 40; c.shadowOffsetY = 16;
    U.rr(c, X0 - 26, Y0 - 26, PW + 52, PH + 52, 18); c.fillStyle = "#08060f"; c.fill(); c.shadowColor = "transparent";
    c.lineWidth = 3; c.strokeStyle = "#2c2448"; c.stroke();
    // unlit dots
    c.fillStyle = "rgba(120,100,170,0.16)";
    c.beginPath(); for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) c.rect(X0 + x * pitch + 3, Y0 + y * pitch + 3, 7, 7); c.fill();
    // lit dots on a layer, then glow
    const G = U.layer("vi-led-g");
    const fill = (d, col) => { G.c.fillStyle = col; G.c.beginPath(); for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { if (d[(y * cols + x) * 4 + 3] > 110) { G.c.moveTo(X0 + x * pitch + 6.5 + 5, Y0 + y * pitch + 6.5); G.c.arc(X0 + x * pitch + 6.5, Y0 + y * pitch + 6.5, 5, 0, 6.3); } } G.c.fill(); };
    fill(dOther, "#ffd9a8"); fill(dAct, "#ff4fd8");
    c.globalCompositeOperation = "lighter";
    c.save(); c.filter = "blur(10px)"; c.globalAlpha = out * inK * 0.9; c.drawImage(G.cv, 0, 0); c.restore();
    c.drawImage(G.cv, 0, 0);
    c.globalCompositeOperation = "source-over";
    // glass reflection
    const gr = c.createLinearGradient(0, Y0 - 26, 0, Y0 + PH * 0.5);
    gr.addColorStop(0, "rgba(255,255,255,0.08)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = gr; c.fillRect(X0 - 20, Y0 - 20, PW + 40, PH * 0.5);
    c.restore();
  },
});
