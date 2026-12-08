// Compact Mirror: a rose-gold powder compact clicks open; its mirror reflects the speaker's
// face while the words are pressed into the powder pan below, embossed word by word.
VFX.style({
  id: "bp-compact-mirror", name: "Powder Compact", bg: "blush-pink", family: "format",
  fonts: ["Italiana"],
  desc: "A rose-gold powder compact clicks open, its mirror reflecting the speaker's face, while each word is pressed into the blush powder pan below.",
  use: "Makeup tutorials, beauty launches and 'in my bag' moments.",
  needs: [],
  render(c, S) {
    const C = BP.C, lt = S.lt, out = BP.out(S);
    const R = 240, hx = 540, hy = 960;           // hinge
    const open = U.outBack(U.inv(0.0, 0.45, lt), 1.2);
    const inA = U.outCubic(U.inv(0, 0.25, lt));
    c.save(); c.globalAlpha = out * inA;
    c.translate(0, (1 - inA) * 60);
    const rim = (x, y, r) => {
      const g = c.createLinearGradient(x - r, y - r, x + r, y + r);
      g.addColorStop(0, "#f6d9c9"); g.addColorStop(0.35, "#d9a089"); g.addColorStop(0.6, "#fbe4d6"); g.addColorStop(1, "#b97a66");
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = g; c.fill();
    };
    // base
    const by = hy + R + 6;
    c.save(); c.shadowColor = "rgba(74,16,38,0.35)"; c.shadowBlur = 40; c.shadowOffsetY = 18; rim(hx, by, R); c.restore();
    // powder pan
    const pr = R - 30;
    const pg = c.createRadialGradient(hx - 60, by - 60, 20, hx, by, pr);
    pg.addColorStop(0, "#f6b3c2"); pg.addColorStop(1, "#e48fa5");
    c.beginPath(); c.arc(hx, by, pr, 0, Math.PI * 2); c.fillStyle = pg; c.fill();
    c.save(); c.beginPath(); c.arc(hx, by, pr, 0, Math.PI * 2); c.clip();
    c.strokeStyle = "rgba(255,255,255,0.12)"; c.lineWidth = 2;
    for (let k = -pr; k < pr; k += 16) { c.beginPath(); c.moveTo(hx - pr, by + k); c.lineTo(hx + pr, by + k - 60); c.stroke(); }
    c.restore();
    c.beginPath(); c.arc(hx, by, pr, 0, Math.PI * 2); c.strokeStyle = "rgba(140,60,60,0.35)"; c.lineWidth = 4; c.stroke();
    // words pressed into the powder
    const pages = U.pages(S.words, { max: 3, chars: 14 });
    const page = U.pageAt(pages, lt);
    const F = s => U.font(s, "Italiana", 400);
    const words = page.words.map(w => ({ ...w, w: w.w.toUpperCase() }));
    const size = BP.fitWords(c, words, pr * 1.55, 86, F, 36);
    c.letterSpacing = "3px";
    const L = BP.block(c, words, { font: F(size), maxW: pr * 1.6, lh: size * 1.08, cx: hx, cy: by + 4 }, page);
    c.font = F(size); c.textBaseline = "alphabetic";
    for (const w of L.items) {
      const a = U.outCubic(U.inv(w.t0 - 0.05, w.t0 + 0.2, lt)); if (a <= 0) continue;
      const d = 1 + (1 - a) * 0.25;
      c.save(); c.globalAlpha = out * inA * a;
      c.translate(w.x + w.width / 2, w.y); c.scale(d, d);
      c.fillStyle = "rgba(255,235,240,0.85)"; c.fillText(w.w, -w.width / 2 + 2, 2.5);   // lit lower edge
      c.fillStyle = w.emph ? "#7a0f3c" : "#8a2448"; c.fillText(w.w, -w.width / 2, 0);    // debossed face
      c.restore();
    }
    c.letterSpacing = "0px";
    // lid with mirror: flips up from the hinge
    const sy = U.lerp(-1, 1, open);
    c.save(); c.translate(hx, hy); c.scale(1, sy); c.translate(-hx, -hy);
    const ly = hy - R - 6;
    c.save(); c.shadowColor = "rgba(74,16,38,0.3)"; c.shadowBlur = 30; c.shadowOffsetY = 10; rim(hx, ly, R); c.restore();
    if (sy > 0) {
      const mr = R - 22;
      c.save(); c.beginPath(); c.arc(hx, ly, mr, 0, Math.PI * 2); c.clip();
      // reflection: the speaker's face, mirrored and softly tinted
      const H = S.head, fw = Math.max(H.w, H.h) * 2.3;
      c.translate(hx, ly); c.scale(-1, 1);
      c.filter = "brightness(1.08) saturate(0.9)";
      c.drawImage(S.footage, H.cx - fw / 2, H.cy - fw / 2, fw, fw, -mr, -mr, mr * 2, mr * 2);
      c.filter = "none";
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.restore();
      c.save(); c.beginPath(); c.arc(hx, ly, mr, 0, Math.PI * 2); c.clip();
      const sh = c.createLinearGradient(hx - mr, ly - mr, hx + mr, ly + mr);
      sh.addColorStop(0, "rgba(255,255,255,0.35)"); sh.addColorStop(0.35, "rgba(255,255,255,0.05)"); sh.addColorStop(0.5, "rgba(255,255,255,0.22)"); sh.addColorStop(0.6, "rgba(255,255,255,0)");
      c.fillStyle = sh; c.fillRect(hx - mr, ly - mr, mr * 2, mr * 2);
      c.fillStyle = "rgba(255,210,225,0.12)"; c.fillRect(hx - mr, ly - mr, mr * 2, mr * 2);
      c.restore();
      c.beginPath(); c.arc(hx, ly, mr, 0, Math.PI * 2); c.strokeStyle = "rgba(255,255,255,0.7)"; c.lineWidth = 3; c.stroke();
    } else {
      // closed lid top: embossed heart
      BP.heart(c, hx, ly, 50, "rgba(255,240,235,0.5)", false);
    }
    c.restore();
    // hinge
    c.fillStyle = "#c88d76"; U.rr(c, hx - 60, hy - 8, 120, 16, 8); c.fill();
    c.restore();
  },
});
