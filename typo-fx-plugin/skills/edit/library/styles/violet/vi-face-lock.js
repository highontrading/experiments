// Face lock HUD: corner brackets snap onto his face and track it; the words print as a data readout column beside the head.
VFX.style({
  id: "vi-face-lock", name: "Face Lock HUD", bg: "violet", family: "person",
  fonts: ["Chakra Petch", "JetBrains Mono"],
  desc: "Sci-fi corner brackets snap onto his face and track it, a dotted leader runs out to a readout column where each spoken word prints on its own line with a scan tick.",
  use: "Tech, gaming and 'analysing' moments: makes the speaker look like the subject of a scan.",
  needs: ["cut"],
  render(c, S) {
    const out = 1 - S.outP, hd = S.head;
    const lock = U.outBack(U.inv(0.0, 0.4, S.lt), 1.2);
    const pad = 28 + (1 - lock) * 120;
    const x0 = hd.x0 - pad, x1 = hd.x1 + pad, y0 = hd.y0 - pad - 8, y1 = hd.y1 + pad * 0.6;
    const L = 30;
    c.save(); c.globalAlpha = out * U.clamp(lock);
    c.strokeStyle = "#3ff5ff"; c.lineWidth = 4; c.shadowColor = "#3ff5ff"; c.shadowBlur = 10; c.lineCap = "square";
    c.beginPath();
    c.moveTo(x0, y0 + L); c.lineTo(x0, y0); c.lineTo(x0 + L, y0);
    c.moveTo(x1 - L, y0); c.lineTo(x1, y0); c.lineTo(x1, y0 + L);
    c.moveTo(x1, y1 - L); c.lineTo(x1, y1); c.lineTo(x1 - L, y1);
    c.moveTo(x0 + L, y1); c.lineTo(x0, y1); c.lineTo(x0, y1 - L);
    c.stroke(); c.shadowBlur = 0;
    // scan line over the face
    const sy = y0 + (y1 - y0) * ((S.lt * 0.9) % 1);
    c.fillStyle = "rgba(63,245,255,0.35)"; c.fillRect(x0 + 6, sy, x1 - x0 - 12, 2);
    c.font = U.font(18, "JetBrains Mono", 600); c.fillStyle = "#3ff5ff"; c.textAlign = "left";
    U.spaced(c, "ID·SPEAKER_01", x0, y0 - 12, 2);
    c.fillStyle = "#ff3fd8"; U.spaced(c, "LOCK " + Math.min(99, Math.floor(60 + S.lt * 14)) + "%", x0, y1 + 28, 2);
    // readout column: right of the face if room, else left
    const ws = S.words, act = U.activeIdx(ws, S.lt);
    const { pg } = VI.page(S, { max: 4, chars: 22 });
    const right = 1010 - x1 > 300 || 1010 - x1 > x0 - 70;
    const colX = right ? x1 + 50 : x0 - 50, colW = right ? 1010 - colX : colX - 70;
    const F = s => U.font(s, "Chakra Petch", 700);
    let size = 76; c.font = F(size);
    const widest = Math.max(...pg.words.map(w => c.measureText(w.w.toUpperCase()).width));
    size = Math.max(40, Math.min(76, size * (colW - 20) / widest)); c.font = F(size);
    const lh = size * 1.12, top = hd.y0 + 30;
    // leader
    c.strokeStyle = "rgba(63,245,255,0.7)"; c.lineWidth = 2; c.setLineDash([4, 6]);
    c.beginPath(); c.moveTo(right ? x1 : x0, hd.cy); c.lineTo(colX, hd.cy); c.lineTo(colX, top + pg.words.length * lh); c.stroke(); c.setLineDash([]);
    c.textAlign = right ? "left" : "right"; c.textBaseline = "alphabetic";
    pg.words.forEach((w, j) => {
      const a = U.outCubic(U.wordIn(w, S.lt, 0.16)); if (a <= 0) return;
      const y = top + (j + 1) * lh, tx = colX + (right ? 22 : -22);
      c.globalAlpha = out * a;
      c.fillStyle = "rgba(10,6,30,0.55)";
      c.font = F(size); const tw = c.measureText(w.w.toUpperCase()).width;
      c.fillRect(right ? tx - 8 : tx - tw - 8, y - size * 0.82, (tw + 16) * a, size * 0.98);
      c.fillStyle = w.i === act ? (w.emph ? "#3ff5ff" : "#ffffff") : "#c7b6ff";
      c.fillText(w.w.toUpperCase(), tx, y);
      c.fillStyle = "#ff3fd8"; c.fillRect(right ? colX - 5 : colX - 5, y - size * 0.4, 10, 4);
    });
    c.restore();
  },
});
