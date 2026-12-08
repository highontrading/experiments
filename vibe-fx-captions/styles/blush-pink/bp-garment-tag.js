// Garment Tag: a berry swing tag is pinned to the speaker's tee with a tag pin and dangles
// off his hip; each phrase is printed on it like a boutique label.
VFX.style({
  id: "bp-garment-tag", name: "Swing Tag", bg: "blush-pink", family: "person",
  fonts: ["Archivo", "Bodoni Moda"],
  desc: "A berry boutique swing tag is pinned to the speaker's tee and dangles off his hip, flipping to each new phrase printed like a price label.",
  use: "Outfit details, shopping hauls, prices and 'where it's from' moments.",
  needs: ["cut"],
  render(c, S) {
    const C = BP.C, lt = S.lt, out = BP.out(S);
    const B = S.body, H = S.head;
    // pin point: right side of the tee near the hem, tracked to the body
    const ax = B.x0 + B.w * 0.7, ay = H.y1 + 0.36 * (B.y1 - H.y1);
    const pages = U.pages(S.words, { max: 3, chars: 14 });
    const pg = U.pageAt(pages, lt);
    const age = lt - pg.t0 + 0.06;
    const flip = U.outCubic(U.inv(0, 0.22, age));
    const swing = 0.18 * Math.exp(-age * 2.6) * Math.sin(age * 7.5) + Math.sin(S.t * 1.7) * 0.03 - 0.28;
    const drop = U.outBack(U.inv(0, 0.4, lt), 1.5);
    const tw = 330 * Math.min(1.25, S.zoom), th = tw * 1.45, sl = 90;
    c.save(); c.globalAlpha = out * U.clamp(drop * 2);
    // tag pin (plastic barb)
    c.fillStyle = "#fff"; c.beginPath(); c.arc(ax, ay, 7, 0, Math.PI * 2); c.fill();
    c.translate(ax, ay); c.rotate(swing); c.scale(drop, drop);
    // string loop
    c.strokeStyle = "rgba(255,255,255,0.95)"; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-30, sl * 0.4, 20, sl * 0.8, 0, sl + 20); c.stroke();
    c.translate(0, sl);
    c.scale(Math.max(0.02, flip), 1);
    // tag body: rounded with notched top
    const x0 = -tw / 2;
    c.save(); c.shadowColor = "rgba(74,16,38,0.35)"; c.shadowBlur = 26; c.shadowOffsetY = 12;
    c.beginPath(); c.moveTo(x0 + 40, 0); c.lineTo(x0 + tw - 40, 0); c.lineTo(x0 + tw, 50); c.lineTo(x0 + tw, th - 16); c.arcTo(x0 + tw, th, x0 + tw - 16, th, 16); c.lineTo(x0 + 16, th); c.arcTo(x0, th, x0, th - 16, 16); c.lineTo(x0, 50); c.closePath();
    const g = c.createLinearGradient(0, 0, 0, th); g.addColorStop(0, "#5a1430"); g.addColorStop(1, C.berry); c.fillStyle = g; c.fill(); c.restore();
    c.beginPath(); c.arc(0, 34, 11, 0, Math.PI * 2); c.fillStyle = "#e9b0c0"; c.fill();
    c.strokeStyle = "#c9a24f"; c.lineWidth = 2; c.beginPath(); c.arc(0, 34, 15, 0, Math.PI * 2); c.stroke();
    // gold rules + barcode
    c.fillStyle = "#c9a24f"; c.fillRect(x0 + 34, 76, tw - 68, 2); c.fillRect(x0 + 34, th - 108, tw - 68, 2);
    for (let k = 0; k < 34; k++) { const bw = 1 + Math.floor(U.hash(k * 3.3 + pg.i) * 4); c.fillStyle = "rgba(255,240,230,0.75)"; c.fillRect(x0 + 40 + k * ((tw - 80) / 34), th - 88, bw, 48); }
    // words
    const F = s => U.font(s, "Archivo", 800);
    c.fontStretch = "condensed";
    const words = pg.words.map(w => ({ ...w, w: w.w.toUpperCase() }));
    const size = BP.fitWords(c, words, tw - 70, 64 * tw / 330, F, 24);
    const L = BP.block(c, words, { font: F(size), maxW: tw - 70, lh: size * 1.02, cx: 0, cy: (76 + th - 108) / 2 + 6 }, pg);
    c.font = F(size); c.textBaseline = "alphabetic";
    for (const w of L.items) {
      const a = U.outCubic(U.inv(w.t0 - 0.05, w.t0 + 0.12, lt)); if (a <= 0) continue;
      c.globalAlpha = out * a;
      if (w.emph) { c.font = U.font(size * 1.05, "Bodoni Moda", 700, "italic"); c.fillStyle = "#f2d48c"; }
      else { c.font = F(size); c.fillStyle = "#fff4ec"; }
      c.fillText(w.w, w.x, w.y);
    }
    c.fontStretch = "normal";
    c.restore();
  },
});
