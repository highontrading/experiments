// Electric arc: the spoken word is charged; jagged violet-white lightning crackles over it and jumps to the previous word, with a flash on impact.
VFX.style({
  id: "vi-electric", name: "Electric Arc", bg: "violet", family: "emphasis",
  fonts: ["Bruno Ace SC"],
  desc: "The word being spoken is electrified: jagged white-violet lightning crackles across it and arcs back to the previous word, with a hard flash as it lands.",
  use: "Energy, hype and power statements; sports, fitness and launch countdowns.",
  needs: [],
  render(c, S) {
    const { pg } = VI.page(S, { max: 4, chars: 18 });
    if (!pg) return;
    const F = s => U.font(s, "Bruno Ace SC", 400);
    const b = VI.block(c, pg.words, { font: F, size: 104, maxW: 900, maxLines: 2, lh: 1.25, cy: VI.capY(S, 1230) });
    const sz = b.size, out = 1 - S.outP, act = U.activeIdx(S.words, S.lt);
    const ws = VI.allWords(b).filter(w => S.lt >= w.t0 - 0.03);
    const fr = Math.floor(S.lt * 20);
    c.save(); c.globalAlpha = out; c.font = F(sz); c.textBaseline = "alphabetic";
    ws.forEach(w => {
      const on = w.i === act, flash = 1 - U.inv(w.t0 - 0.03, w.t0 + 0.2, S.lt);
      c.fillStyle = on ? "#ffffff" : "#cbbcff";
      c.shadowColor = on ? "#a57bff" : "rgba(10,4,30,0.7)"; c.shadowBlur = on ? 16 + 30 * flash : 16;
      c.fillText(w.w, w.x, w.y);
      if (on) { c.shadowColor = "#e6dcff"; c.shadowBlur = 10; c.fillText(w.w, w.x, w.y); }
    });
    c.shadowBlur = 0;
    // lightning
    const bolt = (x0, y0, x1, y1, seed, amp, wd) => {
      const n = 12; c.beginPath(); c.moveTo(x0, y0);
      for (let i = 1; i < n; i++) { const t = i / n; const off = (U.hash(seed + i * 7.7) - 0.5) * amp * Math.sin(t * Math.PI); c.lineTo(U.lerp(x0, x1, t) + off * 0.3, U.lerp(y0, y1, t) + off); }
      c.lineTo(x1, y1);
      c.globalCompositeOperation = "lighter";
      c.strokeStyle = "rgba(160,110,255,0.85)"; c.lineWidth = wd * 3; c.shadowColor = "#9a5cff"; c.shadowBlur = 20; c.stroke();
      c.strokeStyle = "#ffffff"; c.lineWidth = wd; c.shadowBlur = 6; c.stroke();
      c.globalCompositeOperation = "source-over";
    };
    const aw = ws.find(w => w.i === act);
    if (aw) {
      const top = aw.y - sz * 0.72, bot = aw.y;
      for (let k = 0; k < 3; k++) {
        const s = fr * 13 + k * 101;
        if (U.hash(s) < 0.25) continue;
        const xa = aw.x + U.hash(s + 1) * aw.width * 0.4, xb = aw.x + aw.width * (0.6 + U.hash(s + 2) * 0.4);
        bolt(xa, U.lerp(top, bot, U.hash(s + 3)), xb, U.lerp(top, bot, U.hash(s + 4)), s, sz * 0.5, 2);
      }
      const pw = ws.find(w => w.i === act - 1);
      if (pw && S.lt - aw.t0 < 0.5 && U.hash(fr * 3.1) > 0.3) bolt(pw.x + pw.width, pw.y - sz * 0.4, aw.x, aw.y - sz * 0.4, fr * 17, sz * 0.8, 2.5);
      const fl = 1 - U.inv(aw.t0 - 0.03, aw.t0 + 0.12, S.lt);
      if (fl > 0) { c.globalCompositeOperation = "lighter"; const g = c.createRadialGradient(aw.cx, aw.y - sz * 0.4, 0, aw.cx, aw.y - sz * 0.4, 500); g.addColorStop(0, `rgba(190,160,255,${0.5 * fl})`); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(0, aw.y - 600, 1080, 1200); c.globalCompositeOperation = "source-over"; }
    }
    c.restore();
  },
});
