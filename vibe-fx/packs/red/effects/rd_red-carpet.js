// Red Carpet: a lacquer velvet runner unrolls under his feet, brass stanchions glide in on both sides, velvet ropes drop and swing into place, and two press flashes pop.
FX.def("rd_red-carpet", {
  name: "Red Carpet", cat: "decor",
  desc: "A deep lacquer velvet runner with champagne trim unrolls under his feet, brass stanchions glide in on both sides, oxblood velvet ropes drop and swing into place, and two press flashes pop.",
  use: "Arrivals, launches, premieres and 'main character' moments: when the subject should feel like the event.",
  needs: ["cut"],
  params: {},
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -17], ["paper", 0.04, -22], ["pv-swipe", 0.14, -18, -0.5], ["pv-swipe", 0.2, -18, 0.5], ["pv-thump", 0.3, -16], ["pv-click", 0.5, -18, -0.4], ["pv-click", 0.55, -18, 0.4],
    ["camera-flash", 0.78, -18, -0.6], ["shutter", 0.8, -22, -0.6], ["camera-flash", 1.02, -19, 0.6], ["pv-reverse", 1.26, -21]],
  setup(L) { return {}; },
  frame(k, L, s) {
    L.cut(true);
    const g = L.cb, t = k.lt;
    const ex = clamp((t - (k.d - 0.32)) / 0.32);
    const exE = ioCubic(ex);
    // ---- carpet: unrolls from the seam toward camera
    const SEAM = 1588, BOT = 1935;
    const up = ioCubic(clamp((t - 0.02) / 0.42)) * (1 - exE);
    const yF = lerp(SEAM, BOT, up);
    const edge = (y) => { const q = (y - SEAM) / (BOT - SEAM); return [lerp(372, 196, q), lerp(708, 884, q)]; };
    if (yF > SEAM + 1) {
      const [l0, r0] = edge(SEAM), [l1, r1] = edge(yF);
      const cg = g.createLinearGradient(0, SEAM, 0, BOT);
      cg.addColorStop(0, "#2A060B"); cg.addColorStop(0.5, "#4A0A12"); cg.addColorStop(1, "#5E0E18");
      g.fillStyle = cg; g.beginPath(); g.moveTo(l0, SEAM); g.lineTo(r0, SEAM); g.lineTo(r1, yF); g.lineTo(l1, yF); g.closePath(); g.fill();
      // velvet sheen down the middle
      const sh = g.createLinearGradient(l1, 0, r1, 0);
      sh.addColorStop(0, "rgba(0,0,0,.25)"); sh.addColorStop(0.5, "rgba(233,185,181,.10)"); sh.addColorStop(1, "rgba(0,0,0,.25)");
      g.fillStyle = sh; g.fill();
      // champagne trim lines
      g.strokeStyle = "rgba(230,207,159,.85)";
      [[0.035, 2], [0.06, 1.2]].forEach(([f, w]) => { g.lineWidth = w; g.beginPath();
        g.moveTo(lerp(l0, r0, f), SEAM); g.lineTo(lerp(l1, r1, f), yF); g.moveTo(lerp(l0, r0, 1 - f), SEAM); g.lineTo(lerp(l1, r1, 1 - f), yF); g.stroke(); });
      // the roll at the leading edge
      if (up < 0.999) {
        const rr = lerp(16, 5, up);
        const rg = g.createLinearGradient(0, yF - rr, 0, yF + rr);
        rg.addColorStop(0, "#7A1420"); rg.addColorStop(0.45, "#4A0A12"); rg.addColorStop(1, "#1A0508");
        g.fillStyle = rg; g.beginPath(); g.roundRect(l1 - 6, yF - rr, r1 - l1 + 12, rr * 2, rr); g.fill();
        g.fillStyle = "rgba(230,207,159,.8)"; g.fillRect(l1 - 6, yF - 1, 6, 2); g.fillRect(r1, yF - 1, 6, 2);
      }
    }
    // ---- stanchions
    const posts = [[318, 1602, 250, -1, 0.16], [118, 1906, 430, -1, 0.06], [762, 1602, 250, 1, 0.2], [962, 1906, 430, 1, 0.1]];
    const P = posts.map(([x, y, h, side, del]) => {
      const a = spring(t - del, 0.72, 13);
      const o = iCubic(clamp(ex * 1.3 - (h > 300 ? 0.3 : 0)));
      const dx = side * ((1 - a) * 420 + o * 520);
      return { x: x + dx, y, h, a: clamp(a * 3) * (1 - o) };
    });
    // contact shadows
    P.forEach(p => { if (p.a <= 0) return; g.save(); g.globalAlpha = p.a; g.filter = "blur(8px)"; g.fillStyle = "rgba(20,0,4,.65)";
      g.beginPath(); g.ellipse(p.x + p.h * 0.04, p.y + p.h * 0.01, p.h * 0.26, p.h * 0.05, 0, 0, Math.PI * 2); g.fill(); g.restore(); });
    // ropes (behind the posts' caps): drop in with a damped swing once both ends have landed
    const rope = (A, B, del) => {
      if (A.a < 0.99 && B.a < 0.99 && ex === 0) return;
      const tt = t - del; if (tt <= 0) return;
      const ha = [A.x, A.y - A.h * 0.9], hb = [B.x, B.y - B.h * 0.9];
      const sag0 = Math.hypot(hb[0] - ha[0], hb[1] - ha[1]) * 0.28;
      const sag = sag0 * (1 - Math.exp(-tt * 7) * Math.cos(tt * 16)) ;
      const al = Math.min(A.a, B.a) * clamp(tt / 0.06);
      const w = lerp(17, 30, (A.h + B.h - 500) / 360);
      const pts = []; for (let i = 0; i <= 30; i++) { const u = i / 30; pts.push([lerp(ha[0], hb[0], u), lerp(ha[1], hb[1], u) + sag * Math.sin(Math.PI * u)]); }
      const path = () => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); };
      g.save(); g.globalAlpha = al; g.lineCap = "round"; g.lineJoin = "round";
      g.filter = "blur(6px)"; g.strokeStyle = "rgba(20,0,4,.45)"; g.lineWidth = w; g.translate(6, 14); path(); g.stroke(); g.translate(-6, -14); g.filter = "none";
      g.strokeStyle = "#1A0508"; g.lineWidth = w; path(); g.stroke();
      g.strokeStyle = "#3E0A12"; g.lineWidth = w * 0.7; g.translate(0, -w * 0.1); path(); g.stroke();
      g.strokeStyle = "#6E101B"; g.lineWidth = w * 0.36; g.translate(0, -w * 0.1); path(); g.stroke();
      g.strokeStyle = "rgba(233,185,181,.32)"; g.lineWidth = w * 0.1; g.translate(0, -w * 0.06); path(); g.stroke();
      g.setTransform(1, 0, 0, 1, 0, 0);
      [ha, hb].forEach(([x, y]) => { const gr = g.createRadialGradient(x - 3, y - 3, 1, x, y, w * 0.55); gr.addColorStop(0, "#FBF1D8"); gr.addColorStop(0.5, "#C9A46A"); gr.addColorStop(1, "#5C3F1E");
        g.fillStyle = gr; g.beginPath(); g.roundRect(x - w * 0.45, y - w * 0.3, w * 0.9, w * 0.9, w * 0.2); g.fill(); });
      g.restore();
    };
    rope(P[0], P[1], 0.42); rope(P[2], P[3], 0.47);
    // brass posts
    P.forEach(p => {
      if (p.a <= 0) return;
      const { x, y, h } = p, rw = h * 0.034;
      g.save(); g.globalAlpha = p.a;
      const br = (x0, x1) => { const gr = g.createLinearGradient(x0, 0, x1, 0);
        gr.addColorStop(0, "#5C3F1E"); gr.addColorStop(0.3, "#C9A46A"); gr.addColorStop(0.45, "#FBF1D8"); gr.addColorStop(0.62, "#C9A46A"); gr.addColorStop(1, "#4A3218"); return gr; };
      // base
      g.fillStyle = br(x - h * 0.2, x + h * 0.2); g.beginPath(); g.ellipse(x, y - h * 0.02, h * 0.2, h * 0.04, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(x, y - h * 0.045, h * 0.12, h * 0.028, 0, 0, Math.PI * 2); g.fill();
      // pole
      g.fillStyle = br(x - rw, x + rw); g.fillRect(x - rw, y - h * 0.9, rw * 2, h * 0.86);
      // collar + cap
      g.fillStyle = br(x - rw * 1.8, x + rw * 1.8); g.beginPath(); g.roundRect(x - rw * 1.8, y - h * 0.93, rw * 3.6, h * 0.05, 3); g.fill();
      g.beginPath(); g.arc(x, y - h * 0.955, rw * 1.6, 0, Math.PI * 2); g.fill();
      g.fillStyle = "rgba(255,250,238,.7)"; g.beginPath(); g.arc(x - rw * 0.5, y - h * 0.965, rw * 0.45, 0, Math.PI * 2); g.fill();
      g.restore();
    });
    // press flashes from either side of the line
    const flash = (tf, side) => { const q = (t - tf) / 0.12; if (q < 0 || q > 1) return 0;
      const a = q < 0.15 ? q / 0.15 : Math.pow(1 - (q - 0.15) / 0.85, 2);
      const x = side < 0 ? 40 : 1040, y = 1180;
      const gr = g.createRadialGradient(x, y, 0, x, y, 700); gr.addColorStop(0, `rgba(255,250,240,${(0.55 * a).toFixed(3)})`); gr.addColorStop(0.3, `rgba(255,240,225,${(0.15 * a).toFixed(3)})`); gr.addColorStop(1, "rgba(255,240,225,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920); return a; };
    const f1 = flash(0.78, -1), f2 = flash(1.02, 1);
    const fl = Math.max(f1, f2);
    L.video({ filter: `brightness(${(1 + 0.22 * fl).toFixed(3)}) contrast(${(1 + 0.05 * fl).toFixed(3)})` });
    L.cam({ s: 1 + 0.02 * ioSine(clamp(t / 0.8)) * (1 - exE), ox: 540, oy: 1500 });
  },
});
