// Playbook: the wall becomes a locker-room chalkboard with a drawn play behind him; the line is chalked across his legs.
VFX.style({
  id: "prr-playbook", name: "Playbook", bg: "rouge-red", family: "emphasis", collection: "poster",
  fonts: ["Kalam", "Inter"],
  desc: "The red wall turns into a dusty locker-room chalkboard where a coach's play of X's, O's and dashed routes draws itself behind him, and the line is chalked across his legs with the key word boxed.",
  use: "Strategy, game plans, frameworks and how-to breakdowns.",
  needs: ["cut"], assets: PRR.ALL,
  render(c, S) {
    const K = PRR.C, lt = S.lt, out = PRR.out(S);
    const ck = U.outCubic(U.inv(0, 0.3, lt));
    // chalkboard
    c.save(); c.globalAlpha = ck * out;
    c.fillStyle = "#1d2420"; c.fillRect(0, 0, S.W, S.H);
    const g0 = c.createRadialGradient(540, 760, 100, 540, 760, 1100); g0.addColorStop(0, "rgba(255,255,255,0.06)"); g0.addColorStop(1, "rgba(0,0,0,0.45)"); c.fillStyle = g0; c.fillRect(0, 0, S.W, S.H);
    const T = U.layer("prr-pb-dust"); T.c.fillStyle = "rgba(240,240,230,1)"; T.c.fillRect(0, 0, S.W, S.H); PRR.erode(T.c, S, 2, 3, 1.4, 1); c.globalAlpha = ck * out * 0.08; c.drawImage(T.cv, 0, 0);
    c.restore();
    // the play
    const L = U.layer("prr-pb"), g = L.c;
    g.strokeStyle = "#efeee6"; g.fillStyle = "#efeee6"; g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = 8;
    const marks = [["O", 180, 520], ["X", 300, 820], ["O", 860, 470], ["X", 900, 900], ["O", 160, 1180], ["X", 930, 1250], ["O", 540, 330]];
    marks.forEach(([m, x, y], i) => {
      const p = U.inv(0.15 + i * 0.12, 0.35 + i * 0.12, lt); if (p <= 0) return;
      if (m === "O") PRR.drawPath(g, PRR.loop(x, y, 44, 44, i * 3, 1.05, 40), p);
      else { PRR.drawPath(g, [[x - 38, y - 38], [x + 38, y + 38]], p * 2); PRR.drawPath(g, [[x + 38, y - 38], [x - 38, y + 38]], p * 2 - 1); }
    });
    const routes = [[180, 560, 420, 300], [300, 860, 700, 640], [860, 510, 620, 260], [160, 1220, 480, 1010], [930, 1290, 700, 1080]];
    g.setLineDash([22, 18]);
    routes.forEach(([ax, ay, bx, by], i) => {
      const p = U.inv(0.4 + i * 0.25, 0.9 + i * 0.25, lt); if (p <= 0) return;
      const [sh, hl, hr] = PRR.arrow(ax, ay, bx, by, i % 2 ? 0.3 : -0.3, i, 30);
      PRR.drawPath(g, sh, p);
      if (p >= 1) { g.setLineDash([]); PRR.drawPath(g, hl, 1); PRR.drawPath(g, hr, 1); g.setLineDash([22, 18]); }
    });
    g.setLineDash([]);
    PRR.erode(g, S, 7, 2, 0.9, 0.8);
    c.save(); c.globalAlpha = out * 0.85; c.drawImage(L.cv, 0, 0); c.restore();
    S.person(c);
    // chalked line
    const fontFn = s => U.font(s, "Kalam", 700);
    const yTop = PRR.legsTop(S), yBot = 1490;
    const fb = PRR.fitBox(c, S.words, 940, yBot - yTop, fontFn, 150, 1.0, 40, 0.24);
    const W = U.layer("prr-pb-w"), h = W.c; h.font = fontFn(fb.size); h.fillStyle = "#f4f2ea"; h.strokeStyle = "#f4f2ea"; h.lineWidth = 6; h.lineCap = "round";
    fb.lines.forEach((ln, li) => {
      const x0 = S.W / 2 - ln.width / 2, y = yTop + fb.asc + li * fb.lh;
      ln.words.forEach(w => {
        if (!PRR.on(w, lt)) return;
        const k = U.inv(w.t0 - 0.03, w.t0 + Math.max(0.15, (w.t1 - w.t0) * 0.8), lt);
        h.save(); h.beginPath(); h.rect(x0 + w.x - 10, y - fb.asc * 1.6, (w.width + 20) * k, fb.asc * 2.6); h.clip();
        h.fillStyle = w.emph ? K.acid : "#f4f2ea"; h.fillText(w.w, x0 + w.x, y); h.restore();
        if (w.emph) { const p = U.inv(w.t0 + 0.2, w.t0 + 0.55, lt); h.strokeStyle = K.acid; PRR.drawPath(h, [[x0 + w.x - 16, y - fb.asc - 18], [x0 + w.x + w.width + 18, y - fb.asc - 14], [x0 + w.x + w.width + 14, y + 22], [x0 + w.x - 14, y + 18], [x0 + w.x - 18, y - fb.asc - 24]], p); h.strokeStyle = "#f4f2ea"; }
      });
    });
    PRR.erode(h, S, 19, 2, 0.8, 0.7);
    c.save(); c.globalAlpha = out; c.shadowColor = "rgba(0,0,0,0.8)"; c.shadowBlur = 12; c.drawImage(W.cv, 0, 0); c.restore();
    PRR.grain(c, S, 0.22);
  },
});
