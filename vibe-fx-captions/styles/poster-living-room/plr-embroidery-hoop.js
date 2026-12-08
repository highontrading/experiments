// Embroidery Hoop: a big wooden hoop of linen hangs on the wall behind him and the line is satin-stitched into it in looping script.
VFX.style({
  id: "plr-embroidery-hoop", name: "Embroidery Hoop", bg: "living-room", collection: "poster", family: "material",
  fonts: ["Pacifico"],
  desc: "A large wooden embroidery hoop stretched with linen hangs on the wall behind his head; each word is satin-stitched into it in a looping script with shiny thread, stitch by stitch, with a little embroidered flower beside the key word.",
  use: "Gentle advice, affirmations, family and home sayings that should feel like a keepsake.",
  needs: ["cut"],
  assets: PLR.A("linen.jpg", "wood.jpg", "grain.jpg"),
  render(c, S) {
    const P = PLR, out = P.out(S);
    const CX = 540, CY = 560, R = 400;    // raw scene coords
    const ms = U.layer("plr-measure", 8, 8).c;
    const L = P.memo("eh" + P.segKey(S), () => P.flow(ms, S.words, {
      maxW: 640, maxH: 470, size: 120, min: 40, lh: 1.05, gap: 0.3, txt: w => w.w.toLowerCase(),
      font: (s) => U.font(s, "Pacifico", 400),
    }));
    const [ox, oy] = S.map(0, 0), z = S.zoom;
    const g = U.layer("plr-eh").c;
    g.setTransform(z, 0, 0, z, ox, oy);
    const a = U.outCubic(U.inv(0, 0.3, S.lt));
    g.globalAlpha = a;
    const hoop = P.cache("ehhoop", R * 2 + 80, R * 2 + 120, q => {
      const cx = R + 40, cy = R + 80;
      q.save(); P.shadow(q, 30, 0.55, 16, 4); q.beginPath(); q.arc(cx, cy, R, 0, 7); q.fillStyle = "#e4d8bd"; q.fill(); P.noShadow(q); q.restore();
      q.save(); q.beginPath(); q.arc(cx, cy, R - 4, 0, 7); q.clip();
      const lin = P.img(S, "linen.jpg"); if (lin) { q.globalCompositeOperation = "multiply"; q.fillStyle = P.pat(q, lin, 0.8); q.fillRect(0, 0, q.canvas.width, q.canvas.height); q.globalCompositeOperation = "source-over"; }
      const gr = q.createRadialGradient(cx - 60, cy - 80, R * 0.2, cx, cy, R); gr.addColorStop(0, "rgba(255,250,235,0.12)"); gr.addColorStop(0.85, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(60,40,20,0.35)"); q.fillStyle = gr; q.fillRect(0, 0, q.canvas.width, q.canvas.height);
      q.restore();
      // wooden rings
      const wd = P.img(S, "wood.jpg");
      for (const [rr, w2] of [[R + 8, 22], [R + 26, 16]]) { q.save(); q.beginPath(); q.arc(cx, cy, rr, 0, 7); q.lineWidth = w2; q.strokeStyle = wd ? P.pat(q, wd, 0.4) : "#c79a64"; P.shadow(q, 10, 0.45, 5); q.stroke(); P.noShadow(q); q.lineWidth = 2; q.strokeStyle = "rgba(255,235,200,0.35)"; q.beginPath(); q.arc(cx, cy, rr - w2 / 2 + 2, Math.PI * 1.1, Math.PI * 1.7); q.stroke(); q.restore(); }
      // brass screw clasp at the top
      q.fillStyle = "#b8924a"; q.fillRect(cx - 22, cy - R - 58, 44, 34); q.fillStyle = "#e8cf8a"; q.fillRect(cx - 22, cy - R - 58, 44, 6);
      q.beginPath(); q.arc(cx, cy - R - 70, 14, 0, 7); q.strokeStyle = "#b8924a"; q.lineWidth = 6; q.stroke();
    });
    g.drawImage(hoop, CX - R - 40, CY - R - 80);
    // satin-stitched words
    const top = CY - R + 110 + Math.max(0, (470 - L.height) * 0.2);
    let k = 0;
    const TH = ["#c33b2b", "#3f6b4a", "#2c4d86", "#c98a1e"];
    L.lines.forEach((ln, li) => {
      const lx = CX - ln.width / 2;
      ln.items.forEach(it => {
        const w = it.w, idx = k++;
        const d = Math.max(0.25, Math.min(0.5, w.t1 - w.t0));
        const p = U.inv(w.t0 - 0.05, w.t0 + d, S.lt); if (p <= 0) return;
        const col = w.emph ? "#c33b2b" : TH[(li + S.seed) % TH.length];
        ms.font = it.f; const m = ms.measureText(it.t), pad = 20, asc = m.actualBoundingBoxAscent, desc = m.actualBoundingBoxDescent;
        const cv = P.cache("ehw" + P.segKey(S) + idx + it.f, m.width + pad * 2, asc + desc + pad * 2, q => {
          const W = q.canvas.width, H = q.canvas.height;
          // satin threads: tight diagonal strokes, then clipped to the letters
          q.lineCap = "round";
          for (let x = -H; x < W + H; x += 3.2) { q.strokeStyle = (Math.floor(x / 3.2) % 3) ? col : "rgba(255,255,255,0.0)"; q.lineWidth = 3; q.beginPath(); q.moveTo(x, 0); q.lineTo(x + H * 0.55, H); q.stroke(); }
          q.globalCompositeOperation = "source-atop";
          for (let x = -H; x < W + H; x += 6.4) { q.strokeStyle = "rgba(255,255,255,0.28)"; q.lineWidth = 1; q.beginPath(); q.moveTo(x + 1, 0); q.lineTo(x + 1 + H * 0.55, H); q.stroke(); }
          q.globalCompositeOperation = "destination-in"; q.font = it.f; q.textBaseline = "alphabetic"; q.fillStyle = "#000"; q.fillText(it.t, pad, pad + asc);
          q.globalCompositeOperation = "source-over";
          // split-stitch outline
          q.setLineDash([5, 3]); q.lineWidth = 2; q.strokeStyle = "rgba(0,0,0,0.35)"; q.strokeText(it.t, pad, pad + asc); q.setLineDash([]);
        });
        const x = lx + it.x - pad, y = top + ln.y + L.s * 0.85 - asc - pad;
        g.save(); g.beginPath(); g.rect(x, y - 10, cv.width * U.outCubic(p), cv.height + 20); g.clip();
        P.shadow(g, 3, 0.4, 2, 1); g.drawImage(cv, x, y); P.noShadow(g); g.restore();
        if (w.emph) {
          const fp = U.inv(w.t0 + d, w.t0 + d + 0.5, S.lt);
          if (fp > 0) { const fx = x + cv.width - 6, fy = y + 18; for (let pp = 0; pp < 5; pp++) { const an = pp / 5 * Math.PI * 2; g.save(); g.globalAlpha = a * U.clamp(fp * 5 - pp); g.fillStyle = "#e98aa8"; g.beginPath(); g.ellipse(fx + Math.cos(an) * 12, fy + Math.sin(an) * 12, 9, 6, an, 0, 7); g.fill(); g.restore(); } g.fillStyle = "#f0c040"; g.beginPath(); g.arc(fx, fy, 6 * fp, 0, 7); g.fill(); }
        }
      });
    });
    g.setTransform(1, 0, 0, 1, 0, 0);
    P.relight(g, S, 0.7);
    c.save(); c.globalAlpha = out; c.drawImage(g.canvas, 0, 0); c.restore();
    S.person(c);
    P.grain(c, S, 0.07);
  },
});
