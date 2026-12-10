// Waffle Chart: a wall-hung walnut rack with 10x10 recessed cells lands beside him; 72 slate tiles drop in from the
// top with gravity and tiny bounces, filling from the bottom row up, the counter rolling with them; the 72nd is copper.
FX.def("sc_waffle-chart", {
  name: "Waffle Chart", cat: "data",
  desc: "A wall-hung walnut rack with a 10x10 grid of recessed cells lands beside him and 72 slate tiles drop into it with gravity and tiny bounces, filling from the bottom row up while a serif counter rolls to 72 %, the last tile landing in copper.",
  use: "Any single share or percentage: survey results, 'X out of 100 people', completion, retention or capacity stats.",
  needs: [],
  params: { value: 72, label: "watch to the end", kicker: "PER 100 VIEWERS" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-thump", 0.0, -19, -0.4], ["pv-typing", 0.14, -21, -0.4], ["pv-tick", 0.36, -23, -0.4], ["pv-tick2", 0.56, -23, -0.4], ["pv-pop2", 0.8, -19, -0.4], ["pv-chime", 0.84, -19, -0.3], ["pv-swipe", 1.0, -22, -0.3]],
  setup(L) {
    const P = this.params;
    const BX = 84, BY = 520, CELL = 30, G = 3, M = 16, BW = M * 2 + CELL * 10 + G * 9;   // 359
    // pre-render the rack: walnut frame with grain, recessed cells, cool shadow on the backdrop
    const R = document.createElement("canvas"); R.width = BW + 60; R.height = BW + 70;
    const g = R.getContext("2d"), r = rng(9);
    g.translate(10, 10);
    g.save(); g.filter = "blur(12px)"; g.fillStyle = "rgba(38,56,70,.34)"; g.fillRect(14, 20, BW, BW); g.restore();
    const wood = g.createLinearGradient(0, 0, BW, BW); wood.addColorStop(0, "#8A5532"); wood.addColorStop(.5, "#6E4126"); wood.addColorStop(1, "#4E2D19");
    g.fillStyle = wood; g.beginPath(); g.roundRect(0, 0, BW, BW, 12); g.fill();
    g.save(); g.beginPath(); g.roundRect(0, 0, BW, BW, 12); g.clip();
    for (let i = 0; i < 70; i++) { const y = r() * BW; g.strokeStyle = `rgba(${r() < .5 ? "30,14,4" : "170,110,70"},${(0.08 + r() * 0.12).toFixed(3)})`; g.lineWidth = 0.6 + r() * 1.4;
      g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= BW; x += 30) g.lineTo(x, y + Math.sin(x * 0.02 + i) * 3 + (r() - .5) * 1.5); g.stroke(); }
    g.restore();
    g.strokeStyle = "rgba(255,220,190,.28)"; g.lineWidth = 2; g.beginPath(); g.moveTo(2, BW - 10); g.lineTo(2, 2); g.lineTo(BW - 10, 2); g.stroke();
    for (let j = 0; j < 10; j++) for (let i = 0; i < 10; i++) {
      const x = M + i * (CELL + G), y = M + j * (CELL + G);
      const cg = g.createLinearGradient(x, y, x, y + CELL); cg.addColorStop(0, "#2E1A0E"); cg.addColorStop(1, "#4A2B18");
      g.fillStyle = cg; g.beginPath(); g.roundRect(x, y, CELL, CELL, 6); g.fill();
      g.strokeStyle = "rgba(255,210,170,.16)"; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 3, y + CELL - .5); g.lineTo(x + CELL - 3, y + CELL - .5); g.stroke();
    }
    const tile = (c0, c1) => { const t = document.createElement("canvas"); t.width = CELL; t.height = CELL; const q = t.getContext("2d");
      const tg = q.createLinearGradient(0, 0, CELL, CELL); tg.addColorStop(0, c0); tg.addColorStop(1, c1); q.fillStyle = tg; q.beginPath(); q.roundRect(0, 0, CELL, CELL, 6); q.fill();
      q.strokeStyle = "rgba(255,255,255,.22)"; q.lineWidth = 1.5; q.beginPath(); q.moveTo(2, CELL - 6); q.lineTo(2, 2); q.lineTo(CELL - 6, 2); q.stroke();
      q.fillStyle = "rgba(0,0,0,.22)"; q.fillRect(4, CELL - 3, CELL - 8, 2); return t; };
    const cv = el("canvas", "", L.OV); cv.width = 1080; cv.height = 1000; cv.style.cssText = "position:absolute;left:0;top:0;width:1080px;height:1000px";
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = `left:${BX}px;top:392px;width:${BW + 80}px;`;
    lab.innerHTML = `<div class="label" style="color:rgba(18,24,32,.72)">${P.kicker}</div>
      <div style="display:flex;align-items:baseline;gap:8px;margin-top:4px"><div class="num serif" style="font-size:96px;line-height:1;letter-spacing:-.02em;color:var(--ink);font-variant-numeric:tabular-nums;min-width:100px;text-align:right">0</div>
      <div class="serif" style="font-size:52px;line-height:1;color:var(--ink);margin-right:8px"><i>%</i></div><div style="font:600 23px var(--sans);color:rgba(18,24,32,.76);white-space:nowrap">${P.label}</div></div>`;
    // drop order: row by row from the bottom, columns shuffled inside each row (reads like real tiles, not a wipe)
    const ord = [], rr = rng(31);
    for (let row = 0; row < 10; row++) { const cols = [...Array(10).keys()]; for (let i = 9; i > 0; i--) { const j = Math.floor(rr() * (i + 1)); [cols[i], cols[j]] = [cols[j], cols[i]]; } cols.forEach(cl => ord.push([9 - row, cl])); }
    return { ord, R, cv, cx: cv.getContext("2d"), slate: tile("#5A6C79", "#27323C"), cop: tile("#D08A58", "#9E5C31"), lab, num: lab.querySelector(".num"), BX, BY, BW, CELL, G, M };
  },
  frame(k, L, s) {
    const P = this.params, lt = k.lt, d = k.d, c = s.cx;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, 1080, 1000);
    const a = spring(lt, 0.78, 15), ex = iCubic(clamp((lt - (d - 0.18)) / 0.18));
    const oy = (1 - a) * 70 + ex * 50, op = clamp(lt / 0.1) * (1 - ex);
    fx(s.lab, op, (1 - clamp(a * 1.3)) * 6, `translateY(${(oy * 0.6).toFixed(1)}px)`);
    if (op <= 0) return;
    c.globalAlpha = op;
    c.translate(0, oy);
    c.drawImage(s.R, s.BX - 10, s.BY - 10);
    // tiles: bottom row first, left -> right; each drops in through the rack's top opening
    const N = P.value, T0 = 0.14, SPAN = 0.62, FALL = 0.17;
    const inner = s.BY + s.M;
    c.save(); c.beginPath(); c.rect(s.BX + s.M - 2, inner - 2, s.BW - s.M * 2 + 4, s.BW - s.M * 2 + 4); c.clip();
    let landed = 0;
    for (let n = 0; n < N; n++) {
      const [row, col] = s.ord[n];
      const tx = s.BX + s.M + col * (s.CELL + s.G), ty = inner + row * (s.CELL + s.G);
      const q = lt - (T0 + SPAN * (n / N));
      if (q < 0) continue;
      const startY = inner - s.CELL - 4;
      const fall = FALL * Math.sqrt((ty - startY) / (inner + 9 * (s.CELL + s.G) - startY));   // gravity: time ~ sqrt(height)
      let y;
      if (q < fall) y = lerp(startY, ty, (q / fall) * (q / fall));
      else { landed++; const b = q - fall; y = ty - Math.abs(Math.sin(b * 34)) * 6 * Math.exp(-b * 16); }
      c.drawImage(n === N - 1 ? s.cop : s.slate, tx, y);
    }
    c.restore();
    // copper ring pulse when the last tile lands
    const [row, col] = s.ord[N - 1];
    const lq = lt - (T0 + SPAN * ((N - 1) / N) + FALL * Math.sqrt((row + 1) / 10));
    if (lq > 0 && lq < 0.5) {
      const x = s.BX + s.M + col * (s.CELL + s.G) + s.CELL / 2, y = inner + row * (s.CELL + s.G) + s.CELL / 2, p = oCubic(lq / 0.5);
      c.strokeStyle = `rgba(184,112,63,${(0.85 * (1 - p)).toFixed(3)})`; c.lineWidth = 2; c.beginPath(); c.roundRect(x - 15 - p * 14, y - 15 - p * 14, 30 + p * 28, 30 + p * 28, 8 + p * 6); c.stroke();
    }
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
    txt(s.num, String(landed));
  },
});
