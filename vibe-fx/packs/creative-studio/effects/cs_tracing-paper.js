// Tracing Paper: a sheet of translucent tracing paper slides over the shot (frosting it), a graphite pencil traces
// his outline on it, and the sheet lifts away, carrying the drawing off with it.
FX.def("cs_tracing-paper", {
  name: "Tracing Paper", cat: "frame",
  desc: "A sheet of frosted tracing paper slides across the shot, a graphite pencil traces his outline onto it in one quick, sure line, then the sheet peels up and away, carrying the drawing with it and revealing the clear footage.",
  use: "Transitions into design, sketching or planning moments; 'drafting the idea', blueprints of a look or a process.",
  needs: ["cut"],
  params: {},
  pre: 0.02, post: 0.1,
  sfx: [["paper", 0.0, -15], ["pv-swipe", 0.02, -21], ["typing", 0.24, -30], ["pv-swipe", 0.3, -27], ["paper", 0.86, -16], ["pv-whoosh", 0.88, -19]],
  setup(L) {
    const sheet = el("div", "abs", L.OV);
    sheet.style.cssText = "left:-30px;top:-30px;width:1140px;height:1980px;transform-origin:100% 0;";
    const frost = el("div", "abs", sheet);
    frost.style.cssText = "inset:0;background:rgba(246,240,228,.42);backdrop-filter:blur(7px) brightness(1.06) saturate(.75);-webkit-backdrop-filter:blur(7px) brightness(1.06) saturate(.75);box-shadow:-30px 40px 80px rgba(24,12,4,.35);";
    const tc = document.createElement("canvas"); tc.width = 570; tc.height = 990; const tg = tc.getContext("2d"), r = rng(31);
    for (let i = 0; i < 2600; i++) { tg.fillStyle = `rgba(255,252,244,${(r() * 0.12).toFixed(3)})`; tg.fillRect(r() * 570, r() * 990, 1 + r() * 10, 0.7); }
    const fib = el("div", "abs", sheet); fib.style.cssText = `inset:0;background:url(${tc.toDataURL()}) 0 0/1140px 1980px;`;
    const art = el("canvas", "", sheet); art.width = 1080; art.height = 1920; art.style.cssText = "left:30px;top:30px";
    const curl = el("div", "abs", sheet);
    curl.style.cssText = "left:0;bottom:0;width:1140px;height:180px;background:linear-gradient(0deg,rgba(255,250,240,.0),rgba(255,250,240,0));";
    const tape = el("div", "abs", sheet);
    tape.style.cssText = "left:470px;top:330px;width:200px;height:56px;background:rgba(232,214,180,.78);transform:rotate(-3deg);box-shadow:0 2px 6px rgba(24,12,4,.2);";
    const pencil = el("div", "abs", L.OV);
    pencil.style.cssText = "left:0;top:0;width:0;height:0;";
    pencil.innerHTML = `<svg width="380" height="40" viewBox="0 0 380 40" style="position:absolute;left:0;top:-20px;transform-origin:0 20px;transform:rotate(-38deg);overflow:visible;filter:drop-shadow(-18px 26px 14px rgba(24,12,4,.45))">
      <path d="M0 20 L14 16 L14 24 Z" fill="#2b2622"/><path d="M14 16 L54 7 L54 33 L14 24 Z" fill="#e8c9a0"/>
      <rect x="54" y="7" width="270" height="26" fill="#E4572E"/><rect x="54" y="7" width="270" height="7" fill="#f2805c"/><rect x="54" y="26" width="270" height="7" fill="#a9381a"/>
      <rect x="324" y="6" width="24" height="28" fill="#c9a26a"/><rect x="348" y="7" width="22" height="26" rx="5" fill="#d9a49a"/></svg>`;
    return { sheet, art, g: art.getContext("2d"), tape, pencil, pts: null };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, g = s.g;
    if (!s.pts) {   // his outline (footage frame 204, from the matte), smoothed with Catmull-Rom, stopping above the caption zone
      const raw = [[346,708],[279,716],[265,750],[326,891],[285,951],[248,980],[243,1004],[359,1308],[373,1316],[386,1310],[416,1280],[424,1250],[443,1240],[494,1274],[515,1278],[545,1265],[562,1267],[579,1301],[574,1345],[618,1354],[641,1390],[663,1387],[679,1352],[749,1327],[806,1338],[919,1510],[913,1559],[1079,1559],[1061,1544],[1033,1497],[1013,1446],[1021,1422],[999,1211],[987,1176],[944,1155],[812,1133],[794,1090],[749,1055],[720,1045],[700,1017],[634,1024],[605,1019],[564,980],[499,896],[449,886],[437,877],[441,841],[423,773],[383,720]];
      const P = raw, n0 = P.length, pts = [];
      for (let i = 0; i < n0; i++) {
        const p0 = P[(i - 1 + n0) % n0], p1 = P[i], p2 = P[(i + 1) % n0], p3 = P[(i + 2) % n0];
        const segLen = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]), nn = Math.max(2, Math.round(segLen / 6));
        for (let j = 0; j < nn; j++) { const t = j / nn, t2 = t * t, t3 = t2 * t;
          const f = (a0, a1, a2, a3) => 0.5 * ((2 * a1) + (-a0 + a2) * t + (2 * a0 - 5 * a1 + 4 * a2 - a3) * t2 + (-a0 + 3 * a1 - 3 * a2 + a3) * t3);
          const x = f(p0[0], p1[0], p2[0], p3[0]), y = f(p0[1], p1[1], p2[1], p3[1]);
          pts.push([x, y, y > 1545 || x > 1068]); }
      }
      pts.push([pts[0][0], pts[0][1], false]);
      s.pts = pts;
    }
    L.hud("min");
    const si = oQuint(clamp(lt / 0.24));                  // slide in from the right
    const lift = ioCubic(clamp((lt - (d - 0.3)) / 0.3));  // peel up-left away
    vis(s.sheet, si > 0 && lift < 1);
    if (si <= 0 || lift >= 1) { vis(s.pencil, false); return; }
    s.sheet.style.transform = `translateX(${((1 - si) * 1140).toFixed(1)}px) translate(${(-lift * 400).toFixed(1)}px,${(-lift * 2100).toFixed(1)}px) rotate(${(-lift * 14).toFixed(2)}deg)`;
    // trace progress: graphite line with pressure (thicker on long sweeps, thinner on turns) and tooth
    const N = s.pts.length - 1, tpos = ioSine(clamp((lt - 0.22) / 0.52)) * N, n = Math.floor(tpos);
    g.clearRect(0, 0, 1080, 1920);
    g.lineCap = g.lineJoin = "round";
    const seg = (i0, i1, ox, oy, wMul, alpha) => {
      for (let i = i0; i < i1; i++) { const a = s.pts[i], b = s.pts[i + 1]; if (a[2] || b[2]) continue;
        const pr = rng(i * 7 + 3), c0 = s.pts[Math.max(0, i - 3)], c1 = s.pts[Math.min(N, i + 3)];
        const turn = Math.abs(Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.atan2(c1[1] - c0[1], c1[0] - c0[0]));
        const w = (2.0 + 1.3 * Math.cos(Math.min(turn, 1.5)) + pr() * 0.5) * wMul;
        g.strokeStyle = `rgba(58,48,41,${(alpha * (0.72 + pr() * 0.22)).toFixed(3)})`; g.lineWidth = w;
        g.beginPath(); g.moveTo(a[0] + ox, a[1] + oy); g.lineTo(b[0] + ox, b[1] + oy); g.stroke(); } };
    if (n > 0) {
      seg(0, Math.min(n, N), 0, 0, 1, 0.9);
      seg(0, Math.min(n, 14), 3, -2, 0.6, 0.45);                  // searching start strokes
      if (n >= N - 2) seg(N - 16, N, -2, 3, 0.6, 0.45);           // and an overlapping finish
      // graphite tooth: knock tiny specks out of the line
      g.save(); g.globalCompositeOperation = "destination-out"; g.fillStyle = "rgba(0,0,0,.5)";
      const r2 = rng(17); for (let i = 0; i < Math.min(n, N); i += 1) { const a = s.pts[i]; if (r2() < 0.5) g.fillRect(a[0] + (r2() - .5) * 3, a[1] + (r2() - .5) * 3, 1.2, 1.2); }
      g.restore();
    }
    // pencil follows the tip
    const ta = s.pts[Math.min(n, N)], tb = s.pts[Math.min(n + 1, N)], fr = tpos - n; const tip = [lerp(ta[0], tb[0], fr), lerp(ta[1], tb[1], fr)];
    const pin = clamp((lt - 0.16) / 0.1), pout = oCubic(clamp((lt - 0.76) / 0.14));
    vis(s.pencil, pin > 0 && pout < 1);
    const px = tip[0] + pout * 300, py = tip[1] - pout * 300 - (1 - pin) * 80;
    s.pencil.style.transform = `translate(${px.toFixed(1)}px,${py.toFixed(1)}px)`;
    s.pencil.style.opacity = (pin * (1 - pout)).toFixed(3);
  },
});
