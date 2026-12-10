// Margin Notes: handwritten white-marker notes beside him with a hand-drawn arrow curling to his head; key words get circled.
VFX.style({
  id: "lr-margin-notes", name: "Margin Notes", bg: "living-room", family: "person",
  fonts: ["Kalam"],
  desc: "Words are scribbled in white marker in the empty space beside him, with a hand-drawn arrow curling towards his head and key words circled.",
  use: "Annotating yourself: hot takes, side comments, 'me explaining' and reaction-style clips.",
  needs: [],
  render(c, S) {
    const pages = LR.pages(S.words, { max: 5, chars: 18 });
    const pg = LR.pageAt(pages, S.lt); if (!pg) return;
    const out = LR.out(S);
    const H = S.head;
    const left = S.seed % 2 === 1;    // side fixed per segment (never flips mid-line)
    const F = (s, w) => U.font(s, "Kalam", 700);
    const L = LR.layout(c, pg.words, 440, 96, F, 3, 50);
    const lh = L.size * 1.02;
    const bx = left ? 70 : 1010 - 440, by = Math.max(430, H.y0 - 200);
    const rot = left ? -0.07 : 0.06;
    c.save(); c.translate(bx + 220, by); c.rotate(rot);
    c.textBaseline = "alphabetic";
    let lastEnd = null;
    L.lines.forEach((ln, li) => {
      const x0 = -ln.width / 2, y = li * lh;
      ln.words.forEach(w => {
        const dur = Math.max(0.14, Math.min(0.32, w.t1 - w.t0));
        const k = U.inv(w.t0 - 0.04, w.t0 + dur, S.lt); if (k <= 0) return;
        c.save(); c.beginPath(); c.rect(x0 + w.x - 8, y - L.size, (w.width + 16) * k, L.size * 1.4); c.clip();
        c.font = F(L.size, w); c.globalAlpha = out;
        LR.shadow(c, 10, 0.75, 2, "0,0,0");
        c.fillStyle = w.emph ? "#ffd27a" : "#fffaf0"; c.fillText(w.w, x0 + w.x, y);
        c.restore();
        if (w.emph) {
          const u = U.inv(w.t0 + dur, w.t0 + dur + 0.3, S.lt);
          if (u > 0) {
            c.save(); c.strokeStyle = "#ffd27a"; c.lineWidth = 4; c.globalAlpha = out; LR.shadow(c, 8, 0.6, 1, "0,0,0");
            c.beginPath();
            const cx = x0 + w.x + w.width / 2, cy = y - L.size * 0.3, rx = w.width / 2 + 18, ry = L.size * 0.6;
            c.ellipse(cx, cy, rx, ry, -0.05, -2.6, -2.6 + Math.PI * 2.15 * u); c.stroke(); c.restore();
          }
        }
        lastEnd = { x: x0 + w.x + w.width, y };
      });
    });
    c.restore();
    // arrow from the note block to his head
    const ak = U.inOut(U.inv(pg.t0 + 0.1, pg.t0 + 0.7, S.lt));
    if (ak > 0) {
      const nb = L.lines.length * lh;
      const sx = left ? bx + 300 : bx + 100, sy = by + nb - L.size * 0.2;
      const tx = left ? H.x0 - 10 : H.x1 + 10, ty = H.cy;
      const cxp = (sx + tx) / 2 + (left ? -40 : 40), cyp = Math.max(sy, ty) + 120;
      c.save(); c.strokeStyle = "#fffaf0"; c.lineWidth = 5; c.lineCap = "round"; c.globalAlpha = out; LR.shadow(c, 10, 0.7, 2, "0,0,0");
      c.beginPath(); const N = 30;
      let px = sx, py = sy, qx = sx, qy = sy;
      for (let i = 0; i <= N * ak; i++) { const t = i / N; qx = px; qy = py; px = (1 - t) * (1 - t) * sx + 2 * (1 - t) * t * cxp + t * t * tx + Math.sin(t * 9) * 2; py = (1 - t) * (1 - t) * sy + 2 * (1 - t) * t * cyp + t * t * ty; i ? c.lineTo(px, py) : c.moveTo(px, py); }
      c.stroke();
      if (ak > 0.95) { const an = Math.atan2(py - qy, px - qx); c.beginPath(); c.moveTo(px, py); c.lineTo(px - 26 * Math.cos(an - 0.5), py - 26 * Math.sin(an - 0.5)); c.moveTo(px, py); c.lineTo(px - 26 * Math.cos(an + 0.5), py - 26 * Math.sin(an + 0.5)); c.stroke(); }
      c.restore();
    }
  },
});
