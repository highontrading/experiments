// Op Art: the wall becomes a Bridget-Riley field of wavy lavender and indigo stripes; the words are
// drawn only by flipping the stripe phase inside the letters, so they vibrate out of the pattern.
VFX.style({
  id: "pvi-op-art", name: "Op Art", bg: "violet", collection: "poster", family: "inverse",
  fonts: ["Archivo"],
  desc: "The wall turns into a vibrating op-art field of wavy lavender and indigo stripes, and the words appear only as a phase flip of the stripes inside the letterforms, shimmering out of the pattern behind him.",
  use: "Optical, hypnotic, design-nerd hooks; 'look closer' lines.",
  needs: ["cut"], assets: PVI.A("grain.png"),
  render(c, S) {
    const C = PVI.C, out = PVI.out(S);
    const k0 = U.outCubic(U.inv(0, 0.4, S.lt));
    const P = 26, t = S.t;
    const stripes = (cc, phase, colA, colB) => {
      cc.fillStyle = colA; cc.fillRect(0, 0, 1080, 1920); cc.fillStyle = colB;
      for (let y0 = -P; y0 < 1920 + P; y0 += P) {
        cc.beginPath();
        for (let x = 0; x <= 1080; x += 20) { const y = y0 + phase + Math.sin(x * 0.009 + y0 * 0.004 + t * 0.9) * 22 + Math.sin(x * 0.021 - t * 0.6) * 6; x ? cc.lineTo(x, y) : cc.moveTo(x, y); }
        for (let x = 1080; x >= 0; x -= 20) { const y = y0 + phase + P / 2 + Math.sin(x * 0.009 + y0 * 0.004 + t * 0.9) * 22 + Math.sin(x * 0.021 - t * 0.6) * 6; cc.lineTo(x, y); }
        cc.closePath(); cc.fill();
      }
    };
    // base field
    c.save(); c.globalAlpha = k0; stripes(c, 0, "#1a1048", "#cbbcff"); c.restore();
    // letters: inverted stripes masked by the text
    const F = s => U.font(s, "Archivo", 900);
    const G = PVI.stack(c, S.words, { id: "opa", font: F, maxW: 1000, maxH: 1120, maxSize: 330, lh: 0.84, top: 310, gap: 0.14, ls: -0.04, upper: true, capH: 0.72 });
    const L = U.layer("pvi-opa"), lc = L.c;
    lc.textBaseline = "alphabetic";
    G.all.forEach(w => {
      const k = PVI.k(w, S.lt, 0.25); if (k <= 0) return;
      lc.font = F(w.size); lc.letterSpacing = (-0.04 * w.size) + "px"; lc.globalAlpha = 1; lc.fillStyle = "#000";
      lc.fillText(w.t, w.x, w.base + (1 - U.outCubic(k)) * 0);
    });
    // letter fill: vertical wavy stripes (direction flip makes the words pop out of the field)
    const vstripes = (cc, colA, colB) => {
      cc.fillStyle = colA; cc.fillRect(0, 0, 1080, 1920); cc.fillStyle = colB;
      for (let x0 = -20; x0 < 1100; x0 += 20) {
        cc.beginPath();
        for (let y = 0; y <= 1920; y += 24) { const x = x0 + Math.sin(y * 0.012 + t * 1.1 + x0 * 0.003) * 9; y ? cc.lineTo(x, y) : cc.moveTo(x, y); }
        for (let y = 1920; y >= 0; y -= 24) { const x = x0 + 10 + Math.sin(y * 0.012 + t * 1.1 + x0 * 0.003) * 9; cc.lineTo(x, y); }
        cc.closePath(); cc.fill();
      }
    };
    const tmp = U.layer("pvi-opa-s"); vstripes(tmp.c, "#1a1048", "#f4efff");
    const tmp2 = U.layer("pvi-opa-e"); vstripes(tmp2.c, "#1a1048", C.acid);
    lc.globalCompositeOperation = "source-in"; lc.drawImage(tmp.cv, 0, 0);
    lc.globalCompositeOperation = "source-atop";
    G.all.forEach(w => { if (!w.emph) return; lc.drawImage(tmp2.cv, w.x - 20, w.base - w.size, w.width + 40, w.size * 1.25, w.x - 20, w.base - w.size, w.width + 40, w.size * 1.25); });
    lc.globalCompositeOperation = "source-over";
    c.save(); c.globalAlpha = out * k0;
    // reveal: words wipe in left to right
    c.drawImage(L.cv, 0, 0);
    c.restore();
    c.save(); c.globalAlpha = 0.5 * k0; c.filter = "blur(14px) brightness(0)"; c.drawImage(S.personCanvas, 0, 0); c.restore();
    S.person(c);
    PVI.grain(c, S, 0.08);
  },
});
