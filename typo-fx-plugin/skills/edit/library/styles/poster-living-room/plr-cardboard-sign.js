// Cardboard Sign: a sign torn from a shipping box rests on his lap, the line scrawled on it in fat Sharpie as he speaks.
VFX.style({
  id: "plr-cardboard-sign", name: "Cardboard Sign", bg: "living-room", collection: "poster", family: "emphasis",
  fonts: ["Permanent Marker", "Archivo"],
  desc: "A rough sign torn from a brown shipping box sits on his lap, with corrugated edges and faded box print, and the line is scrawled across it in fat black Sharpie, the key word in red and double-underlined.",
  use: "Opinions, protests, hot takes and 'say it loud' lines.",
  needs: [],
  assets: PLR.A("cardboard.jpg", "crumple.jpg", "grain.jpg"),
  render(c, S) {
    const P = PLR, out = P.out(S);
    const ms = U.layer("plr-measure", 8, 8).c;
    const SW = 900, SH = 600;
    const L = P.memo("cs" + P.segKey(S), () => P.stack(ms, S.words, {
      target: 5, fill: true, maxW: SW - 130, maxH: SH - 120, maxSize: 160, lh: 1.02, gap: 0.24,
      txt: w => w.w.toUpperCase(), font: (s) => U.font(s, "Permanent Marker", 400),
    }));
    const a = U.outBack(U.inv(0, 0.4, S.lt), 1.2);
    const bob = Math.sin(S.t * 1.3) * 4;
    const cx = 540, cy = 1320 + (1 - a) * 700 + bob, rot = -0.035 + Math.sin(S.t * 0.9) * 0.006;
    c.save(); c.globalAlpha = out; c.translate(cx, cy); c.rotate(rot);
    const card = P.cache("csboard", SW + 40, SH + 40, q => {
      q.translate(20, 20);
      // exposed corrugation band along the torn edge
      P.tornPath(q, 0, 0, SW, SH, 61, { jag: 9, step: 10, sides: "tbr" });
      q.fillStyle = "#c9a072"; q.fill();
      q.save(); q.clip(); q.strokeStyle = "rgba(90,60,30,0.45)"; q.lineWidth = 3; for (let x = -10; x < SW + 10; x += 11) { q.beginPath(); q.moveTo(x, -10); q.lineTo(x + 3, SH + 10); q.stroke(); } q.restore();
      P.tornPath(q, 8, 8, SW - 16, SH - 16, 62, { jag: 6, step: 9, sides: "tbr" });
      const cb = P.img(S, "cardboard.jpg"); q.fillStyle = cb ? P.pat(q, cb, 1.1, 0, 0, 90) : "#b88a5a"; q.fill();
      q.save(); q.clip();
      const cr = P.img(S, "crumple.jpg"); if (cr) { q.globalCompositeOperation = "overlay"; q.globalAlpha = 0.35; q.fillStyle = P.pat(q, cr, 1.2); q.fillRect(0, 0, SW, SH); q.globalAlpha = 1; q.globalCompositeOperation = "source-over"; }
      // faded box print
      q.globalAlpha = 0.16; q.fillStyle = "#2a1a10"; q.font = U.font(34, "Archivo", 800); q.letterSpacing = "6px";
      q.fillText("THIS SIDE UP", SW - 330, SH - 40); q.letterSpacing = "0px";
      q.lineWidth = 6; q.strokeStyle = "#2a1a10"; q.beginPath(); q.moveTo(SW - 380, SH - 30); q.lineTo(SW - 380, SH - 90); q.moveTo(SW - 398, SH - 70); q.lineTo(SW - 380, SH - 92); q.lineTo(SW - 362, SH - 70); q.stroke();
      q.globalAlpha = 0.1; q.fillRect(30, 30, 240, 10); q.fillRect(30, 50, 160, 10);
      q.globalAlpha = 1;
      // fold crease
      const fg = q.createLinearGradient(0, SH * 0.52, 0, SH * 0.6); fg.addColorStop(0, "rgba(0,0,0,0)"); fg.addColorStop(0.5, "rgba(60,30,10,0.22)"); fg.addColorStop(0.55, "rgba(255,230,190,0.15)"); fg.addColorStop(1, "rgba(0,0,0,0)");
      q.fillStyle = fg; q.fillRect(0, SH * 0.52, SW, SH * 0.08);
      q.restore();
    });
    P.shadow(c, 40, 0.6, 22, 6); c.drawImage(card, -SW / 2 - 20, -SH / 2 - 20); P.noShadow(c);
    // lamp light falloff on the card
    const lg = c.createLinearGradient(-SW / 2, -SH / 2, SW / 2, SH / 2); lg.addColorStop(0, "rgba(255,170,90,0.12)"); lg.addColorStop(1, "rgba(20,10,0,0.3)");
    c.save(); c.globalCompositeOperation = "source-atop"; c.restore();
    // sharpie words
    const top = -SH / 2 + 60 + (SH - 120 - L.height) / 2;
    let k = 0;
    L.lines.forEach(ln => {
      const lx = -ln.width / 2;
      ln.items.forEach(it => {
        const w = it.w, idx = k++;
        const d = Math.max(0.2, Math.min(0.4, w.t1 - w.t0));
        const p = U.inv(w.t0 - 0.05, w.t0 + d, S.lt); if (p <= 0) return;
        const x = lx + it.x, y = top + ln.y;
        c.save(); c.beginPath(); c.rect(x - 10, y - ln.s * 1.2, (it.width + 20) * U.outCubic(p), ln.s * 1.6); c.clip();
        c.font = it.f; c.fillStyle = w.emph ? "#c4231b" : "#151214"; c.globalAlpha = out * 0.94;
        c.globalCompositeOperation = "multiply"; c.fillText(it.t, x, y);
        c.globalCompositeOperation = "source-over"; c.globalAlpha = out * 0.5; c.fillText(it.t, x, y);
        c.restore();
        if (w.emph) {
          const up = U.inv(w.t0 + d * 0.6, w.t0 + d + 0.4, S.lt);
          P.strokes(c, [P.shUnder(x - 6, x + it.width + 6, y + ln.s * 0.16, idx, 5), P.shUnder(x + 10, x + it.width - 4, y + ln.s * 0.3, idx + 3, 4)], up, { col: "#c4231b", w: Math.max(6, ln.s * 0.07) });
        }
      });
    });
    c.fillStyle = "rgba(20,10,0,0.0)";
    c.save(); c.globalCompositeOperation = "multiply"; c.fillStyle = lg; c.globalAlpha = out * 0.6; c.beginPath(); c.rect(-SW / 2, -SH / 2, SW, SH); c.fill(); c.restore();
    c.restore();
    P.grain(c, S, 0.07);
  },
});
