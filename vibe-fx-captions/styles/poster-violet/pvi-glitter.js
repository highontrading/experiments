// Glitter Pop: chunky letters coated in real iridescent glitter: dense multicoloured flakes, a
// raised bevel, twinkling glints that catch the light, and a puff of glitter dust as each lands.
VFX.style({
  id: "pvi-glitter", name: "Glitter Pop", bg: "violet", collection: "poster", family: "material",
  fonts: ["Lilita One", "Caveat"],
  desc: "Chunky rounded letters coated in dense iridescent glitter with a raised bevel and twinkling star glints; each word lands with a puff of glitter dust that drifts down past him.",
  use: "Celebrations, birthdays, wins and 'main character' moments.",
  needs: [], assets: PVI.A("glitter.jpg", "grain.png"),
  render(c, S) {
    const C = PVI.C, out = PVI.out(S), gl = S.img(PVI.T + "glitter.jpg");
    const F = s => U.font(s, "Lilita One", 400);
    const G = PVI.stack(c, S.words, { id: "glt", font: F, maxW: 940, maxH: 640, maxSize: 230, lh: 0.94, cy: 900, gap: 0.2, upper: true, capH: 0.74 });
    const L = U.layer("pvi-glt"), lc = L.c;
    lc.textBaseline = "alphabetic"; lc.lineJoin = "round"; lc.fillStyle = "#fff";
    G.all.forEach(w => {
      const k = PVI.k(w, S.lt, 0.2); if (k <= 0) return;
      lc.font = F(w.size); lc.globalAlpha = 1;
      const e = U.outBack(k, 2.2);
      lc.save(); lc.translate(w.x + w.width / 2, w.base - w.size * 0.36); lc.scale(e, e); lc.translate(-w.width / 2, w.size * 0.36);
      lc.strokeStyle = "#fff"; lc.lineWidth = w.size * 0.1; lc.strokeText(w.t, 0, 0); lc.fillText(w.t, 0, 0);
      lc.restore();
    });
    // glitter fill (tinted per emphasis via hue rotate is costly; use the texture as is + colour wash)
    lc.globalCompositeOperation = "source-in";
    if (gl) { const p = lc.createPattern(gl, "repeat"); lc.fillStyle = p; lc.fillRect(0, 0, 1080, 1920); }
    lc.globalCompositeOperation = "source-atop"; lc.fillStyle = "#ff7ac8"; lc.globalAlpha = 0.22; lc.fillRect(0, 0, 1080, 1920);
    lc.globalCompositeOperation = "source-over"; lc.globalAlpha = 1;
    // emphasis words get an acid glaze
    lc.globalCompositeOperation = "source-atop";
    G.all.forEach(w => { if (!w.emph || PVI.k(w, S.lt, 0.2) <= 0) return; lc.globalAlpha = 0.55; lc.fillStyle = C.acid; lc.fillRect(w.x - 30, w.base - w.size, w.width + 60, w.size * 1.2); });
    lc.globalAlpha = 1; lc.globalCompositeOperation = "source-over";
    // bevel: white top-left inner light and dark bottom shade
    c.save(); c.globalAlpha = out;
    c.shadowColor = "rgba(10,3,36,0.6)"; c.shadowBlur = 24; c.shadowOffsetY = 14;
    c.drawImage(L.cv, 0, 0); c.restore();
    c.save(); c.globalAlpha = out * 0.5; c.globalCompositeOperation = "screen"; c.filter = "blur(10px)"; c.drawImage(L.cv, 0, 0); c.restore();
    // crisp pale rim so the glittery letters read
    c.save(); c.globalAlpha = out * 0.9; c.textBaseline = "alphabetic"; c.lineJoin = "round"; c.strokeStyle = "rgba(255,240,255,0.85)";
    G.all.forEach(w => { const k = PVI.k(w, S.lt, 0.2); if (k < 1) return; c.font = F(w.size); c.lineWidth = Math.max(2, w.size * 0.018); c.strokeText(w.t, w.x, w.base); });
    c.restore();
    // glints
    c.save(); c.fillStyle = "#fff"; c.shadowColor = "#fff"; c.shadowBlur = 16;
    G.all.forEach((w, i) => {
      if (PVI.k(w, S.lt, 0.2) <= 0) return;
      for (let j = 0; j < 3; j++) {
        const ph = (S.t * 0.9 + U.hash(i * 7 + j)) % 1, tw = Math.sin(Math.PI * U.clamp(ph * 3));
        if (tw <= 0) continue;
        const x = w.x + U.hash(i * 3 + j * 11) * w.width, y = w.base - U.hash(i * 5 + j * 13) * w.size * 0.7;
        c.globalAlpha = out * tw; PVI.sparkleStart(c, x, y, 26 * tw);
      }
    });
    c.restore();
    // glitter dust puff from each word as it lands
    c.save();
    G.all.forEach((w, i) => {
      const ph = S.lt - w.t0; if (ph <= 0 || ph > 2) return;
      for (let j = 0; j < 26; j++) {
        const sx = w.x + U.hash(i * 31 + j) * w.width, vx = (U.hash(i * 17 + j * 3) - 0.5) * 160, vy = -120 - U.hash(j * 7 + i) * 200;
        const x = sx + vx * ph, y = w.base - w.size * 0.4 + vy * ph + 420 * ph * ph;
        c.globalAlpha = out * U.clamp(1 - ph / 2) * (0.5 + 0.5 * Math.sin(S.t * 20 + j));
        c.fillStyle = [C.acid, C.pink, "#fff", C.mint][j % 4]; c.fillRect(x, y, 4, 4);
      }
    });
    c.restore();
    PVI.grain(c, S, 0.08);
  },
});
