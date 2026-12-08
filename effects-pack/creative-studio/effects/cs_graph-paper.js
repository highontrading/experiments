// Graph Paper: a sheet of pale green-grey engineering paper slides in over the shelving, and a graphite pencil plots a
// hand-drawn line chart (wobbly ruled axes, X marks, a sketchy line), then rings the last point in vermilion.
FX.def("cs_graph-paper", {
  name: "Graph Paper", cat: "data",
  desc: "A curled sheet of pale green-grey engineering graph paper slides in over the shelves and a graphite pencil plots a hand-drawn line chart: wobbly ruled axes, pressed X marks joined by a sketchy rising line, and the last point circled twice in vermilion.",
  use: "Growth, progress and 'the numbers went up' moments when the data should feel personal, analogue and hand-made.",
  needs: [],
  params: { title: "Coffee / week", data: [2, 3, 2.6, 4.2, 3.8, 5.6, 7.4] },
  pre: 0.02, post: 0.08,
  sfx: [["paper", 0.0, -15, 0.4], ["pv-typing", 0.18, -21, 0.4], ["pv-tick", 0.4, -24, 0.4], ["pv-tick", 0.52, -24, 0.4], ["pv-pop3", 0.78, -19, 0.4], ["paper", 1.0, -19, 0.5]],
  setup(L) {
    const P = this.params;
    const SW = 400, SH = 470;
    const wrap = el("div", "abs", L.IF);
    wrap.style.cssText = `left:600px;top:372px;width:${SW}px;height:${SH}px;transform-origin:50% 100%;`;
    const sh = el("div", "abs", wrap);
    sh.style.cssText = `left:0;top:0;width:${SW}px;height:${SH}px;background:rgba(20,10,4,.6);filter:blur(16px);transform:translate(-16px,20px) skewX(-1deg);border-radius:4px;`;
    const cv = el("canvas", "", wrap); cv.width = SW * 2; cv.height = SH * 2;
    cv.style.cssText = `position:absolute;left:0;top:0;width:${SW}px;height:${SH}px;border-radius:3px;`;
    // static paper with grid
    const base = document.createElement("canvas"); base.width = SW * 2; base.height = SH * 2;
    const b = base.getContext("2d"); b.scale(2, 2);
    const pg = b.createLinearGradient(0, 0, SW, SH);
    pg.addColorStop(0, "#DCE2D2"); pg.addColorStop(0.6, "#E4E8DA"); pg.addColorStop(1, "#EEF0E4");
    b.fillStyle = pg; b.fillRect(0, 0, SW, SH);
    const r = rng(5); for (let i = 0; i < 1600; i++) { b.fillStyle = `rgba(${r() < .5 ? "80,90,70" : "255,255,245"},${(0.04 + r() * 0.06).toFixed(3)})`; b.fillRect(r() * SW, r() * SH, 1 + r() * 2, 1); }
    for (let x = 0; x <= SW; x += 11) { b.fillStyle = x % 55 === 0 ? "rgba(96,128,104,.42)" : "rgba(110,140,116,.2)"; b.fillRect(x, 0, x % 55 === 0 ? 1.2 : 0.7, SH); }
    for (let y = 0; y <= SH; y += 11) { b.fillStyle = y % 55 === 0 ? "rgba(96,128,104,.42)" : "rgba(110,140,116,.2)"; b.fillRect(0, y, SW, y % 55 === 0 ? 1.2 : 0.7); }
    // curl shading + window light on the right
    const cg = b.createLinearGradient(0, 0, SW, 0); cg.addColorStop(0, "rgba(60,50,30,.16)"); cg.addColorStop(0.12, "rgba(60,50,30,0)"); cg.addColorStop(0.85, "rgba(255,240,210,0)"); cg.addColorStop(1, "rgba(255,240,210,.2)");
    b.fillStyle = cg; b.fillRect(0, 0, SW, SH);
    const bg2 = b.createLinearGradient(0, SH - 60, 0, SH); bg2.addColorStop(0, "rgba(60,50,30,0)"); bg2.addColorStop(1, "rgba(60,50,30,.14)"); b.fillStyle = bg2; b.fillRect(0, SH - 60, SW, 60);
    // title in pencil handwriting
    // pencil
    const pen = el("div", "abs", L.IF);
    pen.style.cssText = "left:0;top:0;width:300px;height:22px;transform-origin:0 50%;";
    pen.innerHTML = `<div style="position:absolute;left:0;top:7px;width:0;height:0;border-top:4px solid transparent;border-bottom:4px solid transparent;border-right:14px solid #2B2622"></div>
      <div style="position:absolute;left:12px;top:2px;width:0;height:0;border-top:9px solid transparent;border-bottom:9px solid transparent;border-right:30px solid #E3C9A0"></div>
      <div style="position:absolute;left:42px;top:2px;width:210px;height:18px;border-radius:2px;background:linear-gradient(180deg,#2F5B5E 0%,#3E7275 35%,#244648 100%)"></div>
      <div style="position:absolute;left:252px;top:2px;width:22px;height:18px;background:linear-gradient(180deg,#F0D49A,#A98245)"></div>
      <div style="position:absolute;left:274px;top:3px;width:22px;height:16px;border-radius:0 6px 6px 0;background:#C9A08A"></div>`;
    const pensh = el("div", "abs", L.IF);
    pensh.style.cssText = "left:0;top:0;width:290px;height:14px;border-radius:7px;background:rgba(20,10,4,.3);filter:blur(10px);transform-origin:0 50%;";
    L.IF.insertBefore(pensh, pen);
    return { title: P.title, wrap, sh, cv, g: cv.getContext("2d"), base, pen, pensh, SW, SH, data: P.data };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, g = s.g, SW = s.SW, SH = s.SH;
    // sheet slides in from the right with a slight rotation, settles; exits by sliding down-right
    const sin = spring(lt, 0.72, 14), ex = iCubic(clamp((lt - (d - 0.18)) / 0.16));
    const tx = (1 - sin) * 520 + ex * 560, rot = (1 - sin) * 9 - 2.2 + ex * 8, ty = ex * 80;
    fx(s.wrap, clamp(lt / 0.04) * (1 - clamp((ex - 0.6) / 0.4)), 0, `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) rotate(${rot.toFixed(2)}deg)`);
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, SW * 2, SH * 2); g.drawImage(s.base, 0, 0); g.setTransform(2, 0, 0, 2, 0, 0);
    g.fillStyle = "rgba(52,50,46,.86)"; g.font = "400 44px Hand"; g.fillText(s.title, 34, 66); g.font = "500 20px Mono"; g.fillStyle = "rgba(52,60,50,.6)"; g.fillText("FIG. 2", SW - 100, 60);
    // chart geometry
    const X0 = 54, Y0 = 410, X1 = 370, Y1 = 112, D = s.data, n = D.length, mx = 8;
    const pt = (i) => [X0 + 22 + i * (X1 - X0 - 40) / (n - 1), Y0 - D[i] / mx * (Y0 - Y1)];
    const wob = (x, y, i) => [x + Math.sin(i * 1.7 + y * 0.05) * 0.9, y + Math.cos(i * 1.3 + x * 0.04) * 0.9];
    const pencil = (al, w) => { g.strokeStyle = `rgba(48,46,44,${al})`; g.lineWidth = w; g.lineCap = "round"; g.lineJoin = "round"; };
    // axes
    const ax = oCubic(clamp((lt - 0.14) / 0.16));
    pencil(0.85, 2.2); g.beginPath();
    for (let t = 0; t <= ax; t += 0.02) { const [x, y] = wob(X0, lerp(Y0 + 6, Y1 - 10, t), t * 40); t ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    g.beginPath(); for (let t = 0; t <= ax; t += 0.02) { const [x, y] = wob(lerp(X0 - 6, X1 + 10, t), Y0, t * 40); t ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    // plot: line segments + X marks appear as the pencil travels
    const pp = clamp((lt - 0.3) / 0.46);
    const segF = pp * (n - 1);
    let tip = pt(0);
    pencil(0.9, 2.6);
    for (let i = 0; i < n - 1; i++) {
      const f = clamp(segF - i); if (f <= 0) break;
      const [ax0, ay0] = pt(i), [ax1, ay1] = pt(i + 1);
      g.beginPath(); for (let t = 0; t <= f + 1e-6; t += 0.05) { const [x, y] = wob(lerp(ax0, ax1, t), lerp(ay0, ay1, t), i * 9 + t * 20); t ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
      tip = [lerp(ax0, ax1, f), lerp(ay0, ay1, f)];
    }
    for (let i = 0; i < n; i++) { if (pp <= 0 || segF < i - 0.02) break; const [x, y] = pt(i); pencil(0.95, 2.4);
      g.beginPath(); g.moveTo(x - 6, y - 6); g.lineTo(x + 6, y + 6); g.moveTo(x + 6, y - 6); g.lineTo(x - 6, y + 6); g.stroke(); }
    // the last point: circled twice in vermilion pencil, with a value
    const cp = oCubic(clamp((lt - 0.78) / 0.2));
    if (cp > 0) { const [x, y] = pt(n - 1); g.strokeStyle = "rgba(228,87,46,.92)"; g.lineWidth = 2.6; g.lineCap = "round";
      g.beginPath(); for (let t = 0; t <= cp * 1.9; t += 0.03) { const a = -2.2 + t * Math.PI * 2, rr = 20 + t * 2.5; const px = x + Math.cos(a) * rr * 1.1, py = y + Math.sin(a) * rr * 0.92; t ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke();
      g.globalAlpha = cp; g.fillStyle = "rgba(200,66,30,.95)"; g.font = "400 40px Hand"; g.fillText("7.4", x - 76, y - 10); g.globalAlpha = 1; }
    if (pp > 0 && pp < 1) tip = tip; else if (pp >= 1) tip = pt(n - 1);
    // pencil follows the tip (sheet space -> world space, accounting for the sheet transform)
    const ang = rot * Math.PI / 180, wx0 = 600 + SW / 2, wy0 = 372 + SH;
    const lx = tip[0] - SW / 2, ly = tip[1] - SH;
    const wx = wx0 + tx + lx * Math.cos(ang) - ly * Math.sin(ang), wy = wy0 + ty + lx * Math.sin(ang) + ly * Math.cos(ang);
    const pin = clamp((lt - 0.26) / 0.1), pout = clamp((lt - 0.8) / 0.12);
    const pv = Math.min(oCubic(pin), 1 - iCubic(pout));
    const pa = 38 + 4 * Math.sin(lt * 18);
    const away = (1 - pv) * 120;
    fx(s.pen, pv, 0, `translate(${(wx + away).toFixed(1)}px, ${(wy - 11 + away * 0.6).toFixed(1)}px) rotate(${pa.toFixed(2)}deg)`);
    fx(s.pensh, pv * 0.8, 0, `translate(${(wx - 16 + away).toFixed(1)}px, ${(wy + 14 + away * 0.6).toFixed(1)}px) rotate(${(pa + 4).toFixed(2)}deg)`);
  },
});
