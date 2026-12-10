// Photo Booth: two black-and-white photo-booth strips pinned above and below his head; every word fires the flash
// and freezes a new frame of him, and the line is tagged across the strips in fat white paint marker.
VFX.style({
  id: "plr-photo-booth", name: "Photo Booth", bg: "living-room", collection: "poster", family: "format",
  fonts: ["Sedgwick Ave Display", "Courier Prime"],
  desc: "Two silver-gelatin photo-booth strips are taped to the wall above and below his face; each word pops the booth flash and freezes a fresh black-and-white frame of him, and the line is tagged across the strips in fat white paint marker with the key word in tomato.",
  use: "Friends, memories, nights out, before-and-after and 'remember when' lines.",
  needs: [],
  assets: PLR.A("paper.jpg", "grain.jpg", "tooth.png"),
  render(c, S) {
    const P = PLR, out = P.out(S);
    const ms = U.layer("plr-measure", 8, 8).c;
    const ZA = [300, 660], ZB = [1050, 1500];                    // text zones (raw), strips sit under them
    const font = s => U.font(s, "Sedgwick Ave Display", 400);
    const L = P.memo("pb" + P.segKey(S), () => P.stack(ms, S.words, {
      target: 7, fill: true, maxW: 900, maxH: (ZA[1] - ZA[0]) + (ZB[1] - ZB[0]) - 40, maxSize: 190, lh: 1.0, gap: 0.24,
      txt: w => P.bare(w.w).toUpperCase(), font: s => font(s),
    }));
    const g = U.layer("plr-pb").c;
    const a = U.outCubic(U.inv(0, 0.3, S.lt));
    // --- strips ---
    const F = U.layer("plr-pb-f"); F.c.filter = "grayscale(1) contrast(1.35) brightness(1.08)"; F.c.drawImage(S.footage, 0, 0); F.c.filter = "none";
    const hb = S.head;
    const strips = [{ y: 262, h: 420, rot: -0.025 }, { y: 1030, h: 500, rot: 0.02 }];
    const N = 4, fr = [];
    strips.forEach((st, si) => {
      const X0 = 52, W0 = 976;
      g.save(); g.translate(540, st.y + st.h / 2); g.rotate(st.rot); g.translate(-540, -(st.y + st.h / 2));
      g.globalAlpha = a;
      P.shadow(g, 22, 0.55, 10, 3); g.fillStyle = "#f4f1ea"; g.fillRect(X0, st.y, W0, st.h); P.noShadow(g);
      const pt = P.img(S, "paper.jpg"); if (pt) { g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.35 * a; g.fillStyle = P.pat(g, pt, 1, si * 200); g.fillRect(X0, st.y, W0, st.h); g.globalAlpha = a; g.globalCompositeOperation = "source-over"; }
      const bw = 18, fw = (W0 - bw * (N + 1)) / N, fh = st.h - bw * 2 - 22;
      for (let q = 0; q < N; q++) {
        const idx = si * N + q, fx = X0 + bw + q * (fw + bw), fy = st.y + bw;
        const w = S.words[Math.min(idx, S.words.length - 1)];
        const fired = idx < S.words.length && S.lt >= w.t0 - 0.03;
        g.fillStyle = "#1b1a19"; g.fillRect(fx, fy, fw, fh);
        if (fired) {
          // freeze the frame at the moment this word fired (pose = zoom and offset vary per frame)
          const cv = P.cache("pbs" + P.segKey(S) + idx, fw, fh, q2 => {
            const z = 1 + U.hash(idx * 7.1 + S.seed) * 0.9, cw = hb.w * 2.6 / z * (fw / fh > 0.8 ? 1.25 : 1), ch = cw * fh / fw;
            const cx = hb.cx + (U.hash(idx * 3.3) - 0.5) * hb.w * 0.4, cy = hb.cy + hb.h * 0.35 + (U.hash(idx * 5.7) - 0.5) * hb.h * 0.3;
            q2.drawImage(F.cv, cx - cw / 2, cy - ch / 2, cw, ch, 0, 0, fw, fh);
            const vg = q2.createRadialGradient(fw / 2, fh / 2, fh * 0.2, fw / 2, fh / 2, fh * 0.75); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,0.45)");
            q2.fillStyle = vg; q2.fillRect(0, 0, fw, fh);
            q2.globalCompositeOperation = "multiply"; q2.fillStyle = "rgba(236,226,206,1)"; q2.fillRect(0, 0, fw, fh); q2.globalCompositeOperation = "source-over";
          });
          g.drawImage(cv, fx, fy);
          const fl = 1 - U.inv(w.t0 - 0.03, w.t0 + 0.22, S.lt);          // the flash
          if (fl > 0) { g.fillStyle = `rgba(255,255,250,${fl * 0.95})`; g.fillRect(fx, fy, fw, fh); }
        }
        fr.push([fx, fy, fw, fh]);
      }
      g.fillStyle = "#b8352a"; g.font = U.font(16, "Courier Prime", 700); g.letterSpacing = "4px";
      g.fillText(si ? "PHOTOMATIC  FOUR POSES  ONE DOLLAR" : "DEVELOPED IN FOUR MINUTES  DO NOT TOUCH", X0 + 22, st.y + st.h - 10); g.letterSpacing = "0px";
      g.restore();
    });
    P.tape(g, 90, 268, 140, 42, -0.5, { seed: 2 }); P.tape(g, 990, 270, 140, 42, 0.45, { seed: 3 });
    P.tape(g, 540, 1034, 160, 42, 0.04, { seed: 4 });
    P.relight(g, S, 0.75);
    c.save(); c.globalAlpha = out; c.drawImage(g.canvas, 0, 0); c.restore();
    // --- paint marker tag across the strips ---
    const D = U.layer("plr-pb-d").c;
    const [, za] = S.map(540, ZA[0]);
    let y = za;
    const ys = L.lines.map(ln => { y += ln.s * 1.0; y = P.skipHead(S, y, ln.s, 690, 1040); const yy = y; return yy; });
    L.lines.forEach((ln, li) => {
      const lx = 540 - ln.width / 2, by = ys[li];
      ln.items.forEach(it => {
        const w = it.w, p = U.inv(w.t0 - 0.04, w.t0 + Math.min(0.3, Math.max(0.15, w.t1 - w.t0)), S.lt); if (p <= 0) return;
        const x = lx + it.x;
        D.save(); D.translate(x, by); D.rotate(-0.03 + P.j(w.i + S.seed, 0.025));
        D.beginPath(); D.rect(-12, -ln.s * 1.1, (it.width + 30) * U.outCubic(p), ln.s * 1.5); D.clip();
        D.font = it.f; D.lineJoin = "round";
        D.strokeStyle = "rgba(10,8,8,0.8)"; D.lineWidth = ln.s * 0.12; D.strokeText(it.t, 4, 5);
        D.fillStyle = w.emph ? "#ef4a2c" : "#fbfaf4"; D.fillText(it.t, 0, 0);
        // paint pooling at the end of strokes
        D.globalCompositeOperation = "source-atop"; const gr = D.createLinearGradient(0, -ln.s * 0.75, 0, 0); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(1, w.emph ? "rgba(120,20,10,0.25)" : "rgba(120,110,100,0.18)"); D.fillStyle = gr; D.fillRect(-12, -ln.s, it.width + 30, ln.s * 1.3);
        D.restore();
        // a drip from the key word
        if (w.emph) { const dp = U.inv(w.t1, w.t1 + 0.9, S.lt); if (dp > 0) { D.fillStyle = "#ef4a2c"; const dx = x + it.width * 0.7; D.fillRect(dx, by - 6, 9, 70 * U.outCubic(dp)); D.beginPath(); D.arc(dx + 4.5, by - 6 + 70 * U.outCubic(dp), 8, 0, 7); D.fill(); } }
      });
    });
    const tt = P.img(S, "tooth.png"); if (tt) P.erode(D, tt, 0.35, 0.8);
    c.save(); c.globalAlpha = out; c.drawImage(D.canvas, 0, 0); c.restore();
    P.grain(c, S, 0.08);
  },
});
