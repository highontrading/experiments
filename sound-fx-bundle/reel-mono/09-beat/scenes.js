// 09 BEAT: six rings turn under a needle; a dot that passes the needle is a sound that plays.
"use strict";
const DY = 930, R0 = 152, DR = 40;
let GRID = {}, LAST = [], FIRST = [];
window.setup = () => { TL.hits.forEach(([r, s]) => { GRID[r + "_" + s] = 1; }); for (let r = 0; r < 6; r++) { const a = TL.hits.filter((h) => h[0] === r).map((h) => TL.t0 + h[1] * TL.step); LAST.push(a); FIRST.push(a[0]); } };
const lastHit = (r, t) => { let b = -99; for (const x of LAST[r]) { if (x > t) break; b = x; } return t - b; };
const SC = window.SC = {};
SC.main = (t) => {
  // the disc runs with the song, spins back on the scratch and drags to a stop on the tape stop
  const us = U("scratch", t), ut = U("stop", t), ud = U("drop", t);
  let st = (t - TL.t0) / TL.step; if (ut > 0) { const D = 1.15, q = Math.min(ut, D); st = (E("stop").hit - TL.t0) / TL.step + (q - q * q / (2 * D)) / TL.step; }
  const wob = us >= 0 && us < 0.5 ? -Math.sin(Math.PI * clamp(us / 0.42)) * 3.2 : 0, cur = st + wob, base = Math.floor(st);
  const kick = decay(lastHit(0, t), 0.11), sh = decay(ud, 0.2) * 14;
  g.save(); g.translate(CX + Math.sin(t * 81) * sh, DY + Math.cos(t * 67) * sh); const z = 1 + 0.018 * kick; g.scale(z, z);
  for (let r = 0; r < 6; r++) {
    const rr = R0 + r * DR, on = t >= FIRST[r] - 0.02, u = lastHit(r, t), join = t - FIRST[r];
    circle(0, 0, rr, on ? 0.2 + 0.6 * decay(u, 0.12) : 0.08, 0, on ? 2.5 : 2);
    if (join >= 0 && join < 0.8) circle(0, 0, rr, 1 - join / 0.8, 0, 9 * (1 - join / 0.8) + 2);
    for (let k = -5; k <= 10; k++) {
      const s = base + k, d = s - cur, a = -Math.PI / 2 + d / 16 * Math.PI * 2, x = Math.cos(a) * rr, y = Math.sin(a) * rr, edge = Math.min(1, (k + 6) / 3, (11 - k) / 3);
      const act = GRID[r + "_" + s] && s >= 0; if (!act) { if (on) circle(x, y, 2.6, 0, 0.3 * edge); continue; }
      const since = t - (TL.t0 + s * TL.step), hot = since >= 0 ? decay(since, 0.13) : 0;
      if (hot > 0.02) glow(34 * hot, 1, () => circle(x, y, 11 + 12 * hot, 0, 1)); else circle(x, y, 11, 0, (since >= 0 ? 0.38 : 0.95) * edge);
    }
  }
  for (let i = 0; i < 3; i++) ripple(0, 0, ud - i * 0.1, 100, 460, 0.9, 6); if (ud > 0) burst(0, 0, ud, 40, 360, 440, 0.5, 5); ripple(0, 0, U("drop2", t), 100, 440, 0.8, 5);
  // hub
  circle(0, 0, 104 + 12 * kick, 0, 1); head(String(TL.rings.filter((_, r) => t >= FIRST[r] - 0.02).length), 0, -22, 118, "#000"); txt(t >= FIRST[1] || t >= FIRST[2] ? "sounds" : "sound", 0, 46, 28, "#000", BODY, 650);
  g.restore();
  // needle
  const y0 = DY - R0 - 5 * DR - 34; glow(14, 0.9, () => { g.fillStyle = WHITE; g.beginPath(); g.moveTo(CX - 15, y0 - 10); g.lineTo(CX + 15, y0 - 10); g.lineTo(CX, y0 + 14); g.fill(); }); line(CX, y0 + 10, CX, DY - 118, 3, 0.55);
  // what each ring is
  TL.rings.forEach((n, r) => { const x = CX + ((r % 3) - 1) * 318, y = 1404 + Math.floor(r / 3) * 88, on = t >= FIRST[r] - 0.02, k = on ? decay(lastHit(r, t), 0.12) : 0, sc = on ? back((t - FIRST[r] + 0.02) / 0.3, 1.8) : 1;
    at(x, y, on ? 0.9 + 0.1 * sc : 1, () => { box(0, 0, 302, 72, 36, on ? 0.9 : 0.18, 0, 3); fade(on ? 1 : 0.22, () => txt(n, 0, 1, 28, WHITE, BODY, 600)); if (k > 0.02) { g.save(); g.globalCompositeOperation = "difference"; g.globalAlpha *= k; g.fillStyle = WHITE; g.beginPath(); g.roundRect(-151, -36, 302, 72, 36); g.fill(); g.restore(); } }); });
};
