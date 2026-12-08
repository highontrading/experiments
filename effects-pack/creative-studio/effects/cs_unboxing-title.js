// Unboxing Title: a kraft archive box drops onto the wire shelf, its vermilion tape splits, the four flaps spring open
// in perspective with a warm glow, and a cream letterpress title card lifts out and settles over the shelving; then it
// drops back in, the flaps fold shut and the box lifts away.
FX.def("cs_unboxing-title", {
  name: "Unboxing Title", cat: "text",
  desc: "A kraft archive box lands on his wire shelf, its vermilion tape splits and the four flaps spring open in perspective with a warm glow, and a cream letterpress title card lifts out, arcs up over the shelving and settles before dropping back in.",
  use: "Reveals, launches, 'new in', first looks or any title that should feel like it was just unpacked.",
  needs: [],
  params: { kicker: "JUST IN —", title: "Unboxed", foot: "STUDIO DROP · Nº 001" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-thump", 0.08, -16, 0.5], ["paper", 0.12, -15, 0.5], ["pv-pop", 0.16, -19, 0.5], ["pv-glow", 0.22, -21, 0.4], ["pv-whoosh", 0.28, -19, 0.2], ["pv-tick", 0.52, -21, -0.1], ["paper", 0.94, -20, 0.5]],
  setup(L) {
    const P = this.params;
    const tc = document.createElement("canvas"); tc.width = tc.height = 160; const tg = tc.getContext("2d"), r = rng(611);
    tg.fillStyle = "#C79A68"; tg.fillRect(0, 0, 160, 160);
    for (let i = 0; i < 1400; i++) { const a = r() * 0.16; tg.strokeStyle = r() < 0.55 ? `rgba(80,45,15,${a})` : `rgba(255,232,195,${a})`;
      tg.lineWidth = 0.5 + r() * 0.9; const x = r() * 160, y = r() * 160, an = r() * 6.28, l = 2 + r() * 8;
      tg.beginPath(); tg.moveTo(x, y); tg.lineTo(x + Math.cos(an) * l, y + Math.sin(an) * l); tg.stroke(); }
    for (let x = 0; x < 160; x += 8) { tg.fillStyle = "rgba(90,55,20,.05)"; tg.fillRect(x, 0, 3, 160); }
    const clip = el("div", "abs", L.IF); clip.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const card = el("div", "abs", clip);
    card.style.cssText = `left:0;top:0;width:400px;height:256px;border-radius:6px;color:var(--ink);transform-origin:50% 50%;
      background:linear-gradient(160deg,#F8F1E5 0%,#F1E6D3 70%,#E6D6BD 100%);
      box-shadow:0 34px 60px rgba(24,12,4,.5),0 8px 18px rgba(24,12,4,.35),inset 0 1px 0 rgba(255,255,255,.7);`;
    card.innerHTML = `<div style="position:absolute;inset:13px;border:1px solid rgba(23,17,12,.16);border-radius:3px"></div>
      <div style="position:absolute;left:32px;top:32px;font:500 20px var(--mono);letter-spacing:.24em;color:var(--sepia)">${P.kicker}</div>
      <div style="position:absolute;left:30px;top:64px;font:italic 400 112px/1 var(--serif);letter-spacing:-.02em;color:#1E150E;text-shadow:0 1px 0 rgba(255,255,255,.6)">${P.title}</div>
      <div style="position:absolute;left:32px;right:32px;bottom:30px;border-top:1px solid rgba(23,17,12,.2);padding-top:11px;font:500 20px var(--mono);letter-spacing:.18em;color:rgba(23,17,12,.6)">${P.foot}</div>
      <div class="sh" style="position:absolute;inset:0;border-radius:6px;background:linear-gradient(115deg,rgba(255,255,255,0) 40%,rgba(255,255,255,.4) 50%,rgba(255,255,255,0) 60%);background-size:300% 100%;"></div>`;
    return { tex: tc, clip, card, sh: card.querySelector(".sh") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, c = L.cf;
    const ex = clamp((lt - (d - 0.26)) / 0.26), exE = ioCubic(ex);
    const X0 = 736, X1 = 948, Y0 = 448, Y1 = 600, BD = 130, EX = 520, EY = 250, FOC = 1000, MX = (X0 + X1) / 2;
    const land = lt < 0.14 ? -260 * Math.pow(1 - clamp(lt / 0.14), 2) : 0;
    const sq = Math.sin(Math.PI * clamp((lt - 0.14) / 0.12)) * 0.05;
    const lift = -40 * iCubic(clamp((ex - 0.55) / 0.45));
    const alpha = clamp(lt / 0.06) * (1 - clamp((ex - 0.7) / 0.3));
    const dy = land + lift;
    const P = (x, y, z) => { const sc = FOC / (FOC + z); const yy = Y1 + (y - Y1) * (1 - sq) + dy; return [EX + (x - EX) * sc, EY + (yy - EY) * sc]; };
    const poly = (pts, fill, stroke) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath();
      c.fillStyle = fill; c.fill(); if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1; c.stroke(); } };
    const pat = c.createPattern(s.tex, "repeat");
    const shade = (pts, a) => { poly(pts, pat); if (a > 0) poly(pts, `rgba(40,22,8,${a.toFixed(3)})`); };
    const o = (t0, z = 0.5, w = 15) => clamp(spring(lt - t0, z, w), 0, 1.2) * (1 - exE);
    const aF = o(0.16) * 128, aB = o(0.2) * 100, aL = o(0.23, 0.45) * 128, aR = o(0.26, 0.45) * 112;
    const rad = (a) => a * Math.PI / 180;
    c.save(); c.globalAlpha = alpha;
    // occlusion shadow on the wall behind + contact shadow on the shelf
    const bk = P(MX, Y1, BD);
    const ow = c.createRadialGradient(bk[0] - 20, bk[1] - 60, 20, bk[0] - 20, bk[1] - 60, 190); ow.addColorStop(0, "rgba(24,12,4,.28)"); ow.addColorStop(1, "rgba(24,12,4,0)");
    c.fillStyle = ow; c.fillRect(bk[0] - 230, bk[1] - 260, 420, 300);
    const sh = c.createRadialGradient(MX - 10, Y1 + 4, 10, MX - 10, Y1 + 4, 160); sh.addColorStop(0, "rgba(24,12,4,.55)"); sh.addColorStop(1, "rgba(24,12,4,0)");
    c.save(); c.translate(MX - 10, Y1 + 4); c.scale(1, 0.18); c.translate(-(MX - 10), -(Y1 + 4)); c.fillStyle = sh; c.fillRect(MX - 190, Y1 - 160, 360, 330); c.restore();
    const op = clamp((aF + aB) / 160);
    // the open mouth: dark interior with warm light rising from inside
    const mouth = [P(X0, Y0, 0), P(X1, Y0, 0), P(X1, Y0, BD), P(X0, Y0, BD)];
    poly(mouth, "#24170D");
    if (op > 0.01) { const ip = P(MX, Y0, BD / 2); const ig = c.createRadialGradient(ip[0], ip[1], 4, ip[0], ip[1], 110);
      ig.addColorStop(0, `rgba(255,200,130,${(0.75 * op).toFixed(3)})`); ig.addColorStop(1, "rgba(160,90,40,0)");
      c.save(); c.beginPath(); mouth.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.clip(); c.fillStyle = ig; c.fillRect(ip[0] - 130, ip[1] - 130, 260, 260); c.restore(); }
    if (op > 0.01) { const gp = P(MX, Y0, BD / 2); const gg = c.createRadialGradient(gp[0], gp[1], 4, gp[0], gp[1], 170);
      gg.addColorStop(0, `rgba(255,214,150,${(0.55 * op).toFixed(3)})`); gg.addColorStop(1, "rgba(255,190,120,0)");
      c.globalCompositeOperation = "screen"; c.fillStyle = gg; c.fillRect(gp[0] - 180, gp[1] - 180, 360, 360); c.globalCompositeOperation = "source-over"; }
    const flap = (a, b, dir, len, lightA, tape) => {
      const q = [a, b, [b[0] + dir[0] * len, b[1] + dir[1] * len, b[2] + dir[2] * len], [a[0] + dir[0] * len, a[1] + dir[1] * len, a[2] + dir[2] * len]];
      const pts = q.map(v => P(v[0], v[1], v[2]));
      shade(pts, lightA);
      c.strokeStyle = "rgba(255,236,205,.45)"; c.lineWidth = 2.2; c.setLineDash([2, 2]); c.beginPath(); c.moveTo(pts[2][0], pts[2][1]); c.lineTo(pts[3][0], pts[3][1]); c.stroke(); c.setLineDash([]);
      c.strokeStyle = "rgba(60,34,12,.35)"; c.lineWidth = 1; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); c.lineTo(pts[1][0], pts[1][1]); c.stroke();
      if (tape) { const mx0 = (a[0] + b[0]) / 2, w = 14;
        const t0 = [mx0 - w, a[1], a[2]], t1 = [mx0 + w, a[1], a[2]];
        const tp = [P(...t0), P(...t1), P(t1[0] + dir[0] * len, t1[1] + dir[1] * len, t1[2] + dir[2] * len), P(t0[0] + dir[0] * len, t0[1] + dir[1] * len, t0[2] + dir[2] * len)];
        poly(tp, "#E4572E"); poly(tp, `rgba(40,12,4,${(lightA * 0.8).toFixed(3)})`); }
    };
    const tb = rad(aB); flap([X0, Y0, BD], [X1, Y0, BD], [0, -Math.sin(tb), -Math.cos(tb)], BD / 2, 0.28, true);
    const tl = rad(aL); flap([X0, Y0, 0], [X0, Y0, BD], [Math.cos(tl), -Math.sin(tl), 0], (X1 - X0) / 2 * 0.92, 0.38 - 0.2 * Math.sin(tl), false);
    const tr = rad(aR); flap([X1, Y0, BD], [X1, Y0, 0], [-Math.cos(tr), -Math.sin(tr), 0], (X1 - X0) / 2 * 0.8, 0.05, false);
    shade([P(X0, Y0, 0), P(X0, Y0, BD), P(X0, Y1, BD), P(X0, Y1, 0)], 0.42);
    const fp = [P(X0, Y0, 0), P(X1, Y0, 0), P(X1, Y1, 0), P(X0, Y1, 0)];
    shade(fp, 0.04);
    const lg = c.createLinearGradient(X0, 0, X1, 0); lg.addColorStop(0, "rgba(40,22,8,.16)"); lg.addColorStop(0.7, "rgba(255,230,190,0)"); lg.addColorStop(1, "rgba(255,230,190,.2)");
    poly(fp, lg, "rgba(80,48,20,.45)");
    const q0 = P(X0 + 22, Y0 + 40, 0), q1 = P(X0 + 118, Y0 + 92, 0);
    c.fillStyle = "rgba(244,235,221,.92)"; c.fillRect(q0[0], q0[1], q1[0] - q0[0], q1[1] - q0[1]);
    c.fillStyle = "rgba(60,34,12,.45)"; for (let i = 0; i < 3; i++) c.fillRect(q0[0] + 10, q0[1] + 14 + i * 12, (q1[0] - q0[0]) * (i === 2 ? 0.4 : 0.75), 2);
    const lb = P(X0 + 16, Y1 - 20, 0); c.fillStyle = "rgba(55,30,12,.7)"; c.font = "500 15px Mono"; c.fillText("ARCHIVE · Nº 03", lb[0], lb[1]);
    const ar = P(X1 - 34, Y1 - 46, 0); c.strokeStyle = "rgba(55,30,12,.6)"; c.lineWidth = 2.2; c.beginPath();
    c.moveTo(ar[0] - 8, ar[1] - 2); c.lineTo(ar[0], ar[1] - 12); c.lineTo(ar[0] + 8, ar[1] - 2); c.moveTo(ar[0], ar[1] - 12); c.lineTo(ar[0], ar[1] + 10); c.stroke();
    const tt = [P(MX - 14, Y0, 0), P(MX + 14, Y0, 0), P(MX + 14, Y0 + 30, 0), P(MX - 14, Y0 + 30, 0)]; poly(tt, "#E4572E"); poly(tt, "rgba(40,12,4,.12)");
    const tf = rad(aF); flap([X0, Y0, 0], [X1, Y0, 0], [0, -Math.sin(tf), Math.cos(tf)], BD / 2, tf > Math.PI / 2 ? 0.1 : 0.3, true);
    c.restore();
    const cp = clamp(spring(lt - 0.28, 0.62, 9.5), 0, 1.15);
    const back = iCubic(clamp(ex / 0.7));
    const u = cp * (1 - back);
    const mx = MX, my = Y0 + 2 + dy;
    const tx = 560, ty = 512;
    const cx = lerp(mx, tx, u) + Math.sin(Math.PI * clamp(u)) * 20;
    const cy = lerp(my + 60, ty, u) - Math.sin(Math.PI * clamp(u)) * 90;
    const sc = lerp(0.3, 1, clamp(u, 0, 1.08));
    const rot = lerp(9, -2, clamp(u)) + Math.sin(lt * 3.2) * 0.5 * clamp(u);
    vis(s.card, u > 0.002);
    s.card.style.transform = `translate(${(cx - 200).toFixed(1)}px,${(cy - 128).toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
    s.card.style.opacity = clamp(u * 6).toFixed(3);
    const xl = X0 - 30, xr = X1 + 40;
    s.clip.style.clipPath = (u < 0.45) ? `polygon(0 0,1080px 0,1080px 1920px,${xr}px 1920px,${xr}px ${my}px,${xl}px ${my}px,${xl}px 1920px,0 1920px)` : "none";
    s.sh.style.backgroundPosition = `${(100 - clamp((lt - 0.5) / 0.4) * 100).toFixed(1)}% 0`;
  },
});
