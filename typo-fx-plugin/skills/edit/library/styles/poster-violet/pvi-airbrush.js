// Airbrush Grain: giant 80s airbrushed capitals behind him: tangerine to hot pink to violet,
// soft overspray halo, speckled spray texture and heavy film grain over the whole poster.
VFX.style({
  id: "pvi-airbrush", name: "Airbrush Grain", bg: "violet", collection: "poster", family: "material",
  fonts: ["Syne", "Caveat"],
  desc: "Giant wide capitals are sprayed onto the wall behind him in an airbrushed tangerine-to-pink-to-violet fade, each word blooming out of a soft overspray mist, all under heavy speckled grain.",
  use: "Nostalgic, warm, eighties-flavoured statements and big emotional lines.",
  needs: ["cut"], assets: PVI.A("grain.png"),
  render(c, S) {
    const C = PVI.C, out = PVI.out(S);
    const F = s => U.font(s, "Syne", 800);
    const G = PVI.stack(c, S.words, { id: "abr", font: F, maxW: 1000, maxH: 1120, maxSize: 330, lh: 0.84, top: 310, gap: 0.16, ls: -0.04, upper: true, capH: 0.7 });
    // warm the wall + airbrushed sky band
    c.save(); c.globalCompositeOperation = "soft-light";
    const wg = c.createLinearGradient(0, 200, 0, 1500); wg.addColorStop(0, "#2a145f"); wg.addColorStop(0.6, "#ff7aa8"); wg.addColorStop(1, "#ffb36b");
    c.globalAlpha = 0.6; c.fillStyle = wg; c.fillRect(0, 0, 1080, 1920); c.restore();
    const L = U.layer("pvi-abr"), lc = L.c;
    lc.textBaseline = "alphabetic";
    G.all.forEach(w => {
      const k = PVI.k(w, S.lt, 0.5, 0.06); if (k <= 0) return;
      lc.font = F(w.size); lc.letterSpacing = (-0.04 * w.size) + "px";
      const g = lc.createLinearGradient(0, w.base - w.size * 0.72, 0, w.base);
      if (w.emph) { g.addColorStop(0, "#f6ff8a"); g.addColorStop(0.5, C.acid); g.addColorStop(1, "#5ef2c2"); }
      else { g.addColorStop(0, "#ffd36b"); g.addColorStop(0.35, C.tang); g.addColorStop(0.7, C.pink); g.addColorStop(1, "#8a3cff"); }
      // overspray mist
      lc.save(); lc.globalAlpha = 0.55 * k; lc.filter = `blur(${10 + 30 * (1 - k)}px)`; lc.fillStyle = g; lc.fillText(w.t, w.x, w.base); lc.restore();
      // the sprayed letter, fading in from soft to sharp
      lc.save(); lc.globalAlpha = U.clamp(k * 1.3); if (k < 1) lc.filter = `blur(${(1 - k) * 12}px)`; lc.fillStyle = g; lc.fillText(w.t, w.x, w.base);
      // highlight sheen on top edge
      lc.globalCompositeOperation = "source-atop"; lc.globalAlpha = 0.35 * k;
      const hg = lc.createLinearGradient(0, w.base - w.size * 0.72, 0, w.base - w.size * 0.45); hg.addColorStop(0, "#fff"); hg.addColorStop(1, "rgba(255,255,255,0)");
      lc.fillStyle = hg; lc.fillRect(w.x - 10, w.base - w.size * 0.8, w.width + 20, w.size * 0.4);
      lc.restore();
    });
    PVI.erode(lc, S, 0.75, 170);
    c.save(); c.globalAlpha = out; c.drawImage(L.cv, 0, 0); c.restore();
    S.person(c);
    // airbrushed sparkle glints on a few landed words
    G.all.forEach((w, i) => {
      if (i % 3 !== 0) return; const k = U.inv(w.t0 + 0.2, w.t0 + 0.6, S.lt); if (k <= 0) return;
      const tw = Math.sin(Math.PI * U.clamp(k)) * 0.6 + 0.4;
      c.save(); c.globalAlpha = out * tw; c.fillStyle = "#fff"; c.shadowColor = "#fff"; c.shadowBlur = 20;
      PVI.sparkleStart(c, w.x + w.width * 0.85, w.base - w.size * 0.65, 34 * tw); c.restore();
    });
    PVI.grain(c, S, 0.26);
  },
});
