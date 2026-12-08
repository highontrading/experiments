// Mosaic Portrait: the frame is rebuilt as glossy square mosaic tiles (like the pixel-portrait
// poster); every spoken word sharpens the mosaic one step while the line lands in crisp type.
VFX.style({
  id: "pvi-mosaic", name: "Mosaic Portrait", bg: "violet", collection: "poster", family: "format",
  fonts: ["Space Grotesk", "Fraunces"],
  desc: "The whole frame is rebuilt from glossy square mosaic tiles with grout lines; each spoken word refines the mosaic a step finer while the line lands in crisp grotesk with italic serif key words.",
  use: "Reveal-the-picture moments, identity and 'the bigger picture' lines.",
  needs: [], assets: PVI.A("grain.png"),
  render(c, S) {
    const C = PVI.C, out = PVI.out(S);
    const act = U.activeIdx(S.words, S.lt), n = S.words.length;
    const levels = [72, 60, 48, 40, 34, 28];
    const li = Math.min(levels.length - 1, Math.floor((act + 1) / Math.max(1, n) * levels.length));
    const ts = levels[li];
    const cols = Math.ceil(1080 / ts), rows = Math.ceil(1920 / ts);
    const sm = U.layer("pvi-mos-s", cols, rows);
    sm.c.imageSmoothingEnabled = true; sm.c.filter = "saturate(1.25) contrast(1.08)"; sm.c.drawImage(S.footage, 0, 0, cols, rows);
    c.save(); c.imageSmoothingEnabled = false; c.drawImage(sm.cv, 0, 0, cols, rows, 0, 0, cols * ts, rows * ts); c.restore();
    // tile bevel + grout
    const T = PVI.cache("pvi-mos-tile|" + ts, ts, ts, (tc) => {
      const g = tc.createLinearGradient(0, 0, ts, ts); g.addColorStop(0, "rgba(255,255,255,0.28)"); g.addColorStop(0.45, "rgba(255,255,255,0.02)"); g.addColorStop(1, "rgba(0,0,0,0.25)");
      tc.fillStyle = g; tc.fillRect(2, 2, ts - 4, ts - 4);
      tc.fillStyle = "rgba(14,6,36,0.75)"; tc.fillRect(0, 0, ts, 2); tc.fillRect(0, 0, 2, ts);
      tc.fillStyle = "rgba(255,255,255,0.35)"; tc.fillRect(4, 4, ts * 0.35, 2);
    });
    c.save(); c.fillStyle = c.createPattern(T, "repeat"); c.fillRect(0, 0, 1080, 1920); c.restore();
    // refine flash when a word lands
    const lastW = S.words[Math.max(0, act)];
    if (lastW) { const f = U.pulse(S.lt, lastW.t0 - 0.03, 0.22); if (f > 0) { c.save(); c.globalAlpha = f * 0.18; c.fillStyle = "#fff"; c.fillRect(0, 0, 1080, 1920); c.restore(); } }
    // the line: crisp type in a cream block lower third
    const F = (s, w) => (w && w.emph ? U.font(s * 1.05, "Fraunces", 500, "italic") : U.font(s, "Space Grotesk", 700));
    const G = PVI.stack(c, S.words, { id: "mos", font: F, maxW: 900, maxH: 520, maxSize: 170, lh: 0.98, top: 900, gap: 0.24, ls: -0.03, align: "left", x: 90, capH: 0.72 });
    c.save(); c.textBaseline = "alphabetic";
    G.all.forEach(w => {
      const k = PVI.k(w, S.lt, 0.18, 0.03); if (k <= 0) return;
      // tile-snap: word appears as blocks then resolves
      const snap = U.clamp(1 - k);
      c.font = F(w.size, w); c.letterSpacing = (w.emph ? 0 : -0.03 * w.size) + "px";
      const t = w.emph ? w.w : w.w;
      c.globalAlpha = out;
      c.shadowColor = "rgba(10,4,30,0.6)"; c.shadowBlur = 24; c.shadowOffsetY = 6;
      c.fillStyle = w.emph ? C.acid : "#ffffff";
      if (snap > 0.02) { c.save(); c.globalAlpha = out * k; c.fillText(t, w.x, w.base + snap * 30); c.restore(); }
      else c.fillText(t, w.x, w.base);
    });
    c.restore();
    // corner meta
    c.save(); c.globalAlpha = 0.8 * out; c.fillStyle = "#fff"; c.font = U.font(22, "Space Grotesk", 600); c.letterSpacing = "3px";
    c.fillText(`MOSAIC ${cols}×${rows}`, 90, 860); c.restore();
    PVI.grain(c, S, 0.08);
  },
});
