// Plant Grow: a matte ceramic pot lands on the floor beside the chair and a fiddle-leaf plant grows out of it behind
// him: stems rise on curves, broad leaves unfurl one after another with a gentle sway, then it retracts.
FX.def("sc_plant-grow", {
  name: "Plant Grow", cat: "decor",
  desc: "A matte paper-white ceramic pot with a copper rim lands on the floor beside the chair, and a fiddle-leaf plant grows out of it behind him: stems rise on soft curves and broad muted-green leaves unfurl one after another, swaying gently.",
  use: "Growth, progress, 'it takes time' or calm lifestyle moments; also simply to dress an empty set.",
  needs: ["cut"],
  pre: 0.02, post: 0.1,
  sfx: [["pv-thump", 0.02, -17, 0.4], ["pv-shimmer", 0.12, -20, 0.4], ["pv-pop", 0.3, -22, 0.4], ["pv-pop2", 0.44, -22, 0.5], ["pv-pop3", 0.58, -21, 0.4], ["pv-reverse", 0.92, -21, 0.4]],
  setup(L) {
    const r = rng(5150);
    const PX = 866, PY = 1360;   // pot rim centre
    // stems: cubic curves from the soil up
    const stems = [
      { p: [[PX, PY], [PX + 10, PY - 260], [PX - 60, PY - 520], [PX - 40, PY - 790]], d: 0 },
      { p: [[PX + 10, PY], [PX + 36, PY - 200], [PX + 40, PY - 380], [PX + 20, PY - 590]], d: 0.07 },
      { p: [[PX - 10, PY], [PX - 40, PY - 150], [PX - 120, PY - 300], [PX - 170, PY - 450]], d: 0.12 },
    ];
    const leaves = [];
    stems.forEach((st, si) => { const n = si === 0 ? 7 : si === 1 ? 5 : 4;
      for (let i = 0; i < n; i++) { const u = 0.32 + 0.68 * (i + 1) / n; const side = (i % 2 ? 1 : -1) * (si === 2 ? -1 : 1);
        leaves.push({ si, u, side, size: (58 + r() * 22) * (1.15 - 0.3 * u) * (i === n - 1 ? 1.25 : 1), tilt: (0.5 + r() * 0.5) * side, shade: r() }); } });
    const pc = document.createElement("canvas"); pc.width = 1080; pc.height = 1920;
    return { PX, PY, stems, leaves, pc, px: pc.getContext("2d") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.cut(true);
    const c = L.cb;
    const ex = ioCubic(clamp((lt - (d - 0.2)) / 0.2));
    const potIn = spring(lt - 0.0, 0.55, 18), potOut = iCubic(clamp((lt - (d - 0.1)) / 0.1));
    const sway = Math.sin(lt * 3.4) * 0.03;
    const bez = (P, t) => { const m = 1 - t; return [0, 1].map(j => m * m * m * P[0][j] + 3 * m * m * t * P[1][j] + 3 * m * t * t * P[2][j] + t * t * t * P[3][j]); };
    const swayP = (P) => P.map((q, i) => [q[0] + sway * (s.PY - q[1]) * (i / 3), q[1]]);
    // contact shadow on the floor
    c.save(); c.globalAlpha = clamp(potIn) * (1 - potOut);
    const sg = c.createRadialGradient(s.PX + 16, s.PY + 154, 0, s.PX + 16, s.PY + 154, 110);
    sg.addColorStop(0, "rgba(38,56,70,.35)"); sg.addColorStop(1, "rgba(38,56,70,0)");
    c.translate(0, s.PY + 154); c.scale(1, 0.22); c.translate(0, -(s.PY + 154)); c.fillStyle = sg; c.fillRect(s.PX - 120, s.PY - 20, 260, 300); c.restore();
    // stems + leaves (behind the pot rim), drawn offscreen so they can cast a soft shadow on the backdrop
    const cMain = c; { const c = s.px; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 1080, 1920);
    s.stems.forEach((st, si) => {
      const gp = ioCubic(clamp((lt - 0.1 - st.d) / 0.5)) * (1 - ex);
      if (gp <= 0) return;
      const P = swayP(st.p);
      c.save(); c.strokeStyle = "#3D5546"; c.lineCap = "round"; c.lineWidth = si === 0 ? 7 : 5.5;
      c.beginPath(); const N = 40; for (let i = 0; i <= N * gp; i++) { const q = bez(P, i / N); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); } c.stroke(); c.restore();
      s.leaves.filter(l => l.si === si).forEach((l, li) => {
        const lp = clamp((gp - l.u + 0.12) / 0.3); if (lp <= 0) return;
        const sp = spring(lp * 0.6, 0.55, 14);
        const q = bez(P, Math.min(l.u, gp)), q2 = bez(P, Math.min(l.u, gp) - 0.02);
        const ang = Math.atan2(q[1] - q2[1], q[0] - q2[0]);
        const a = ang + l.tilt * 1.1 + sway * 3;
        const L0 = l.size * clamp(sp, 0, 1.15) * 2.0, W0 = l.size * 0.78 * clamp(sp * 1.1 - 0.1, 0.12, 1.1);   // unfurl: width opens after length
        c.save(); c.translate(q[0], q[1]); c.rotate(a);
        // shadowed underside, then lit face
        const g = c.createLinearGradient(0, -W0, 0, W0);
        const dk = 0.85 + l.shade * 0.15;
        g.addColorStop(0, `rgb(${Math.round(92 * dk)},${Math.round(120 * dk)},${Math.round(100 * dk)})`);
        g.addColorStop(0.5, `rgb(${Math.round(62 * dk)},${Math.round(88 * dk)},${Math.round(72 * dk)})`);
        g.addColorStop(1, `rgb(${Math.round(40 * dk)},${Math.round(60 * dk)},${Math.round(50 * dk)})`);
        c.fillStyle = g;
        c.beginPath(); c.moveTo(0, 0);
        c.bezierCurveTo(L0 * 0.25, -W0 * 1.1, L0 * 0.85, -W0 * 0.9, L0, 0);
        c.bezierCurveTo(L0 * 0.85, W0 * 0.9, L0 * 0.25, W0 * 1.1, 0, 0); c.fill();
        // two-tone fold: the half facing the key light (screen-left / up) is lighter, the other half darker
        c.save(); c.clip(); const lit = Math.sin(a) < 0 ? -1 : 1;
        c.fillStyle = "rgba(235,245,235,.16)"; c.fillRect(0, lit > 0 ? -W0 * 1.2 : 0, L0, W0 * 1.2);
        c.fillStyle = "rgba(10,25,18,.16)"; c.fillRect(0, lit > 0 ? 0 : -W0 * 1.2, L0, W0 * 1.2); c.restore();
        c.strokeStyle = "rgba(225,235,220,.35)"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(2, 0); c.quadraticCurveTo(L0 * .5, -W0 * .08, L0 * .96, 0); c.stroke();
        c.strokeStyle = "rgba(225,235,220,.16)"; c.lineWidth = 1;
        for (let v = 1; v < 5; v++) { const x = L0 * v / 5.2; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + L0 * .12, -W0 * .55); c.moveTo(x, 0); c.lineTo(x + L0 * .12, W0 * .55); c.stroke(); }
        c.restore();
      });
    });
    }
    c.save(); c.filter = "brightness(0) blur(16px)"; c.globalAlpha = 0.13; c.drawImage(s.pc, 46, 18); c.restore(); c.filter = "none";
    c.drawImage(s.pc, 0, 0);
    // pot (front of the stems)
    const ps = clamp(potIn, 0, 1.2) * (1 - potOut);
    if (ps > 0.01) {
      c.save(); c.translate(s.PX, s.PY + 150); c.scale(0.9 + 0.1 * ps, ps); c.translate(-s.PX, -(s.PY + 150));
      const W1 = 92, W2 = 72, H = 150;
      const pg = c.createLinearGradient(s.PX - W1, 0, s.PX + W1, 0);
      pg.addColorStop(0, "#FBFBF8"); pg.addColorStop(.35, "#ECEEEC"); pg.addColorStop(.8, "#C9CFD1"); pg.addColorStop(1, "#AEB6BA");
      c.fillStyle = pg; c.beginPath(); c.moveTo(s.PX - W1, s.PY); c.lineTo(s.PX + W1, s.PY); c.lineTo(s.PX + W2, s.PY + H); c.quadraticCurveTo(s.PX, s.PY + H + 12, s.PX - W2, s.PY + H); c.closePath(); c.fill();
      // lip band + soft core highlight
      c.fillStyle = "rgba(255,255,255,.55)"; c.fillRect(s.PX - W1 + 2, s.PY + 4, 2 * W1 - 4, 3);
      c.fillStyle = "rgba(38,56,70,.12)"; c.fillRect(s.PX - W1 + 4, s.PY + 18, 2 * W1 - 8, 4);
      const hg = c.createLinearGradient(s.PX - W1, 0, s.PX + W1, 0); hg.addColorStop(.12, "rgba(255,255,255,0)"); hg.addColorStop(.24, "rgba(255,255,255,.7)"); hg.addColorStop(.36, "rgba(255,255,255,0)");
      c.fillStyle = hg; c.beginPath(); c.moveTo(s.PX - W1, s.PY); c.lineTo(s.PX + W1, s.PY); c.lineTo(s.PX + W2, s.PY + H); c.lineTo(s.PX - W2, s.PY + H); c.closePath(); c.fill();
      const bgd = c.createLinearGradient(0, s.PY + H - 40, 0, s.PY + H); bgd.addColorStop(0, "rgba(38,56,70,0)"); bgd.addColorStop(1, "rgba(38,56,70,.18)");
      c.fillStyle = bgd; c.fill();
      // soil + copper rim
      c.fillStyle = "#3A2E26"; c.beginPath(); c.ellipse(s.PX, s.PY, W1 - 6, 10, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = "#B8703F"; c.lineWidth = 5; c.beginPath(); c.ellipse(s.PX, s.PY, W1 - 2, 12, 0, 0, Math.PI * 2); c.stroke();
      c.restore();
    }
  },
});
