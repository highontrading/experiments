// Rose Line: a single continuous ivory line draws a long-stemmed rose on the wall he is looking at,
// stem first, then the leaves, then the bloom spiralling into its heart; a champagne nib leads the line.
FX.def("rd_rose-line", {
  name: "Rose Line", cat: "decor",
  desc: "A single unbroken ivory line draws a long-stemmed rose on the crimson wall behind him, stem, leaves and then the bloom spiralling into its heart, led by a glowing champagne nib.",
  use: "Romance, beauty, florals, Valentine's and gifting lines, or any soft beat that wants a hand-made, gallery-art moment.",
  needs: ["cut"],
  params: { x: 190, y: 720, scale: 1.0 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-shimmer", 0.0, -19], ["pv-swipe", 0.04, -24, -0.6], ["pv-typing", 0.1, -30, -0.5], ["pv-glow", 0.62, -18, -0.4], ["pv-reverse", 1.04, -24]],
  setup(L) {
    // ---- the line: designed control points (bloom centre at 0,0; stem runs down), smoothed with Catmull-Rom
    const C = [
      [40, 860], [34, 760], [22, 660], [14, 580],                                     // stem, lower
      [-26, 540], [-84, 508], [-140, 500], [-100, 540], [-40, 560], [8, 548],          // left leaf, out and back
      [4, 470], [0, 390],                                                             // stem
      [40, 352], [96, 318], [150, 312], [112, 356], [50, 370], [2, 352],               // right leaf
      [-4, 280], [-2, 200], [0, 142],                                                 // neck into the cup
      [-64, 124], [-114, 66], [-132, -8], [-130, -56], [-152, -92],                    // cup, left side up to a flared lip
      [-100, -100], [-24, -118], [58, -112], [118, -94], [156, -84], [134, -46],       // back rim over the top, right lip
      [128, 12], [98, 76], [44, 114], [-12, 120],                                      // cup, right side down
      [-66, 78], [-92, 8], [-78, -34],                                                // front petal, up the left
      [-30, -20], [38, -22], [90, -40],                                               // across the front lip
    ];
    // the heart: an elliptical spiral seen from three-quarters above, winding into the centre
    for (let i = 1; i <= 26; i++) {
      const t = i / 26, a = -0.35 + t * 3.4 * Math.PI, rx = 84 * Math.pow(1 - t, 0.85) + 6;
      C.push([4 + Math.cos(a) * rx, -70 + Math.sin(a) * rx * 0.46]);
    }
    const pts = [];
    const P = (i) => C[Math.max(0, Math.min(C.length - 1, i))];
    for (let i = 0; i < C.length - 1; i++) {
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      for (let s = 0; s < 14; s++) {
        const t = s / 14, t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(j => 0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)));
      }
    }
    pts.push(C[C.length - 1]);
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const cap = el("div", "abs", L.OV);
    cap.style.cssText = "right:120px;top:1450px;text-align:right;font:500 22px/1.7 var(--mono);letter-spacing:.24em;text-transform:uppercase;color:var(--ivory);white-space:nowrap;";
    cap.innerHTML = `<div style="width:56px;height:1px;background:var(--ivory);margin:0 0 18px auto"></div>Rosa<br><span style="color:var(--muted)">One line</span>`;
    return { pts, cum, total: cum[cum.length - 1], cap };
  },
  frame(k, L, s) {
    L.cut(true);
    const lt = k.lt, ctx = L.cb, prm = this.params;
    const ex = k.out(0.2, iCubic);
    const dp = ioSine(clamp((lt - 0.03) / 0.76));           // drawing progress
    const len = s.total * dp;
    const X = (p) => prm.x + p[0] * prm.scale, Y = (p) => prm.y + p[1] * prm.scale;
    // gentle breath of the whole drawing while it is drawn
    ctx.save();
    const drift = ioSine(clamp(lt / k.d));
    ctx.translate(prm.x, prm.y); ctx.scale(1 + 0.02 * drift, 1 + 0.02 * drift); ctx.translate(-prm.x, -prm.y - ex * 18);
    const trace = (w, col, a, sh) => {
      ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = "round"; ctx.lineJoin = "round";
      if (sh) { ctx.shadowColor = "rgba(20,0,4,.55)"; ctx.shadowBlur = 10; ctx.shadowOffsetX = 4; ctx.shadowOffsetY = 7; }
      ctx.beginPath(); ctx.moveTo(X(s.pts[0]), Y(s.pts[0]));
      let i = 1;
      for (; i < s.pts.length && s.cum[i] <= len; i++) ctx.lineTo(X(s.pts[i]), Y(s.pts[i]));
      if (i < s.pts.length) { const f = (len - s.cum[i - 1]) / (s.cum[i] - s.cum[i - 1] || 1);
        const a0 = s.pts[i - 1], a1 = s.pts[i]; ctx.lineTo(X(a0) + (X(a1) - X(a0)) * f, Y(a0) + (Y(a1) - Y(a0)) * f); }
      ctx.stroke();
      ctx.shadowColor = "transparent"; ctx.shadowBlur = 0; ctx.shadowOffsetX = ctx.shadowOffsetY = 0;
    };
    if (ex > 0) ctx.filter = `blur(${(ex * 6).toFixed(2)}px)`;
    if (len > 0.5) {
      trace(4.6, "#F2EDE3", 1 - ex, true);
      // the nib: champagne glow at the drawing head while it moves
      let i = 1; while (i < s.pts.length - 1 && s.cum[i] < len) i++;
      const hx = X(s.pts[i]), hy = Y(s.pts[i]);
      const na = clamp((0.9 - dp) / 0.1) * clamp(dp / 0.02) * (1 - ex);
      if (na > 0.001) {
        const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, 34);
        g.addColorStop(0, "rgba(230,207,159,.85)"); g.addColorStop(1, "rgba(230,207,159,0)");
        ctx.globalAlpha = na; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hx, hy, 34, 0, 7); ctx.fill();
        ctx.fillStyle = "#E6CF9F"; ctx.beginPath(); ctx.arc(hx, hy, 6, 0, 7); ctx.fill();
      }
    }
    // when the line closes in the heart: a soft champagne bloom glow
    const hb = Math.sin(clamp((lt - 0.8) / 0.4) * Math.PI) * (1 - ex);
    if (hb > 0.001) {
      const cx = X([4, -10]), cy = Y([4, -10]);
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 160);
      g.addColorStop(0, "rgba(230,207,159,.22)"); g.addColorStop(1, "rgba(230,207,159,0)");
      ctx.globalAlpha = hb; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 160, 0, 7); ctx.fill();
    }
    ctx.restore();
    ctx.filter = "none";
    const ca = k.env(0.4, 0.2, oExpo);
    fx(s.cap, ca, 0, `translateY(${((1 - ca) * 20).toFixed(1)}px)`);
  },
});
