// Pop Burst: a juicy pop-art lockup. The line sets in fat italic caps; the key word explodes out of
// a cherry comic starburst with halftone dots, a butter outline and a little shake.
VFX.style({
  id: "pbp-pop-burst", name: "Pop Burst", bg: "blush-pink", family: "emphasis", collection: "poster",
  fonts: ["Bangers", "Inter"],
  desc: "Fat italic comic capitals build the line, and the key word bursts out of a cherry starburst with halftone dots, a butter outline and speed lines, shaking for a beat when it lands.",
  use: "Wow moments, results, prices and anything that deserves a 'POW'.",
  needs: [],
  render(c, S) {
    const P = PBP, C = P.C, lt = S.lt, out = P.out(S);
    const F = s => U.font(s, "Bangers", 400);
    let em = S.words.find(w => w.emph) || S.words[S.words.length - 1];
    const lay = P.cache(`pb-lay|${P.key(S)}`, () => P.layout(c, S.words, { font: F, upper: true, maxW: 900, maxH: 860, max: 230, min: 60, lh: 1.0, gap: 0.22, top: 600, valign: "middle", scale: w => w.i === em.i ? 1.5 : 1, breakAt: (w, cur) => w.i === em.i || cur.words.some(x => x.i === em.i) }));
    const e = lay.items.find(w => w.i === em.i);
    // burst behind the key word
    const t = lt - em.t0 + 0.04;
    if (t > 0 && e) {
      const k = U.outBack(U.clamp(t / 0.22), 2.6), cx = e.x + e.width / 2, cy = e.y - e.size * 0.36;
      const rw = e.width * 0.68 + 60, rh = e.size * 0.95;
      c.save(); c.globalAlpha = out; c.translate(cx, cy); c.rotate(-0.06); c.scale(k, k);
      const pts = []; for (let i = 0; i <= 32; i++) { const a = i / 32 * Math.PI * 2, r = i % 2 ? 0.72 : 1 + 0.12 * U.hash(i); pts.push([Math.cos(a) * rw * r, Math.sin(a) * rh * r]); }
      const path = () => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
      c.fillStyle = C.choc; c.save(); c.translate(14, 16); path(); c.fill(); c.restore();
      path(); c.fillStyle = "#ffd45e"; c.fill();
      c.save(); c.scale(0.88, 0.86); path(); c.fillStyle = C.cherry; c.fill(); c.clip();
      // halftone dots
      c.fillStyle = "rgba(255,120,150,0.55)";
      for (let y = -rh * 1.2; y < rh * 1.2; y += 16) for (let x = -rw * 1.2; x < rw * 1.2; x += 16) { const r = 5 * (0.3 + 0.7 * U.clamp((x + y) / (rw + rh) + 0.6)); c.beginPath(); c.arc(x + ((y / 16) % 2 ? 8 : 0), y, r, 0, Math.PI * 2); c.fill(); }
      c.restore();
      // speed lines
      c.strokeStyle = C.choc; c.lineWidth = 6; c.lineCap = "round";
      for (let i = 0; i < 6; i++) { const a = -2.6 + i * 0.25, r0 = rw * 1.15, r1 = rw * (1.3 + 0.1 * (i % 2)); c.beginPath(); c.moveTo(Math.cos(a) * r0, Math.sin(a) * r0 * rh / rw); c.lineTo(Math.cos(a) * r1, Math.sin(a) * r1 * rh / rw); c.stroke(); }
      c.restore();
    }
    lay.items.forEach((w, i) => {
      const k = U.outBack(P.k(w, lt, 0.18), 2); if (k <= 0) return;
      const isE = w.i === em.i;
      const shake = isE ? Math.sin(lt * 70) * 6 * Math.exp(-Math.max(0, lt - w.t0) * 6) : 0;
      c.save(); c.globalAlpha = out * U.clamp(k * 2); c.font = F(w.size); c.lineJoin = "round";
      c.translate(w.x + w.width / 2 + shake, w.y); c.scale(k, k); c.translate(-w.width / 2, 0);
      c.fillStyle = C.choc; c.fillText(w.txt, 6, 8);
      c.strokeStyle = isE ? C.choc : "#fff4e4"; c.lineWidth = w.size * 0.08; c.strokeText(w.txt, 0, 0);
      c.fillStyle = isE ? "#fff4e4" : C.cherry; c.fillText(w.txt, 0, 0);
      c.restore();
    });
    P.grain(c, S, 0.05);
  },
});
