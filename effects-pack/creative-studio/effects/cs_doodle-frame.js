// Doodle Frame: a child's crayon border scribbles itself around the frame, one edge pattern after another (a scalloped
// top, a zig-zag side, a row of cursive loops along the bottom, a vermilion dash-and-dot run up the other side, curls in
// the corners), gone round twice in a second wobbly colour; the waxy lines boil like hand-drawn animation, then the
// border scribbles back off.
FX.def("cs_doodle-frame", {
  name: "Doodle Frame", cat: "frame",
  desc: "A child's waxy crayon border scribbles itself around the frame, edge by edge: scallops along the top, a zig-zag down the side, cursive loops along the bottom and a vermilion dash-and-dot run back up, with curls in the corners and a second wobbly pass, all boiling like hand-drawn animation before it scribbles back off.",
  use: "Playful, family, kids, creativity or 'from the heart' moments, and to frame a happy reaction.",
  needs: [],
  pre: 0.0, post: 0.1,
  sfx: [["paper", 0.0, -18], ["pv-swipe", 0.04, -22, -0.3], ["pv-swipe", 0.14, -22, 0.5], ["pv-swipe", 0.26, -22, 0.2], ["pv-swipe", 0.36, -22, -0.5], ["pv-reverse", 0.92, -21]],
  setup(L) {
    const cv = el("canvas", "", L.OV); cv.width = 1080; cv.height = 1920;
    // paper-tooth mask: streaky speckles that the wax skips over
    const tex = document.createElement("canvas"); tex.width = tex.height = 256;
    const t = tex.getContext("2d"), r = rng(9);
    t.fillStyle = "#000"; t.fillRect(0, 0, 256, 256);
    t.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 1900; i++) { t.globalAlpha = 0.35 + r() * 0.65; t.save(); t.translate(r() * 256, r() * 256); t.rotate(-0.5 + r() * 0.3); t.fillRect(0, 0, 2 + r() * 6, 1 + r() * 1.6); t.restore(); }
    const off = document.createElement("canvas"); off.width = 1080; off.height = 1920;
    // build the border: runs of points (null = pen lift), each with a colour
    const X0 = 64, Y0 = 404, X1 = 1022, Y1 = 1494;
    const runs = [];
    const curl = (cx, cy, r0, a0, dir) => { const p = []; for (let i = 0; i <= 22; i++) { const u = i / 22, a = a0 + dir * u * Math.PI * 3.2, rr = r0 * (1 - 0.7 * u); p.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } return p; };
    // top: scallops, left -> right
    let p = [];
    const nS = 11, sw = (X1 - X0) / nS;
    for (let i = 0; i < nS; i++) for (let j = 0; j <= 8; j++) { const a = Math.PI - j / 8 * Math.PI; p.push([X0 + sw * i + sw / 2 + Math.cos(a) * sw / 2, Y0 - Math.sin(a) * 26]); }
    runs.push({ p, col: 0 });
    runs.push({ p: curl(X1 - 6, Y0 + 30, 26, -Math.PI / 2, 1), col: 0 });
    // right: zig-zag, top -> bottom
    p = []; const nZ = 16, zh = (Y1 - Y0) / nZ;
    for (let i = 0; i <= nZ; i++) p.push([X1 + (i % 2 ? 16 : -16), Y0 + i * zh]);
    runs.push({ p, col: 0 });
    runs.push({ p: curl(X1 - 30, Y1 - 6, 26, 0, 1), col: 0 });
    // bottom: cursive loops, right -> left
    p = []; const nL = 14, lw = (X1 - X0) / nL;
    for (let i = 0; i < nL; i++) for (let j = 0; j <= 12; j++) { const u = j / 12, a = u * Math.PI * 2;
      p.push([X1 - lw * i - u * lw + Math.sin(a) * lw * 0.42, Y1 - (1 - Math.cos(a)) * 24]); }
    runs.push({ p, col: 0 });
    runs.push({ p: curl(X0 + 6, Y1 - 30, 26, Math.PI / 2, 1), col: 0 });
    // left: vermilion dashes and dots, bottom -> top (pen lifts between)
    p = []; const nD = 13, dh = (Y1 - Y0 - 40) / nD;
    for (let i = 0; i < nD; i++) { const y = Y1 - 30 - i * dh;
      p.push([X0 - 2, y], [X0 + 2, y - dh * 0.5], null, [X0 + 1, y - dh * 0.72], [X0 + 2, y - dh * 0.76], null); }
    runs.push({ p, col: 1 });
    runs.push({ p: curl(X0 + 30, Y0 + 6, 26, Math.PI, 1), col: 0 });
    // flatten with cumulative index for the draw-on
    let n = 0; runs.forEach(rn => { rn.i0 = n; n += rn.p.length; });
    return { cv, ctx: cv.getContext("2d"), tex, off, runs, N: n };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const live = lt < d + 0.1;
    vis(s.cv, live); if (!live) return;
    const c = s.ctx; c.clearRect(0, 0, 1080, 1920);
    const boil = Math.floor(k.F / 3);                  // new wobble every 3 frames
    const drawP = clamp(lt / 0.46), eraseP = ioCubic(clamp((lt - (d - 0.24)) / 0.24));
    const from = eraseP * s.N, to = drawP * s.N;
    const oc = s.off.getContext("2d");
    const COLS = [["#B9852F", "#7A5534"], ["#D9553A", "#9A4A2A"]];   // [main, second pass] ochre/sepia, vermilion/sienna
    const stroke = (rn, col, w, seed, amp, dx, dy) => {
      const r = rng(seed * 131 + boil * 7 + rn.i0);
      const ph = r() * 6;
      oc.beginPath(); let pen = false;
      rn.p.forEach((pt, j) => {
        const gi = rn.i0 + j;
        if (!pt || gi < from || gi > to) { pen = false; return; }
        const wv = Math.sin(gi * 0.19 + ph) * amp + Math.sin(gi * 0.61 + ph * 2) * amp * 0.5;
        const x = pt[0] + wv + (r() - 0.5) * 3 + dx, y = pt[1] + wv * 0.8 + (r() - 0.5) * 3 + dy;
        pen ? oc.lineTo(x, y) : oc.moveTo(x, y); pen = true;
      });
      oc.strokeStyle = col; oc.lineWidth = w; oc.lineCap = "round"; oc.lineJoin = "round"; oc.stroke();
    };
    const layer = (fn, alpha, texA) => {
      oc.clearRect(0, 0, 1080, 1920); oc.globalCompositeOperation = "source-over"; oc.globalAlpha = 1;
      fn();
      if (texA > 0) { oc.globalCompositeOperation = "destination-out"; oc.globalAlpha = texA; oc.fillStyle = oc.createPattern(s.tex, "repeat"); oc.fillRect(0, 0, 1080, 1920); }
      oc.globalCompositeOperation = "source-over"; oc.globalAlpha = 1;
      c.globalAlpha = alpha; c.drawImage(s.off, 0, 0); c.globalAlpha = 1;
    };
    if (to - from > 1) {
      layer(() => s.runs.forEach(rn => stroke(rn, "rgba(24,12,4,1)", 19, 1, 2.5, -1.5, 2.5)), 0.35, 0);
      layer(() => s.runs.forEach(rn => stroke(rn, COLS[rn.col][0], 18, 1, 2.5, 0, 0)), 0.94, 0.42);
      layer(() => s.runs.forEach(rn => stroke(rn, COLS[rn.col][1], 7, 2, 7, 3, -2)), 0.9, 0.35);
    }
    // crayon tip at the drawing front
    if (drawP < 1 && to > 2) {
      let tip = null; s.runs.forEach(rn => rn.p.forEach((pt, j) => { if (pt && rn.i0 + j <= to) tip = pt; }));
      if (tip) { c.fillStyle = "rgba(185,133,47,.9)"; c.beginPath(); c.arc(tip[0], tip[1], 9, 0, 7); c.fill(); }
    }
  },
});
