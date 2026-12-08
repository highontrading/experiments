// Lamp Silhouette: a pool of warm lamplight blooms on screen and the words stand in it as dark ink silhouettes.
VFX.style({
  id: "lr-silhouette-glow", name: "Lamp Silhouette", bg: "living-room", family: "inverse",
  fonts: ["Gloock", "DM Sans"],
  desc: "A soft pool of amber lamplight swells behind the line and the words appear inside it as dark ink silhouettes, the hot spot following the spoken word.",
  use: "Evening, cosy or intimate topics where you want warmth instead of a hard caption box.",
  needs: [],
  render(c, S) {
    const pages = LR.pages(S.words, { max: 5, chars: 22 });
    const pg = LR.pageAt(pages, S.lt); if (!pg) return;
    const out = LR.out(S);
    const F = (s, w) => U.font(s, "Gloock", 400);
    const L = LR.layout(c, pg.words, 760, 108, F, 2, 56);
    const lh = L.size * 1.08, cy = 1280, y0 = cy - (L.lines.length - 1) * lh / 2 + L.size * 0.34;
    const pos = [];
    L.lines.forEach((ln, li) => ln.words.forEach(w => pos.push({ w, x: 540 - ln.width / 2 + w.x, y: y0 + li * lh })));
    const widest = Math.max(...L.lines.map(l => l.width));
    const on = U.outCubic(U.inv(0.0, 0.45, S.lt)) * out;
    // light pool: elliptical warm glow
    const rx = widest / 2 + 170, ry = (L.lines.length * lh) / 2 + 150;
    c.save(); c.translate(540, cy); c.scale(1, ry / rx);
    const flick = 1 + 0.02 * U.noise1(S.t * 6);
    let g = c.createRadialGradient(0, 0, 0, 0, 0, rx * 1.25);
    g.addColorStop(0, `rgba(255,214,150,${0.97 * on * flick})`); g.addColorStop(0.5, `rgba(255,184,100,${0.9 * on})`);
    g.addColorStop(0.78, `rgba(255,140,60,${0.42 * on})`); g.addColorStop(1, "rgba(255,120,40,0)");
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx * 1.25, 0, 7); c.fill(); c.restore();
    // hot spot on the active word
    const act = U.activeIdx(S.words, S.lt), ap = pos.find(p => p.w.i === act);
    if (ap) LR.glow(c, ap.x + ap.w.width / 2, ap.y - L.size * 0.3, ap.w.width * 0.8 + 80, "255,246,220", 0.55 * on, "screen");
    // ambient spill onto the room
    LR.glow(c, 540, cy, 900, "255,150,60", 0.18 * on, "screen");
    c.textBaseline = "alphabetic";
    pos.forEach(p => {
      const k = U.inv(p.w.t0 - 0.05, p.w.t0 + 0.25, S.lt); if (k <= 0) return;
      c.save(); c.font = F(L.size, p.w); c.globalAlpha = U.outCubic(k) * out;
      c.fillStyle = p.w.emph ? "#5a1f08" : LR.C.ink;
      c.fillText(p.w.w, p.x, p.y + (1 - U.outCubic(k)) * 14);
      c.restore();
    });
  },
});
