// Acid Drip: heavy rounded capitals behind him; the key words are painted in glossy acid-yellow
// slime that starts dripping down the wall as they are spoken, drops stretching and falling.
VFX.style({
  id: "pvi-acid-drip", name: "Acid Drip", bg: "violet", collection: "poster", family: "emphasis",
  fonts: ["Rammetto One"],
  desc: "Heavy rounded capitals are painted on the wall behind him; the key words are glossy acid-yellow slime that begins to drip as they are spoken, drops stretching, swelling and falling down the wall.",
  use: "Hype and 'this is so good it melts' lines; streetwear and gaming energy.",
  needs: ["cut"], assets: PVI.A("grain.png"),
  render(c, S) {
    const C = PVI.C, out = PVI.out(S);
    const F = s => U.font(s, "Rammetto One", 400);
    const G = PVI.stack(c, S.words, { id: "adr", font: F, maxW: 980, maxH: 860, maxSize: 220, lh: 1.08, top: 310, gap: 0.2, upper: true, capH: 0.72 });
    const hasE = S.words.some(w => w.emph);
    const slime = w => (hasE ? w.emph : w.i % 4 === 2);
    const L = U.layer("pvi-adr"), lc = L.c;
    lc.textBaseline = "alphabetic"; lc.lineJoin = "round";
    G.all.forEach((w, i) => {
      const k = PVI.k(w, S.lt, 0.2); if (k <= 0) return;
      lc.font = F(w.size); lc.globalAlpha = 1;
      const sl = slime(w);
      lc.fillStyle = sl ? C.acid : C.cream; lc.fillText(w.t, w.x, w.base);
      if (!sl) return;
      // drips: rounded columns from the baseline
      const ph = S.lt - w.t0;
      const n = Math.max(3, Math.round(w.width / 70));
      for (let j = 0; j < n; j++) {
        const h = U.hash(i * 13 + j * 7.7), x = w.x + w.width * (0.06 + 0.88 * (j + h * 0.6) / n);
        const speed = 120 + h * 260, len = Math.max(0, ph - 0.1 - h * 0.3) * speed, wd = w.size * (0.07 + 0.06 * U.hash(j + i));
        if (len <= 0) continue;
        const top = w.base - w.size * 0.12, L2 = Math.min(len, 520);
        lc.beginPath(); lc.moveTo(x - wd, top); lc.lineTo(x - wd * 0.7, top + L2); lc.arc(x, top + L2, wd * 0.85, Math.PI, 0, true); lc.lineTo(x + wd, top); lc.closePath(); lc.fill();
        // falling drop
        if (len > 520) { const fy = top + 520 + (len - 520) * 1.8; lc.beginPath(); lc.ellipse(x, fy, wd * 0.8, wd * 1.2, 0, 0, Math.PI * 2); lc.fill(); }
      }
    });
    // gloss + shading on everything painted
    lc.globalCompositeOperation = "source-atop";
    const sh = lc.createLinearGradient(0, 0, 1080, 300); sh.addColorStop(0, "rgba(255,255,255,0.0)"); sh.addColorStop(1, "rgba(255,255,255,0.0)");
    G.all.forEach(w => { const g = lc.createLinearGradient(0, w.base - w.size * 0.75, 0, w.base + 20); g.addColorStop(0, "rgba(255,255,255,0.35)"); g.addColorStop(0.35, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(40,30,0,0.25)"); lc.fillStyle = g; lc.fillRect(w.x - 10, w.base - w.size, w.width + 20, w.size * 1.1); });
    lc.globalCompositeOperation = "source-over";
    c.save(); c.globalAlpha = out; c.shadowColor = "rgba(10,4,30,0.5)"; c.shadowBlur = 14; c.shadowOffsetY = 8; c.drawImage(L.cv, 0, 0); c.restore();
    // specular glints on slime
    c.save(); c.globalAlpha = 0.8 * out; c.globalCompositeOperation = "screen"; c.filter = "blur(2px)"; c.fillStyle = "#fff";
    G.all.forEach((w, i) => { if (!slime(w) || PVI.k(w, S.lt) <= 0) return; c.beginPath(); c.ellipse(w.x + w.width * 0.2, w.base - w.size * 0.6, w.size * 0.12, w.size * 0.04, -0.3, 0, Math.PI * 2); c.fill(); });
    c.restore();
    S.person(c);
    PVI.grain(c, S, 0.1);
  },
});
