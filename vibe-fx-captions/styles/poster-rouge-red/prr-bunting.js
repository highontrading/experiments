// Bunting: two strings of felt pennant flags swing across the frame in front of him, one word per flag.
VFX.style({
  id: "prr-bunting", name: "Bunting", bg: "rouge-red", family: "kinetic", collection: "poster",
  fonts: ["Alfa Slab One"],
  desc: "Two sagging strings of felt pennant flags hang across the frame in front of him; each word drops onto its own flag in a bounce and the flags keep swinging, in cream, acid, cobalt and black.",
  use: "Celebrations, wins, launches, birthdays and game-day energy.",
  needs: [], assets: PRR.ALL,
  render(c, S) {
    const K = PRR.C, lt = S.lt, out = PRR.out(S);
    const words = PRR.up(S.words);
    const groups = words.length > 4 ? PRR.split(words, 2) : [words];
    const fontFn = s => U.font(s, "Alfa Slab One", 400);
    const cols = [[K.bone, K.ink], [K.acid, K.ink], [K.cobalt, K.bone], [K.black, K.bone]];
    const che = PRR.img(S, "chenille.jpg");
    const strings = [{ y: Math.max(S.head.y1 + 120, 640), sag: 90 }, { y: PRR.legsTop(S) + 20, sag: 70 }];
    c.save(); c.globalAlpha = out;
    groups.forEach((grp, gi) => {
      const st = strings[gi]; const x0 = -20, x1 = 1100;
      const yAt = x => st.y + st.sag * (1 - Math.pow((x - 540) / 560, 2));
      // string
      const sk = U.outCubic(U.inv(grp[0].t0 - 0.3, grp[0].t0, lt));
      if (sk <= 0) return;
      c.strokeStyle = "#e8e0cc"; c.lineWidth = 3; c.beginPath();
      for (let x = x0; x <= x0 + (x1 - x0) * sk; x += 20) { const y = yAt(x); x === x0 ? c.moveTo(x, y) : c.lineTo(x, y); }
      c.stroke();
      const n = grp.length, fw = Math.min(250, 1000 / n - 12);
      grp.forEach((w, j) => {
        if (!PRR.on(w, lt)) return;
        const fx = 540 + (j - (n - 1) / 2) * (fw + 12), fy = yAt(fx);
        const k = U.spring(lt - w.t0 + 0.04, 13, 0.35), sw = Math.sin(S.t * 2.1 + j * 1.3 + gi) * 0.05 + (1 - U.clamp(k)) * 0.5;
        const [bg, ink] = cols[(j + gi * 2 + S.seed) % 4];
        const fh = fw * 1.25;
        c.save(); c.translate(fx, fy); c.rotate(sw + (fx - 540) / 560 * 0.18); c.scale(1, U.clamp(k, 0, 1.15));
        c.shadowColor = "rgba(0,0,0,0.45)"; c.shadowBlur = 16; c.shadowOffsetY = 10;
        c.beginPath(); c.moveTo(-fw / 2, 0); c.lineTo(fw / 2, 0); c.lineTo(fw / 2, fh * 0.55); c.lineTo(0, fh); c.lineTo(-fw / 2, fh * 0.55); c.closePath();
        c.fillStyle = bg; c.fill(); c.shadowColor = "transparent";
        c.save(); c.clip();
        if (che) { c.globalCompositeOperation = "overlay"; c.globalAlpha = out * 0.6; c.fillStyle = PRR.pat(c, che, j * 100, 0, 0.5); c.fillRect(-fw, 0, fw * 2, fh); c.globalCompositeOperation = "source-over"; c.globalAlpha = out; }
        // stitched hem
        c.setLineDash([8, 7]); c.strokeStyle = ink; c.globalAlpha = out * 0.5; c.lineWidth = 2;
        c.beginPath(); c.moveTo(-fw / 2 + 12, 14); c.lineTo(fw / 2 - 12, 14); c.lineTo(fw / 2 - 12, fh * 0.53); c.lineTo(0, fh - 18); c.lineTo(-fw / 2 + 12, fh * 0.53); c.closePath(); c.stroke(); c.setLineDash([]); c.globalAlpha = out;
        c.restore();
        // fold over the string
        c.fillStyle = "rgba(0,0,0,0.25)"; c.fillRect(-fw / 2, 0, fw, 10);
        // the word, rotated to read down the flag if long
        const fs = U.fit(c, w.w, fw - 26, Math.min(96, fw * 0.5), s => fontFn(s), 18);
        c.font = fontFn(fs); c.fillStyle = ink; c.textAlign = "center";
        c.fillText(w.w, 0, fh * 0.36 + fs * 0.35);
        c.restore();
      });
    });
    c.restore();
    PRR.grain(c, S, 0.22);
  },
});
