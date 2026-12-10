// Signature: pearl-white script written by a slanted nib, low on the frame, with a looping
// swash underline that signs off each phrase.
VFX.style({
  id: "bp-signature", name: "Signature Swash", bg: "blush-pink", family: "reveal",
  fonts: ["Allura"],
  desc: "Pearl-white script is signed onto the frame word by word, and a looping swash underline flourishes beneath each finished phrase.",
  use: "Sign-offs, personal statements and anything that should feel autographed.",
  needs: [],
  render(c, S) {
    const C = BP.C, lt = S.lt;
    const F = s => U.font(s, "Allura", 400);
    let size = BP.fitWords(c, S.words, 880, 175, F, 90);
    const L = BP.page(c, S, { max: 4, chars: 20, font: F(size), maxW: 900, lh: size * 0.84, cy: 1250 });
    if (!L) return;
    const out = BP.out(S);
    c.font = F(size); c.textBaseline = "alphabetic";
    const slant = size * 0.45;
    let lastEnd = 0;
    for (const w of L.items) {
      const dt = lt - (w.t0 - 0.05); if (dt <= 0) continue;
      const wl = Math.max(0.28, Math.min(0.5, w.w.length * 0.055));
      const k = U.inOut(dt / wl);
      lastEnd = Math.max(lastEnd, w.t0 + wl);
      c.save();
      c.globalAlpha = out;
      // slanted nib wipe
      const x1 = w.x - slant + (w.width + slant * 2 + 20) * k;
      c.beginPath(); c.moveTo(w.x - slant * 2, w.y - size); c.lineTo(x1 + slant, w.y - size); c.lineTo(x1 - slant, w.y + size * 0.5); c.lineTo(w.x - slant * 2, w.y + size * 0.5); c.closePath(); c.clip();
      c.shadowColor = "rgba(74,16,38,0.7)"; c.shadowBlur = 10; c.shadowOffsetY = 4;
      c.lineWidth = 1.6; c.strokeStyle = c.shadowColor; 
      c.fillStyle = w.emph ? "#fff1c9" : C.pearl;
      c.fillText(w.w, w.x, w.y);
      c.shadowColor = "transparent";
      c.restore();
    }
    // swash underline once the page's last word is written
    const pgw = L.pg.words, lastW = pgw[pgw.length - 1];
    const sp = U.inOut(U.inv(lastW.t0 + 0.2, lastW.t0 + 0.75, lt));
    if (sp > 0) {
      const lastLine = L.lines.length - 1;
      const lw = L.lines[lastLine].width, y = L.top + L.h + 8;
      const x0 = 540 - lw / 2 - 30, x1 = 540 + lw / 2 + 40;
      c.save(); c.globalAlpha = out * 0.95;
      c.beginPath();
      c.moveTo(x0, y + 10);
      c.bezierCurveTo(x0 + (x1 - x0) * 0.3, y - 26, x0 + (x1 - x0) * 0.62, y + 34, x1 - 40, y - 4);
      c.bezierCurveTo(x1 + 10, y - 24, x1 - 10, y - 60, x1 - 40, y - 34);
      c.bezierCurveTo(x1 - 70, y - 10, x1 - 20, y + 22, x1 + 30, y + 6);
      const len = (x1 - x0) * 1.6 + 260;
      c.setLineDash([len * sp, len + 10]);
      c.lineCap = "round"; c.strokeStyle = C.pearl; c.lineWidth = 4.5;
      c.shadowColor = "rgba(74,16,38,0.4)"; c.shadowBlur = 12; c.shadowOffsetY = 4;
      c.stroke(); c.restore();
    }
  },
});
