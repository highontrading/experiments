// Dust Sheet: a white linen dust sheet falls over him and the chair (unrolling down from his head to the floor, folds and
// soft light from screen-left), rests for a beat, then is whipped off to the upper right like an unveiling.
FX.def("sc_dust-sheet", {
  name: "Dust Sheet", cat: "decor",
  desc: "A white linen dust sheet drops over him and the chair like covered gallery furniture, folds catching the soft side light, then it is whipped off toward the top corner to unveil him.",
  use: "Reveals, launches, 'unveiling the new me', before/after and big announcements: any moment that should feel like a premiere.",
  needs: ["head"],
  params: {},
  pre: 0.0, post: 0.08,
  sfx: [["pv-whoosh", 0.0, -19, 0], ["paper", 0.06, -18, 0], ["pv-thump", 0.24, -17, 0], ["pv-whip", 0.5, -13, 0.4], ["pv-whoosh", 0.54, -17, 0.5], ["pv-shimmer", 0.78, -21, 0], ["pv-chime", 0.8, -22, 0]],
  setup(L) {
    // linen weave texture
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const g = c.getContext("2d"), r = rng(5521);
    for (let y = 0; y < 128; y += 2) { g.fillStyle = `rgba(90,104,112,${(0.02 + r() * 0.03).toFixed(3)})`; g.fillRect(0, y, 128, 1); }
    for (let x = 0; x < 128; x += 2) { g.fillStyle = `rgba(255,255,255,${(0.03 + r() * 0.05).toFixed(3)})`; g.fillRect(x, 0, 1, 128); }
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(80,92,100,${(0.03 + r() * 0.05).toFixed(3)})`; g.fillRect(r() * 128, r() * 128, 2 + r() * 5, 1); }
    return { weave: c, pat: null };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, cx = L.cf;
    if (lt < 0 || lt > d + 0.08) return;
    if (!s.pat) s.pat = cx.createPattern(s.weave, "repeat");
    const hx = k.head[0] - 648;
    // ---- silhouette of the draped figure (clockwise from bottom-left hem)
    const H = (x, y) => [x + hx, y];
    const base = [[96, 1616], [90, 1400], [100, 1240], [112, 1150], [140, 1092], [210, 1058], [300, 1008], [372, 966], [428, 928], [446, 874],
      [488, 800], [530, 712], H(548, 640), H(566, 566), H(606, 516), H(656, 504), H(694, 512), H(726, 548), H(748, 612), [796, 712],
      [846, 820], [856, 900], [858, 924], [866, 934], [872, 1000], [884, 1200], [906, 1400], [936, 1616]];
    const folds = [   // [points, width, darkness]
      [[H(640, 512), H(600, 640), [500, 860]], 22, 0.15], [[H(664, 512), H(712, 650), [820, 880]], 30, 0.2],
      [[H(650, 516), H(640, 700), [610, 920]], 26, 0.1], [[H(672, 520), H(706, 720), [742, 960]], 20, 0.12],
      [[[470, 780], [456, 860], [452, 930]], 16, 0.14], [[[612, 726], [650, 830], [676, 950]], 34, 0.13],
      [[[452, 934], [640, 990], [866, 1060]], 30, 0.2], [[[480, 966], [660, 1080], [872, 1190]], 44, 0.14],
      [[[830, 776], [856, 1000], [876, 1300], [910, 1610]], 30, 0.24], [[[760, 1090], [748, 1260], [770, 1420], [790, 1610]], 40, 0.18],
      [[[452, 944], [430, 1150], [418, 1400], [396, 1610]], 26, 0.2], [[[330, 976], [300, 1250], [282, 1610]], 46, 0.12],
      [[[206, 1040], [158, 1300], [146, 1610]], 22, 0.17], [[[600, 1010], [612, 1260], [626, 1610]], 52, 0.1]];
    // ---- pull-off: grabbed at the top, points leave in order of height toward the upper right
    const T0 = 0.5;
    const G = [1420, -520];
    const disp = ([x, y]) => {
      const q = clamp((lt - T0 - (y - 480) / 1120 * 0.2) / 0.34);
      const e = q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2;
      const sway = Math.sin(q * Math.PI) * 120 * (1 - (y - 480) / 1120);
      return [lerp(x, G[0] + (x - 640) * 0.25, e) - sway * 0.3, lerp(y, G[1] + (y - 900) * 0.35, e) + sway];
    };
    // gentle settle / billow while resting
    // the cloth drops the last ~55 px and settles with a soft bounce (the top moves most, the hem stays on the floor)
    const settle = lt < 0.16 ? 1 : 1 - spring(lt - 0.16, 0.45, 16);
    const bil = (p, i) => { const a = Math.sin(lt * 7 + i * 0.9) * 2.4 * clamp((lt - 0.3) / 0.1);
      return [p[0] + a, p[1] + Math.abs(a) * 0.3 - settle * 30 * clamp(1 - (p[1] - 480) / 1140)]; };
    const pts = base.map((p, i) => disp(bil(p, i)));
    const pulled = lt > T0;
    // ---- fall-in: the sheet unrolls from his head to the floor
    const fall = oCubic(clamp(lt / 0.26));
    const hemY = lerp(470, 1640, fall);
    // ---- draw
    cx.save();
    const vel = pulled ? Math.sin(Math.PI * clamp((lt - T0) / 0.5)) : 0;
    if (vel > 0.05) cx.filter = `blur(${(vel * 5).toFixed(1)}px)`;
    // contact shadow on the floor
    if (!pulled || lt < T0 + 0.3) {
      const so = (pulled ? 1 - clamp((lt - T0) / 0.3) : 1) * clamp((lt - 0.18) / 0.1);
      cx.save(); cx.filter = "blur(14px)"; cx.fillStyle = `rgba(38,56,70,${(0.32 * so).toFixed(3)})`;
      cx.beginPath(); cx.ellipse(530, 1620, 480, 22, 0, 0, Math.PI * 2); cx.fill(); cx.restore();
    }
    // outline path (Catmull-Rom through the points, wavy hem closing back to start)
    const path = () => {
      const P = pts, n = P.length; cx.beginPath(); cx.moveTo(P[0][0], P[0][1]);
      for (let i = 0; i < n - 1; i++) {
        const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(n - 1, i + 2)];
        cx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
      }
      // hem (scalloped by the folds)
      const a = P[n - 1], b = P[0];
      for (let j = 1; j <= 12; j++) { const t = j / 12, x = lerp(a[0], b[0], t), y = lerp(a[1], b[1], t) + Math.sin(t * Math.PI * 7) * 7 * (pulled ? 2 : 1); cx.lineTo(x, y); }
      cx.closePath();
    };
    path();
    cx.save(); cx.clip();
    if (!pulled) { cx.beginPath(); cx.rect(0, 0, 1080, hemY + Math.sin(lt * 20) * 4); cx.clip(); }
    // base linen with side light (bright left, cool shade right) and floor bounce
    const bb = pts.reduce((m, p) => [Math.min(m[0], p[0]), Math.min(m[1], p[1]), Math.max(m[2], p[0]), Math.max(m[3], p[1])], [1e9, 1e9, -1e9, -1e9]);
    const gr = cx.createLinearGradient(bb[0], 0, bb[2], 0);
    gr.addColorStop(0, "#F7F8F6"); gr.addColorStop(0.3, "#E9EDEC"); gr.addColorStop(0.7, "#C9D2D6"); gr.addColorStop(1, "#A4B3BB");
    cx.fillStyle = gr; cx.fillRect(bb[0] - 20, bb[1] - 20, bb[2] - bb[0] + 40, bb[3] - bb[1] + 40);
    const gv = cx.createLinearGradient(0, bb[1], 0, bb[3]);
    gv.addColorStop(0, "rgba(255,255,255,.18)"); gv.addColorStop(0.6, "rgba(255,255,255,0)"); gv.addColorStop(1, "rgba(96,116,128,.16)");
    cx.fillStyle = gv; cx.fillRect(bb[0] - 20, bb[1] - 20, bb[2] - bb[0] + 40, bb[3] - bb[1] + 40);
    cx.fillStyle = s.pat; cx.fillRect(bb[0] - 20, bb[1] - 20, bb[2] - bb[0] + 40, bb[3] - bb[1] + 40);
    // folds: soft shadow valley + highlight ridge on the light side
    folds.forEach(([f, fw, fd], i) => {
      const F = f.map((p, j) => disp(bil(p, i + j)));
      const stroke = (style, w, off, blur) => { cx.save(); cx.filter = `blur(${blur}px)`; cx.strokeStyle = style; cx.lineWidth = w; cx.lineCap = "round"; cx.beginPath();
        cx.moveTo(F[0][0] + off, F[0][1]);
        if (F.length === 3) cx.quadraticCurveTo(F[1][0] + off, F[1][1], F[2][0] + off, F[2][1]);
        else cx.bezierCurveTo(F[1][0] + off, F[1][1], F[2][0] + off, F[2][1], F[3][0] + off, F[3][1]);
        cx.stroke(); cx.restore(); };
      stroke(`rgba(64,82,96,${fd.toFixed(2)})`, fw, fw * 0.25, fw * 0.45);
      stroke("rgba(255,255,255,.5)", Math.max(6, fw * 0.3), -fw * 0.55, fw * 0.25);
    });
    // the shelf of the raised knee casts a soft shadow onto the hanging cloth below it
    cx.save(); cx.filter = "blur(18px)"; cx.fillStyle = "rgba(70,90,104,.22)"; cx.beginPath();
    const kp = [[120, 1110], [440, 950], [860, 1010], [860, 1080], [440, 1030], [120, 1170]].map((q, i) => disp(bil(q, i)));
    kp.forEach(([x, y], i) => i ? cx.lineTo(x, y) : cx.moveTo(x, y)); cx.closePath(); cx.fill(); cx.restore();
    // falling edge: a soft shadow band cast on him just under the descending hem
    if (!pulled && fall < 1) { const sg = cx.createLinearGradient(0, hemY - 30, 0, hemY + 4); sg.addColorStop(0, "rgba(60,76,88,0)"); sg.addColorStop(1, "rgba(60,76,88,.25)");
      cx.fillStyle = sg; cx.fillRect(0, hemY - 30, 1080, 34); }
    cx.restore();
    // hem / outline hairline
    path(); cx.strokeStyle = "rgba(255,255,255,.5)"; cx.lineWidth = 1.5; if (pulled || fall >= 1) cx.stroke();
    cx.restore();
    cx.filter = "none";
  },
});
