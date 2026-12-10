// Paint by Numbers: the live shot turns into a paint-by-numbers board (cream paper, fine sepia outlines around posterised
// regions, tiny printed numbers), then each numbered colour is painted in, one after another, before the real shot returns.
FX.def("cs_paint-by-numbers", {
  name: "Paint by Numbers", cat: "person",
  desc: "A wipe turns the live shot into a paint-by-numbers board, cream paper with fine sepia outlines and tiny printed numbers in every region; then the colours are painted in one number at a time, darkest first, until the frame is a flat-painted portrait, and the real shot wipes back.",
  use: "Process and 'step by step' moments, beginners, hobbies and creativity, or any beat about filling in the picture.",
  needs: [],
  params: {},
  pre: 0.0, post: 0.08,
  sfx: [["pv-swipe", 0.0, -17, -0.3], ["pv-tick", 0.26, -23], ["pv-tick2", 0.34, -23], ["pv-tick", 0.42, -23], ["pv-tick2", 0.5, -23], ["pv-tick", 0.58, -23], ["pv-tick2", 0.66, -23], ["pv-glow", 0.74, -20], ["pv-swipe", 0.96, -19, 0.3]],
  setup(L) {
    const SW = 360, SH = 640;
    const cv = el("canvas", "", L.IF); cv.width = SW; cv.height = SH;
    cv.style.cssText = "position:absolute;left:0;top:0;width:1080px;height:1920px;filter:blur(0.7px);";
    const num = el("canvas", "", L.IF); num.width = 1080; num.height = 1920;
    const sm = document.createElement("canvas"); sm.width = SW; sm.height = SH;
    const cache = {};
    const f0 = Math.floor((L.item.t0 - 0.05) * 24), f1 = Math.ceil((L.item.t1 + 0.15) * 24);
    for (let f = Math.max(0, f0); f <= Math.min(359, f1); f++) { const u = L.srcUrl(f); L.need(u); const im = new Image(); im.src = u; im.decode().catch(() => {}); cache[f] = im; }
    // the paint set: warm, matched to the room (painted light to dark)
    const PAL = [[246, 238, 224], [226, 211, 187], [204, 176, 136], [176, 142, 100], [140, 108, 76], [106, 82, 60], [70, 52, 38], [34, 25, 19]];
    // paper fibre
    const pap = document.createElement("canvas"); pap.width = SW; pap.height = SH;
    { const g = pap.getContext("2d"); g.fillStyle = "#F1E8D8"; g.fillRect(0, 0, SW, SH); const r = rng(3);
      for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(${r() < .5 ? "120,96,70" : "255,252,244"},${(0.05 + r() * 0.08).toFixed(3)})`; g.fillRect(r() * SW, r() * SH, 1 + r() * 2, 1); } }
    const papD = pap.getContext("2d").getImageData(0, 0, SW, SH).data;
    const mkc = document.createElement("canvas"); mkc.width = SW; mkc.height = SH;
    const cutc = {}; for (let f = Math.max(0, f0); f <= Math.min(359, f1); f++) { const u = L.cutUrl(f); L.need(u); const im = new Image(); im.src = u; im.decode().catch(() => {}); cutc[f] = im; }
    return { mg: mkc.getContext("2d", { willReadFrequently: true }), cutc, cv, g: cv.getContext("2d"), num, ng: num.getContext("2d"), sm, sg: sm.getContext("2d", { willReadFrequently: true }), cache, PAL, papD, SW, SH, lab: new Uint8Array(SW * SH), comp: new Int32Array(SW * SH), dist: new Float32Array(SW * SH), stack: new Int32Array(SW * SH), noise: (() => { const r = rng(17), a = new Float32Array(SW * SH); for (let i = 0; i < a.length; i++) a[i] = r(); return a; })() };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, SW = s.SW, SH = s.SH, g = s.g, ng = s.ng;
    ng.setTransform(1, 0, 0, 1, 0, 0); ng.clearRect(0, 0, 1080, 1920);
    // wipes: in (left to right, diagonal) and out (same direction)
    const win = ioCubic(clamp(lt / 0.22)), wout = ioCubic(clamp((lt - (d - 0.22)) / 0.2));
    if (win <= 0 || wout >= 1) { s.cv.style.display = "none"; return; }
    s.cv.style.display = "block";
    const f = k.ft, ok = (m) => m && m.complete && m.naturalWidth > 0;
    let im = s.cache[f]; if (!ok(im)) for (let q = 1; q < 6 && !ok(im); q++) im = ok(s.cache[f - q]) ? s.cache[f - q] : s.cache[f + q];
    if (!ok(im)) return;
    const sg = s.sg; sg.filter = "blur(1.2px)"; sg.drawImage(im, 0, 0, SW, SH); sg.filter = "none";
    const src = sg.getImageData(0, 0, SW, SH), D = src.data, mk = s.mk, MD = (() => { const mg = s.mg; mg.clearRect(0, 0, SW, SH); const ci = s.cutc[f] || s.cutc[f - 1] || s.cutc[f + 1]; if (ci && ci.complete && ci.naturalWidth) mg.drawImage(ci, 0, 0, SW, SH); return mg.getImageData(0, 0, SW, SH).data; })(), lab = s.lab, P = s.PAL, n = P.length, N = SW * SH;
    for (let i = 0, p = 0; i < D.length; i += 4, p++) {
      const r = D[i], gg = D[i + 1], b = D[i + 2]; let best = 0, bd = 1e9;
      for (let c = 0; c < n; c++) { const dr = r - P[c][0], dg = gg - P[c][1], db = b - P[c][2]; const dd = dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11; if (dd < bd) { bd = dd; best = c; } }
      lab[p] = best;
    }
    // connected regions; small ones are merged into a neighbour so the board stays chunky and readable
    const comp = s.comp, st = s.stack; comp.fill(-1);
    const regs = [];
    const pm = (q) => MD[q * 4 + 3] > 128;
    const flood = (start) => { const c = lab[start], m0 = pm(start), id = regs.length; let sp = 0, cnt = 0; st[sp++] = start; comp[start] = id; const px = [];
      while (sp) { const p = st[--sp]; px.push(p); cnt++; const x = p % SW;
        if (x > 0 && comp[p - 1] < 0 && lab[p - 1] === c && pm(p - 1) === m0) { comp[p - 1] = id; st[sp++] = p - 1; }
        if (x < SW - 1 && comp[p + 1] < 0 && lab[p + 1] === c && pm(p + 1) === m0) { comp[p + 1] = id; st[sp++] = p + 1; }
        if (p >= SW && comp[p - SW] < 0 && lab[p - SW] === c && pm(p - SW) === m0) { comp[p - SW] = id; st[sp++] = p - SW; }
        if (p < N - SW && comp[p + SW] < 0 && lab[p + SW] === c && pm(p + SW) === m0) { comp[p + SW] = id; st[sp++] = p + SW; } }
      regs.push({ c, px }); };
    for (let p = 0; p < N; p++) if (comp[p] < 0) flood(p);
    const MIN = 70;
    for (const R of regs) { if (R.px.length >= MIN) continue;
      // adopt the class of the first different-coloured neighbour on the region's edge
      let nc = -1; for (const p of R.px) { const x = p % SW; const cand = [x > 0 ? p - 1 : -1, x < SW - 1 ? p + 1 : -1, p - SW, p + SW];
        for (const q of cand) if (q >= 0 && q < N && lab[q] !== R.c) { nc = lab[q]; break; } if (nc >= 0) break; }
      if (nc >= 0) for (const p of R.px) lab[p] = nc; }
    comp.fill(-1); regs.length = 0;
    for (let p = 0; p < N; p++) if (comp[p] < 0) flood(p);
    // distance to the region border (two-pass chamfer) -> label at each region's most interior point
    const dist = s.dist;
    for (let p = 0; p < N; p++) { const x = p % SW, y = (p / SW) | 0; const c = comp[p];
      dist[p] = (x === 0 || y === 0 || x === SW - 1 || y === SH - 1 || comp[p - 1] !== c || comp[p + 1] !== c || comp[p - SW] !== c || comp[p + SW] !== c) ? 0 : 1e6; }
    for (let p = SW + 1; p < N - SW - 1; p++) { if (!dist[p]) continue; dist[p] = Math.min(dist[p], dist[p - 1] + 1, dist[p - SW] + 1, dist[p - SW - 1] + 1.41, dist[p - SW + 1] + 1.41); }
    for (let p = N - SW - 2; p > SW; p--) { if (!dist[p]) continue; dist[p] = Math.min(dist[p], dist[p + 1] + 1, dist[p + SW] + 1, dist[p + SW + 1] + 1.41, dist[p + SW - 1] + 1.41); }
    regs.forEach(R => { let bp = R.px[0], bd = -1; for (const p of R.px) if (dist[p] > bd) { bd = dist[p]; bp = p; } R.cx = bp % SW; R.cy = (bp / SW) | 0; R.r = bd; });
    // painting: colour by colour, light to dark; each colour is brushed in with a ragged left-to-right sweep
    const fillAt = (c) => clamp((lt - 0.24 - c * 0.07) / 0.1);
    const fp = P.map((_, c) => fillAt(c));
    const out = sg.createImageData(SW, SH), O = out.data, pd = s.papD, nz = s.noise;
    for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) {
      const p = y * SW + x, i = p * 4, c = lab[p];
      const edge = (x < SW - 1 && comp[p + 1] !== comp[p]) || (y < SH - 1 && comp[p + SW] !== comp[p]);
      const a = fp[c] * 1.5 - (x / SW) * 0.35 - nz[p] * 0.15 > 0.15 ? 1 : 0;
      let R = pd[i], G = pd[i + 1], B = pd[i + 2];
      if (a) { R = P[c][0] + (pd[i] - 241) * 0.6 + (nz[p] - 0.5) * 10; G = P[c][1] + (pd[i + 1] - 232) * 0.6 + (nz[p] - 0.5) * 10; B = P[c][2] + (pd[i + 2] - 216) * 0.6 + (nz[p] - 0.5) * 8; }
      if (edge) { const ea = a ? 0.35 : 0.9; R = R + (110 - R) * ea; G = G + (84 - G) * ea; B = B + (60 - B) * ea; }
      O[i] = R; O[i + 1] = G; O[i + 2] = B; O[i + 3] = 255;
    }
    g.putImageData(out, 0, 0);
    // keep the caption area calm: the board fades to plain paper below y 1600
    g.save(); const fg = g.createLinearGradient(0, 1540 / 3, 0, 1640 / 3); fg.addColorStop(0, "rgba(241,232,216,0)"); fg.addColorStop(1, "rgba(241,232,216,1)");
    g.fillStyle = fg; g.fillRect(0, 1540 / 3, SW, SH); g.restore();
    // the wipe mask (soft diagonal edge)
    const edgeX = (y, w) => lerp(-420, 1500, w) - y * 0.22;
    const cx0 = (yy) => edgeX(yy, wout), cx1 = (yy) => edgeX(yy, win);
    g.save(); g.globalCompositeOperation = "destination-in"; g.beginPath();
    g.moveTo(cx0(0) / 3, 0); g.lineTo(cx1(0) / 3, 0); g.lineTo(cx1(1920) / 3, SH); g.lineTo(cx0(1920) / 3, SH); g.closePath(); g.fillStyle = "#000"; g.fill(); g.restore();
    // one small printed number per region, at its most interior point; it vanishes when its region is painted
    ng.font = "500 20px Mono"; ng.textAlign = "center"; ng.textBaseline = "middle";
    regs.forEach(R => {
      if (R.px.length < 170 || R.r < 4) return;
      const X = R.cx * 3, Y = R.cy * 3;
      if (Y > 1580 || Y < 370 || (X < 340 && Y > 1515 && Y < 1575)) return;
      if (X < cx0(Y) + 14 || X > cx1(Y) - 14) return;
      const p = R.cy * SW + R.cx, c = R.c;
      const painted = fp[c] * 1.5 - (R.cx / SW) * 0.35 - nz[p] * 0.15 > 0.15;
      if (painted) return;
      ng.fillStyle = "rgba(96,72,52,.9)"; ng.fillText(String(c + 1), X, Y);
    });
    // the moving wipe edge gets a vermilion paint line
    const drawEdge = (w) => { if (w <= 0.001 || w >= 0.999) return; ng.strokeStyle = "#E4572E"; ng.lineWidth = 5; ng.beginPath(); ng.moveTo(edgeX(0, w), 0); ng.lineTo(edgeX(1920, w), 1920); ng.stroke(); };
    drawEdge(win); drawEdge(wout);
  },
});
