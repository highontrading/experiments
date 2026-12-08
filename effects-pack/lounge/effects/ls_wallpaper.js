// Wallpaper: three drops of patterned wallpaper unroll down the wall behind him, papering over the gallery wall
// down to a walnut picture rail (the table lamp stays in front), then the paper peels off diagonally.
FX.def("ls_wallpaper", {
  name: "Wallpaper", cat: "frame",
  desc: "Three drops of sage Art-Deco wallpaper unroll down the wall behind him to a walnut picture rail, papering over the gallery wall behind the table lamp and lit by both lamps; then the paper peels away corner-first.",
  use: "Makeovers, 'change the backdrop', rebrands or before/after moments, and any line about setting the mood of a space.",
  needs: ["cut"],
  params: { ground: "#8E9B77", line: "#F3E8D2" },
  pre: 0.02, post: 0.1,
  sfx: [["paper", 0.0, -16], ["pv-whoosh", 0.04, -21], ["paper", 0.1, -20, 0.3], ["pv-thump", 0.36, -19], ["paper", 0.76, -15, -0.3], ["pv-swipe", 0.8, -19]],
  X0: 78, X1: 906, Y1: 698,
  setup(L) {
    const P = this.params, X0 = this.X0, X1 = this.X1, Y1 = this.Y1;
    const mk = () => { const c = document.createElement("canvas"); c.width = 1080; c.height = 940; return c; };
    const paper = mk(), pg = paper.getContext("2d");
    // ground
    pg.fillStyle = P.ground; pg.fillRect(X0, 0, X1 - X0, Y1);
    // Art-Deco fan pattern (scallops in staggered rows)
    const R = 46, DY = 46;
    pg.save(); pg.beginPath(); pg.rect(X0, 0, X1 - X0, Y1); pg.clip();
    for (let row = -1, y = 0; y < Y1 + 2 * R; row++, y += DY) {
      const off = (row % 2) ? R : 0;
      for (let x = X0 - 2 * R + off; x < X1 + 2 * R; x += 2 * R) {
        // fan body
        pg.beginPath(); pg.moveTo(x, y); pg.arc(x, y, R, Math.PI, 0); pg.closePath();
        pg.fillStyle = (row % 2) ? "rgba(111,129,96,.55)" : "rgba(142,155,119,0)"; pg.fill();
        pg.strokeStyle = P.line; pg.globalAlpha = 0.78; pg.lineWidth = 2; pg.stroke();
        pg.globalAlpha = 0.5; pg.lineWidth = 1.2;
        for (let rr = R - 12; rr > 8; rr -= 11) { pg.beginPath(); pg.arc(x, y, rr, Math.PI, 0); pg.stroke(); }
        for (let a = 1; a < 8; a++) { const th = Math.PI + a * Math.PI / 8; pg.beginPath(); pg.moveTo(x + Math.cos(th) * 10, y + Math.sin(th) * 10); pg.lineTo(x + Math.cos(th) * (R - 13), y + Math.sin(th) * (R - 13)); pg.stroke(); }
        pg.globalAlpha = 1;
        pg.beginPath(); pg.arc(x, y - 3, 3.2, 0, Math.PI * 2); pg.fillStyle = "#E3C48E"; pg.fill();   // brass-foil stud
      }
    }
    pg.restore();
    // lamp light: a light map multiplied over the paper, plus warm bloom near the shades
    const lm = mk(), lg = lm.getContext("2d");
    lg.fillStyle = "#5E4A38"; lg.fillRect(0, 0, 1080, 940);
    lg.globalCompositeOperation = "lighter";
    const rad = (x, y, r, c) => { const gr = lg.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, c); gr.addColorStop(1, "rgba(0,0,0,0)"); lg.fillStyle = gr; lg.fillRect(0, 0, 1080, 940); };
    rad(180, 760, 520, "rgba(170,96,40,1)"); rad(805, 660, 520, "rgba(150,128,96,1)"); rad(500, 560, 700, "rgba(70,58,44,1)");
    pg.globalCompositeOperation = "multiply"; pg.drawImage(lm, 0, 0);
    pg.globalCompositeOperation = "screen";
    const glow = (x, y, r, c) => { const gr = pg.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, c); gr.addColorStop(1, "rgba(0,0,0,0)"); pg.fillStyle = gr; pg.fillRect(X0, 0, X1 - X0, Y1); };
    glow(180, 740, 260, "rgba(255,140,50,.55)"); glow(805, 640, 240, "rgba(255,220,170,.45)");
    pg.globalCompositeOperation = "destination-in"; pg.fillStyle = "#000"; pg.fillRect(X0, 0, X1 - X0, Y1);
    pg.globalCompositeOperation = "source-over";
    // strip seams
    [X0 + (X1 - X0) / 3, X0 + 2 * (X1 - X0) / 3].forEach(x => { pg.fillStyle = "rgba(20,10,3,.35)"; pg.fillRect(x - 0.5, 0, 1.2, Y1); pg.fillStyle = "rgba(255,240,215,.18)"; pg.fillRect(x + 0.8, 0, 1, Y1); });
    // the objects that stand in FRONT of the wall (lamps, plant, books, jars, record player)
    // the table lamp's shade stands in front of the paper
    const holes = (g) => { g.beginPath(); g.moveTo(734, 602); g.lineTo(881, 602); g.lineTo(899, 744); g.lineTo(711, 744); g.closePath(); };
    const work = mk(), wg = work.getContext("2d");
    return { paper, work, wg, holes };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, X0 = this.X0, X1 = this.X1, Y1 = this.Y1;
    L.cut(true);
    const g = s.wg; g.clearRect(0, 0, 1080, 940);
    const SW = (X1 - X0) / 3, RR = 17;
    // unroll: three drops, staggered
    const ys = [0, 1, 2].map(i => { const u = clamp((lt - i * 0.06) / 0.34); return Y1 * (1 - Math.pow(1 - u, 3)) * (u > 0 ? 1 : 0); });
    ys.forEach((y, i) => { if (y <= 0) return; const x = X0 + i * SW;
      g.save(); g.beginPath(); g.rect(x, 0, SW + 0.5, y); g.clip(); g.drawImage(s.paper, 0, 0); g.restore(); });
    // peel: everything above the diagonal x + y < c lifts away from the top-left
    const pp = clamp((lt - (d - 0.44)) / 0.38), pe = ioCubic(pp);
    const c = lerp(-60, 1700, pe), FW = 120 * (1 - 0.4 * pe);
    if (pp > 0) {
      g.save(); g.globalCompositeOperation = "destination-out"; g.beginPath(); g.moveTo(-10, -10); g.lineTo(c + 10, -10); g.lineTo(-10, c + 10); g.closePath(); g.fill(); g.restore();
      // shadow cast by the lifted flap onto the paper still on the wall
      g.save(); g.globalCompositeOperation = "source-atop";
      const sg = g.createLinearGradient(c / 2, c / 2, c / 2 + 60, c / 2 + 60); sg.addColorStop(0, "rgba(20,10,3,.55)"); sg.addColorStop(1, "rgba(20,10,3,0)");
      g.fillStyle = sg; g.fillRect(0, 0, 1080, 940); g.restore();
    }
    // rolls at the bottom of each drop (while unrolling)
    ys.forEach((y, i) => { if (y <= 0 || y >= Y1 - 0.5) return; const x = X0 + i * SW;
      const sh = g.createLinearGradient(0, y, 0, y + 30); sh.addColorStop(0, "rgba(20,10,3,.45)"); sh.addColorStop(1, "rgba(20,10,3,0)");
      g.fillStyle = sh; g.fillRect(x, y + RR, SW, 30);
      const cg = g.createLinearGradient(0, y - RR, 0, y + RR);
      cg.addColorStop(0, "#F3E8D2"); cg.addColorStop(.35, "#E8DBC1"); cg.addColorStop(.7, "#B9A889"); cg.addColorStop(1, "#7D6C55");
      g.fillStyle = cg; g.fillRect(x - 2, y - RR + 4, SW + 4, RR * 2);
      g.fillStyle = "rgba(255,248,236,.6)"; g.fillRect(x - 2, y - RR + 8, SW + 4, 2);
      g.fillStyle = "rgba(20,10,3,.4)"; g.fillRect(x - 2, y - RR + 4, 3, RR * 2); g.fillRect(x + SW - 1, y - RR + 4, 3, RR * 2); });
    // the peeling flap: the strip just lifted, mirrored over the fold line, showing the paper's plain back
    if (pp > 0 && pp < 1) {
      g.save();
      g.setTransform(0, -1, -1, 0, c, c);   // reflection across x + y = c
      g.beginPath(); g.rect(X0, 0, X1 - X0, Y1); g.clip();
      const w = FW * 1.414;
      g.beginPath(); g.moveTo(c - w + 3000, -3000); g.lineTo(c + 3000, -3000); g.lineTo(c - 3000, 3000); g.lineTo(c - w - 3000, 3000); g.closePath(); g.clip();
      const bg = g.createLinearGradient(c / 2, c / 2, c / 2 - w / 2, c / 2 - w / 2);
      bg.addColorStop(0, "#FBF3E4"); bg.addColorStop(.55, "#E6D7BC"); bg.addColorStop(1, "#BFAE8F");
      g.fillStyle = bg; g.fillRect(-100, -100, 2300, 2300);
      g.restore();
      // fold highlight
      g.save(); g.strokeStyle = "rgba(255,250,240,.8)"; g.lineWidth = 2; g.beginPath(); g.moveTo(Math.max(X0, c - Y1), Math.min(Y1, c - Math.max(X0, c - Y1))); g.lineTo(Math.min(X1, c), c - Math.min(X1, c)); g.stroke(); g.restore();
    }
    // keep the lamps, plant and books in front
    g.save(); g.globalCompositeOperation = "destination-out"; s.holes(g); g.fillStyle = "#000"; g.fill(); g.restore();
    // picture rail where the paper stops (walnut with a brass lip), lands with the drops and leaves with the paper
    const ra = Math.min(clamp((lt - 0.3) / 0.12), 1 - clamp((lt - (d - 0.16)) / 0.14));
    if (ra > 0) { g.save(); g.globalAlpha = ra;
      const sg = g.createLinearGradient(0, Y1 + 10, 0, Y1 + 34); sg.addColorStop(0, "rgba(20,10,3,.45)"); sg.addColorStop(1, "rgba(20,10,3,0)");
      g.fillStyle = sg; g.fillRect(X0, Y1 + 10, X1 - X0, 24);
      const rg = g.createLinearGradient(0, Y1 - 2, 0, Y1 + 11); rg.addColorStop(0, "#E3C48E"); rg.addColorStop(.25, "#8A6236"); rg.addColorStop(.6, "#4A3020"); rg.addColorStop(1, "#2B1C12");
      g.fillStyle = rg; g.fillRect(X0, Y1 - 2, X1 - X0, 13);
      g.globalCompositeOperation = "destination-out"; s.holes(g); g.fill(); g.restore(); }
    L.cb.save(); L.cb.filter = "blur(0.5px)"; L.cb.drawImage(s.work, 0, 0); L.cb.restore();
  },
});
