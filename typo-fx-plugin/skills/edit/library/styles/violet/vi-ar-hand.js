// AR hand tag: a tracking reticle locks onto his raised hand (found from the matte + skin tone) and a glass AR label hangs off it with the caption.
VFX.style({
  id: "vi-ar-hand", name: "AR Hand Tag", bg: "violet", family: "person",
  fonts: ["Space Grotesk", "JetBrains Mono"],
  desc: "A spinning AR reticle tracks his raised hand (or his face when the hands are down) and a glass label on a leader line follows it, typing the spoken words.",
  use: "Talking-head reels with gestures: the caption sticks to the hand that points, waves or presents.",
  needs: ["cut"],
  render(c, S) {
    const out = 1 - S.outP;
    const h = VI.hand(S);
    const hd = S.head;
    const ax = h.ok ? h.x : hd.x1 + hd.w * 0.15, ay = h.ok ? h.y : hd.cy;
    const lock = U.outBack(U.inv(0.05, 0.45, S.lt), 1.4);
    const fr = S.t;
    c.save(); c.globalAlpha = out;
    // reticle
    c.save(); c.translate(ax, ay); c.scale(2 - lock, 2 - lock); c.globalAlpha = out * U.clamp(lock);
    c.strokeStyle = "#3ff5ff"; c.lineWidth = 3; c.shadowColor = "#3ff5ff"; c.shadowBlur = 12;
    const r = h.ok ? 62 : 54;
    c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.globalAlpha *= 0.5; c.stroke(); c.globalAlpha = out * U.clamp(lock);
    c.rotate(fr * 1.6);
    for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(0, 0, r + 12, i * Math.PI / 2 + 0.2, i * Math.PI / 2 + 0.9); c.stroke(); }
    c.rotate(-fr * 3.2);
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.beginPath(); c.moveTo(Math.cos(a) * (r - 10), Math.sin(a) * (r - 10)); c.lineTo(Math.cos(a) * (r - 2), Math.sin(a) * (r - 2)); c.stroke(); }
    c.fillStyle = "#ff3fd8"; c.beginPath(); c.arc(0, 0, 6, 0, 7); c.fill();
    c.restore();
    // label position: away from the body centre, clamped to the safe zone
    const { pg } = VI.page(S, { max: 4, chars: 16 });
    if (!pg) { c.restore(); return; }
    const side = ax < S.body.cx ? -1 : 1;
    const PW = 520;
    const F = s => U.font(s, "Space Grotesk", 700);
    const b0 = VI.block(c, pg.words, { font: F, size: 70, maxW: PW - 70, maxLines: 3, lh: 1.08, cx: 0, cy: 0, align: "left" });
    const PH = b0.lines.length * b0.lh + 96;
    // the panel stays put (anchored to the smooth body box); only the reticle + leader track the hand
    let px = 1010 - PW, py = S.head.y1 + S.head.h * 1.2;
    px = U.clamp(px, 70, 1010 - PW); py = U.clamp(py, 340, 1470 - PH);
    const k = U.outQuint(U.inv(0.15, 0.55, S.lt));
    // leader line
    const lx = ax > px + PW * 0.5 ? px + PW * 0.5 : px, ly = ax > px + PW * 0.5 ? py : py + 30;
    c.strokeStyle = "rgba(63,245,255,0.9)"; c.lineWidth = 2.5; c.setLineDash([]);
    c.beginPath(); c.moveTo(ax + side * 0, ay); const ex = U.lerp(ax, lx, k), ey = U.lerp(ay, ly, k); c.lineTo(ex, ey); c.stroke();
    c.fillStyle = "#3ff5ff"; c.beginPath(); c.arc(ex, ey, 5, 0, 7); c.fill();
    if (k > 0.2) {
      const pk = U.outCubic(U.inv(0.3, 0.6, S.lt));
      c.save(); c.globalAlpha = out * pk; c.translate(px, py); c.scale(pk, 1); c.translate(-px, -py);
      // glass panel
      c.save(); U.rr(c, px, py, PW, PH, 18); c.clip(); c.filter = "blur(18px)"; c.drawImage(S.footage, 0, 0); c.filter = "none";
      c.fillStyle = "rgba(14,8,40,0.82)"; c.fillRect(px, py, PW, PH); c.restore();
      U.rr(c, px, py, PW, PH, 18); c.strokeStyle = "rgba(199,182,255,0.55)"; c.lineWidth = 2; c.stroke();
      c.font = U.font(22, "JetBrains Mono", 600); c.fillStyle = "#3ff5ff"; c.textAlign = "left"; c.textBaseline = "alphabetic";
      U.spaced(c, (h.ok ? "TRACK · HAND" : "TRACK · FACE") + "  " + Math.round(ax) + "," + Math.round(ay), px + 30, py + 42, 2);
      c.fillStyle = "#ff3fd8"; c.beginPath(); c.arc(px + PW - 32, py + 35, 6, 0, 7); c.globalAlpha = out * pk * (0.5 + 0.5 * Math.sin(S.t * 8)); c.fill(); c.globalAlpha = out * pk;
      c.font = F(b0.size);
      b0.lines.forEach((ln, li) => ln.words.forEach(w => {
        const a = U.outCubic(U.wordIn(w, S.lt, 0.18)); if (a <= 0) return;
        c.globalAlpha = out * pk * a; c.fillStyle = w.emph ? "#3ff5ff" : "#ffffff";
        c.fillText(w.w, px + 30 + w.x, py + 76 + b0.size * 0.75 + li * b0.lh + (1 - a) * 14);
      }));
      c.restore();
    }
    c.restore();
  },
});
