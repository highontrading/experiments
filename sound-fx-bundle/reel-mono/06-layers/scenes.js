// 06 LAYERS: the waveforms stand up as walls on an angled floor, one behind the other. Solo first, then a light
// sheet sweeps through all of them at once and the stack becomes one sound.
"use strict";
const SC = window.SC = {};
// floor coordinates: u 0..1 along time, v 0..1 back into the scene, h px up
const pt = (u, v, h = 0) => [86 + u * 700 + v * 208, 1312 - u * 120 - v * 405 - h];
SC.main = (t) => {
  let r = 0; TL.recipes.forEach((q, i) => { if (t >= q.t0 - 0.2) r = i; });
  const q = TL.recipes[r], n = q.layers.length, span = q.before + q.after, uOf = (dt) => (dt + q.before) / span;
  const nextT = r < TL.recipes.length - 1 ? TL.recipes[r + 1].t0 - 0.2 : 99;
  const a = (r ? sine((t - q.t0 + 0.2) / 0.3) : 1) * sine((nextT - t) / 0.2);
  let p = -1; q.plays.forEach((x, i) => { if (t >= x - q.before) p = i; });
  const full = t >= q.full, hit = p >= 0 ? q.plays[p] : 99, ph = t - hit;
  // which layer is alone right now
  let solo = -1; q.layers.forEach((L, i) => { if (t >= E(L[2]).start - 0.1) solo = i; }); if (full) solo = -1;
  fade(a, () => {
    // heading
    if (!full && solo >= 0) { const L = q.layers[solo], u = t - E(L[2]).start + 0.1, k = back(u / 0.28, 1.4); at(CX, 610, k, () => head(`${solo ? "+ " : ""}${L[0]}`, 0, 0, 150)); }
    if (!full && solo < 0) head(q.name, CX, 610, 150);
    if (full) { const k = eOut((t - q.full) / 0.3), pu = 1 + 0.14 * decay(ph, 0.14); at(CX, 610, pu * lerp(1.25, 1, k), () => fade(k, () => glow(46 * decay(ph, 0.4), 0.9, () => head(`= ${q.name}`, 0, 0, fit(`= ${q.name}`, 830, 165))))); }
    // floor grid
    for (let i = 0; i <= 8; i++) { const A = pt(i / 8, 0), B = pt(i / 8, 1.12); line(...A, ...B, 2, 0.13); }
    for (let i = 0; i <= n; i++) { const v = i / n * 1.12, A = pt(0, v), B = pt(1, v); line(...A, ...B, 2, 0.13); }
    const sh = full && q.before > 1 ? decay(ph, 0.2) * 16 : 0;
    g.save(); g.translate(Math.sin(t * 77) * sh, Math.cos(t * 91) * sh);
    // walls, back to front (first layer at the back)
    q.layers.forEach((L, i) => {
      const e = E(L[2]), f = E(L[3]), v = 1 - (i + 0.5) / n, on = t >= e.start - 0.1, pk = P[L[1]];
      const off = f.start - q.plays[0], len = Math.min(f.len, q.after - off), grow = sine((t - e.start + 0.12) / 0.3);
      const A = pt(0, v), B = pt(1, v); line(...A, ...B, 3, on ? 0.5 : 0.2);
      if (!on) return;
      const N = Math.max(6, Math.round(len / span * 70)), now = full ? t - (p >= 0 ? hit : q.plays[0]) : t - e.start + off, dimK = full || solo === i ? 1 : 0.42;
      for (let j = 0; j < N; j++) {
        const dt = off + (j + 0.5) / N * len, u = uOf(dt); if (u < 0 || u > 1) continue;
        const w = pk[Math.min(pk.length - 1, Math.floor((dt - off) / f.secs * pk.length))] || 0, past = now >= dt, hot = past ? Math.exp(-(now - dt) / 0.16) : 0;
        const h = Math.max(4, w * 132 * grow * (1 + 0.28 * hot)), [x, y] = pt(u, v);
        line(x, y, x, y - h, 6.5, dimK * (past ? 0.62 + 0.38 * hot : 0.3));
      }
      const [lx, ly] = pt(0, v); fade(dimK, () => { g.save(); g.setTransform(1, -0.17, 0, 1, lx, ly + 24); txt(L[0], 0, 0, 25, WHITE, BODY, 650, "left", 1); g.restore(); });
    });
    // the sheet of light
    const dt = full ? t - (p >= 0 ? hit : 99) : -99;
    if (full && dt > -q.before && dt < q.after) { const u = uOf(dt), A = pt(u, 0), B = pt(u, 1.05), C = pt(u, 1.05, 104), D = pt(u, 0, 104); fade(Math.min(1, (q.after - dt) * 6), () => { g.fillStyle = "rgba(255,255,255,0.10)"; g.beginPath(); g.moveTo(...A); g.lineTo(...B); g.lineTo(...C); g.lineTo(...D); g.fill(); glow(16, 0.9, () => poly([A, B, C, D], 1, 3, 0.95, true)); }); }
    if (ph > 0) { const [hx, hy] = pt(uOf(0), 0.55); for (let i = 0; i < 3; i++) { const z = ph - i * 0.1; if (z > 0 && z < 0.9) { g.save(); g.translate(hx, hy); g.scale(1, 0.55); g.globalAlpha *= (1 - z / 0.9) * (q.before > 1 ? 1 : 0.5); g.strokeStyle = WHITE; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 40 + eOut(z / 0.9) * (q.before > 1 ? 460 : 240), 0, 7); g.stroke(); g.restore(); } } }
    g.restore();
    if (full) fade(sine((t - q.full - 0.35) / 0.3), () => txt(`${n} layers, 1 sound`, CX, 1452, 46, GREY, BODY, 550));
  });
};
