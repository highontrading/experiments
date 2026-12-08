// Protest Sign: a corrugated cardboard placard on a stick, the line hand-painted on it word by word.
VFX.style({
  id: "prr-protest-sign", name: "Protest Sign", bg: "rouge-red", family: "material", collection: "poster",
  fonts: ["Rock Salt", "Inter"],
  desc: "A beat-up cardboard placard on a wooden stick bobs up in front of him and the line is hand-lettered onto it in thick black paint as he speaks, the key word underlined in tomato.",
  use: "Opinions, demands, unpopular takes and rallying cries.",
  needs: [], assets: PRR.ALL,
  render(c, S) {
    const K = PRR.C, lt = S.lt, out = PRR.out(S);
    const up = U.outBack(U.inv(0.0, 0.42, lt), 1.4);
    const sw = 880, sh = 560;
    const cx = S.W / 2 + 10, cy = Math.max(S.head.y1 + 560, 1150) + (1 - up) * 900;
    const rot = -0.04 + Math.sin(S.t * 1.7) * 0.018;
    c.save(); c.globalAlpha = out; c.translate(cx, cy); c.rotate(rot);
    // stick
    const sg = c.createLinearGradient(-22, 0, 22, 0); sg.addColorStop(0, "#6b4a2a"); sg.addColorStop(0.5, "#a77d4c"); sg.addColorStop(1, "#5a3c20");
    c.fillStyle = sg; c.shadowColor = "rgba(0,0,0,0.5)"; c.shadowBlur = 20; c.fillRect(-22, 0, 44, 900);
    // board
    c.shadowColor = "rgba(10,0,2,0.6)"; c.shadowBlur = 34; c.shadowOffsetY = 20;
    PRR.tornPath(c, -sw / 2, -sh / 2, sw, sh, 5, 3, 14, [0, 1, 1, 0]);
    c.fillStyle = "#b98a58"; c.fill(); c.shadowColor = "transparent";
    c.save(); c.clip();
    const cb = PRR.img(S, "cardboard.jpg");
    if (cb) { c.globalCompositeOperation = "multiply"; c.fillStyle = PRR.pat(c, cb, 0, 0, 0.9); c.fillRect(-sw, -sh, sw * 2, sh * 2); c.globalCompositeOperation = "source-over"; }
    // dented crease and top flute edge
    c.fillStyle = "rgba(60,30,10,0.18)"; c.fillRect(-sw / 2, -40, sw, 3); c.fillStyle = "rgba(255,240,210,0.15)"; c.fillRect(-sw / 2, -37, sw, 2);
    const lg = c.createLinearGradient(0, -sh / 2, 0, sh / 2); lg.addColorStop(0, "rgba(255,240,210,0.18)"); lg.addColorStop(1, "rgba(40,15,0,0.25)"); c.fillStyle = lg; c.fillRect(-sw, -sh, sw * 2, sh * 2);
    // lettering
    const fontFn = s => U.font(s, "Rock Salt", 400);
    const fb = PRR.fitBox(c, PRR.up(S.words), sw - 110, sh - 110, fontFn, 92, 1.5, 24, 0.3);
    c.font = fontFn(fb.size);
    const blockH = fb.asc + (fb.lines.length - 1) * fb.lh, yy = -blockH / 2 + fb.asc;
    fb.lines.forEach((ln, li) => {
      const x0 = -ln.width / 2;
      ln.words.forEach(w => {
        if (!PRR.on(w, lt)) return;
        const k = U.inv(w.t0 - 0.03, w.t0 + 0.2, lt);
        c.save(); c.beginPath(); c.rect(x0 + w.x - 10, yy + li * fb.lh - fb.asc * 1.6, (w.width + 20) * k, fb.asc * 2.6); c.clip();
        c.fillStyle = "#120d0c"; c.lineWidth = fb.size * 0.07; c.strokeStyle = "#120d0c"; c.lineJoin = "round";
        c.strokeText(w.w, x0 + w.x, yy + li * fb.lh); c.fillText(w.w, x0 + w.x, yy + li * fb.lh);
        c.restore();
        if (w.emph && k >= 1) {
          const p = U.inv(w.t0 + 0.2, w.t0 + 0.5, lt); c.strokeStyle = K.tomato; c.lineWidth = 12; c.lineCap = "round";
          const pts = []; for (let i = 0; i <= 12; i++) pts.push([x0 + w.x - 6 + (w.width + 12) * i / 12, yy + li * fb.lh + 22 + Math.sin(i * 0.9 + w.i) * 4]);
          PRR.drawPath(c, pts, p);
        }
      });
    });
    c.restore();
    // tape at the corners
    [[-sw / 2 + 20, -sh / 2 + 10, -0.6], [sw / 2 - 20, -sh / 2 + 10, 0.6]].forEach(([x, y, r]) => { c.save(); c.translate(x, y); c.rotate(r); c.fillStyle = "rgba(235,228,205,0.85)"; c.fillRect(-55, -18, 110, 36); c.restore(); });
    c.restore();
    PRR.grain(c, S, 0.22);
  },
});
