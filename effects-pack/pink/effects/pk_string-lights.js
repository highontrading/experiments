// String Lights: warm globe string lights drape across the top (one strand in front, one behind him) and light up bulb by bulb.
FX.def("pk_string-lights", {
  name: "String Lights", cat: "decor",
  desc: "Two strands of warm globe string lights swing down into place, one in swags across the top and one draped behind his shoulders, then flicker on bulb by bulb from left to right, washing the blush wall with soft champagne glow, one vermilion bulb in the middle.",
  use: "Cosy, celebratory and evening moods: launches, holidays, birthdays, 'golden hour' closers.",
  needs: ["cut"],
  params: {},
  pre: 0.02, post: 0.12,
  sfx: [["pv-whoosh", 0.0, -19], ["pv-thump", 0.24, -22], ["pv-tick", 0.3, -24, -0.7], ["pv-tick2", 0.42, -24, -0.3], ["pv-tick", 0.54, -24, 0.2], ["pv-tick2", 0.66, -24, 0.6],
        ["pv-glow", 0.4, -18], ["pv-shimmer", 0.8, -22], ["pv-reverse", 1.3, -23]],
  setup(L) {
    const mkC = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };
    // glass globe, unlit (pale champagne glass)
    const R = 17;
    const [off, go] = mkC(48, 48);
    let gr = go.createRadialGradient(19, 18, 1, 24, 24, R);
    gr.addColorStop(0, "rgba(255,250,240,.95)"); gr.addColorStop(0.55, "rgba(246,226,214,.8)"); gr.addColorStop(1, "rgba(201,140,140,.75)");
    go.fillStyle = gr; go.beginPath(); go.arc(24, 24, R, 0, 7); go.fill();
    go.strokeStyle = "rgba(110,26,49,.28)"; go.lineWidth = 1; go.stroke();
    go.fillStyle = "rgba(255,255,255,.9)"; go.beginPath(); go.ellipse(18, 17, 4, 2.6, -0.6, 0, 7); go.fill();
    // lit core
    const lit = (c0, c1, c2) => { const [c, g] = mkC(48, 48); const r = g.createRadialGradient(24, 24, 1, 24, 24, R);
      r.addColorStop(0, c0); r.addColorStop(0.45, c1); r.addColorStop(1, c2); g.fillStyle = r; g.beginPath(); g.arc(24, 24, R, 0, 7); g.fill();
      g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(19, 27); g.quadraticCurveTo(24, 19, 29, 27); g.stroke();
      g.fillStyle = "rgba(255,255,255,.95)"; g.beginPath(); g.ellipse(18, 17, 4, 2.6, -0.6, 0, 7); g.fill(); return c; };
    const on = lit("#FFFDF4", "#FFE2A8", "#F2A85E");
    const onE = lit("#FFF1E6", "#FF8A50", "#E2461A");
    // glow halo
    const glow = (col) => { const [c, g] = mkC(220, 220); const r = g.createRadialGradient(110, 110, 0, 110, 110, 110);
      r.addColorStop(0, col.replace("A", ".85")); r.addColorStop(0.18, col.replace("A", ".38")); r.addColorStop(0.5, col.replace("A", ".1")); r.addColorStop(1, col.replace("A", "0"));
      g.fillStyle = r; g.fillRect(0, 0, 220, 220); return c; };
    const halo = glow("rgba(255,214,150,A)"), haloE = glow("rgba(255,110,50,A)");
    // strands: [anchors...], sag, bulbs per swag, canvas
    const strands = [
      { pts: [[-40, 196], [540, 214], [1120, 196]], sag: 118, per: 8, front: true, delay: 0.0 },
      { pts: [[-40, 640], [1120, 610]], sag: 250, per: 17, front: false, delay: 0.08 },
    ];
    let order = 0;
    strands.forEach(S => { S.bulbs = [];
      for (let w = 0; w < S.pts.length - 1; w++) for (let j = 0; j < S.per; j++) {
        const u = (j + 0.5) / S.per; S.bulbs.push({ w, u }); } });
    // light-up order: by x, across both strands
    const all = []; strands.forEach((S, si) => S.bulbs.forEach(b => { const [a, c] = [S.pts[b.w], S.pts[b.w + 1]]; b.x = lerp(a[0], c[0], b.u); all.push(b); }));
    all.sort((a, b) => a.x - b.x).forEach((b, i) => { b.rank = i / (all.length - 1); });
    const front = strands[0]; front.bulbs[Math.floor(front.bulbs.length / 2) - 1].ember = true;
    const r = rng(77); all.forEach(b => { b.ph = r() * 6.28; b.fl = 0.5 + r() * 0.5; });
    return { strands, off, on, onE, halo, haloE };
  },
  frame(k, L, s) {
    L.cut(true);
    L.hud("min");
    const lt = k.lt;
    const ex = k.out(0.22, iCubic);
    // overall warmth on the footage, very light
    const warm = Math.min(clamp((lt - 0.3) / 0.5), 1 - k.out(0.2, iCubic));
    L.video({ filter: `sepia(${(0.08 * warm).toFixed(3)}) saturate(${(1 + 0.06 * warm).toFixed(3)}) brightness(${(1 + 0.03 * warm).toFixed(3)})` });
    s.strands.forEach((S) => {
      const g = S.front ? L.cf : L.cb;
      const drop = spring(lt - S.delay, 0.55, 11);
      const dy = (1 - drop) * -(S.front ? 300 : 820) - ex * 140;
      const A = 1 - k.out(0.26, ioCubic);
      const sway = Math.sin(lt * 3.1 + (S.front ? 0 : 1.3)) * 6 * clamp(lt / 0.4);
      const pos = (w, u) => { const a = S.pts[w], c = S.pts[w + 1];
        return [lerp(a[0], c[0], u), lerp(a[1], c[1], u) + (S.sag + sway) * 4 * u * (1 - u) * lerp(0.6, 1, drop) + dy]; };
      // wall glow pools (behind him) for the back strand: drawn first, soft and large
      g.save();
      g.globalAlpha = A;
      // wire
      g.strokeStyle = "#2A0B14"; g.lineWidth = 2.6; g.lineCap = "round";
      for (let w = 0; w < S.pts.length - 1; w++) {
        g.beginPath(); for (let i = 0; i <= 48; i++) { const q = pos(w, i / 48); if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); } g.stroke();
        g.strokeStyle = "rgba(255,247,240,.25)"; g.lineWidth = 1; g.save(); g.translate(0, -1); g.stroke(); g.restore(); g.strokeStyle = "#2A0B14"; g.lineWidth = 2.6;
      }
      // little champagne hooks at the inner anchors
      for (let w = 1; w < S.pts.length - 1; w++) { const q = pos(w, 0);
        const hg = g.createRadialGradient(q[0] - 2, q[1] - 2, 0, q[0], q[1], 7); hg.addColorStop(0, "#F6E3B8"); hg.addColorStop(1, "#8C6534");
        g.fillStyle = hg; g.beginPath(); g.arc(q[0], q[1] - 2, 6, 0, 7); g.fill(); }
      // bulbs
      S.bulbs.forEach(b => {
        const q = pos(b.w, b.u);
        const t0 = 0.28 + b.rank * 0.5;                       // ignition time
        const ig = clamp((lt - t0) / 0.1);
        let I = ig >= 1 ? 1 : ig > 0 ? (0.35 + 0.65 * Math.abs(Math.sin(ig * 9 + b.ph))) * ig : 0;
        I *= 0.9 + 0.1 * Math.sin(lt * 7 * b.fl + b.ph);       // gentle twinkle
        const offP = clamp((lt - (k.d - 0.3 + b.rank * 0.1)) / 0.06);  // switch off quickly before the lift
        I *= 1 - offP;
        const sw = Math.sin(lt * 4 + b.ph) * 4 * clamp(lt / 0.5);     // pendant swing (deg)
        const bx = q[0], by = q[1];
        g.save(); g.translate(bx, by); g.rotate(sw * Math.PI / 180);
        // socket
        const sg = g.createLinearGradient(-5, 0, 5, 0); sg.addColorStop(0, "#4A1A2A"); sg.addColorStop(0.5, "#8C6534"); sg.addColorStop(1, "#3A1220");
        g.fillStyle = sg; g.fillRect(-5, 0, 10, 15);
        g.drawImage(s.off, -24, 12, 48, 48);
        if (I > 0.01) { g.globalAlpha = I * A; g.drawImage(b.ember ? s.onE : s.on, -24, 12, 48, 48); g.globalAlpha = A; }
        g.restore();
        if (I > 0.01) { g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = I * A * (S.front ? 0.75 : 0.9);
          const hs = S.front ? 200 : 260; g.drawImage(b.ember ? s.haloE : s.halo, bx - hs / 2, by + 36 - hs / 2, hs, hs); g.restore(); }
      });
      g.restore();
    });
    L.cf.globalAlpha = L.cb.globalAlpha = 1; L.cf.globalCompositeOperation = L.cb.globalCompositeOperation = "source-over";
  },
});
