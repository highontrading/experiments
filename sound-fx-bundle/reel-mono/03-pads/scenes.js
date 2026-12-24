// 03 PADS: a 3 x 4 sampler, one pad per pack. The counter adds up every pack until it reads the whole bundle.
"use strict";
const PW = 300, PH = 150, GX = 20, GY = 16, X0 = CX - PW - GX, YT = 772;
const px = (i) => X0 + (i % 3) * (PW + GX), py = (i) => YT + Math.floor(i / 3) * (PH + GY);
const HITS = Array.from({ length: 12 }, () => []);
window.setup = () => { TL.pads.forEach((_, i) => HITS[i].push(E(`p${i}`).hit)); TL.jam.forEach(([t, p]) => HITS[p].push(t)); for (const h of HITS) { h.push(E("all").hit); h.sort((a, b) => a - b); } };
const last = (i, t) => { let b = -99; for (const h of HITS[i]) if (h <= t) b = h; return t - b; };
const ICON = [
  (u) => { for (let i = 0; i < 3; i++) { const s = ((u * 2.2) + i * 0.2) % 1.4; line(-38 + i * 8, -20 + i * 20, 38 - i * 14, -20 + i * 20, 5, 1); if (u < 0.7) circle(lerp(-38, 44, clamp(s)), -20 + i * 20, 7, 0, 1); } },
  (u) => { const k = decay(u, 0.12); circle(0, 0, 15 + 7 * k, 0, 1); circle(0, 0, 28 + eOut(u / 0.4) * 8 * (u < 0.4 ? 1 : 0), 1, 0, 5); circle(0, 0, 40, 0.45, 0, 3); },
  (u) => { for (let i = 0; i < 6; i++) { const h = 10 + i * 11, k = clamp(u / 0.5 * 6 - i); box(-35 + i * 14, 32 - h * (u < 0.8 ? k : 1) / 2, 8, Math.max(3, h * (u < 0.8 ? k : 1)), 3, 0, 1); } },
  (u, t) => { const f = Math.floor(t / 0.05), on = u < 0.35; for (let i = 0; i < 5; i++) box((on ? (hash(f, i) - 0.5) * 34 : (hash(i) - 0.5) * 20), -30 + i * 15, 48 + hash(i, 3) * 24, 9, 1, 0, 1); },
  (u) => { const on = sine(u / 0.12); box(0, 0, 84, 46, 23, 1, 0, 5); circle(lerp(-19, 19, on), 0, 13, 0, 1); },
  (u) => { const n = u < 1.2 ? Math.min(4, Math.floor(u / 0.12)) : 4; for (let i = 0; i < 4; i++) box(-30 + i * 20, 0, 13, 13, 3, 1, i < n ? 1 : 0, 3); line(-34, 30, 34, 30, 5); line(-34, -30, 10, -30, 5); },
  (u) => { const s = Math.abs(Math.cos(Math.min(u, 0.8) / 0.8 * Math.PI * 2)); g.save(); g.scale(Math.max(0.1, s), 1); circle(0, 0, 36, 1, 0, 5); line(0, -16, 0, 16, 6); g.restore(); },
  (u) => { const k = decay(u, 0.3); star4(-6, 4, 36 * (1 + 0.3 * k)); star4(28, -26, 16 * (1 + 0.8 * k)); },
  (u) => { const s = 1 + 0.25 * Math.sin(u * 28) * decay(u, 0.25); g.save(); g.scale(2 - s, s); circle(0, 0, 36, 1, 0, 5); circle(-12, -8, 5, 0, 1); circle(12, -8, 5, 0, 1); g.restore(); arc(0, 2, 18, 0.3, Math.PI - 0.3, 5); },
  (u) => { box(0, 4, 82, 54, 9, 1, 0, 5); box(0, -28, 30, 12, 3, 0, 1); circle(0, 4, 16, 1, decay(u, 0.15), 5); },
  (u) => { box(0, 0, 80, 62, 9, 1, 0, 5); line(-38, -13, 38, -13, 4); const c = clamp((u - 0.05) / 0.3); poly([[-14, 9], [-4, 19], [17, -2]], u > 5 ? 1 : c, 6); },
  (u) => { const a = eOut(u / 0.5) * Math.PI / 2; g.save(); g.rotate(a); poly([[0, -34], [34, 0], [0, 34], [-34, 0]], 1, 5, 1, true); g.restore(); circle(0, 0, 9, 0, 1); },
];
const SC = window.SC = {};
SC.main = (t) => {
  let n = 0, hot = -99; TL.pads.forEach((p, i) => { const u = t - E(`p${i}`).hit; if (u >= 0) { n += p[1] * eOut(u / 0.45); hot = Math.max(hot, E(`p${i}`).hit); } });
  const s = 1 + 0.06 * decay(t - hot, 0.12) + 0.12 * decay(U("all", t), 0.2);
  at(CX, 612, s, () => { const a = `${Math.round(n)}`, w1 = measure("283", 170, HEAD, 400, 2), w2 = measure("SOUNDS", 170, HEAD, 400, 2), tot = w1 + 34 + w2; head(a, -tot / 2 + w1, 0, 170, n ? WHITE : DIM, "right", 2); head("SOUNDS", tot / 2, 0, 170, n ? GREY : DIM, "right", 2); });
  TL.pads.forEach((p, i) => {
    const x = px(i), y = py(i), on = U(`p${i}`, t) >= 0, u = last(i, t), k = on ? decay(u, t > 20 ? 0.13 : 0.35) : 0, d = on ? 1 - 0.05 * decay(u, 0.07) : 1;
    at(x, y, d, () => {
      box(0, 0, PW, PH, 26, on ? 0.9 : 0.22, 0, 3);
      fade(on ? 1 : 0.3, () => { at(-98, 0, 1, () => ICON[i](on ? u : 9, t)); txt(p[0], -44, -14, 31, WHITE, BODY, 600, "left"); txt(`${p[1]} sounds`, -44, 26, 25, GREY, BODY, 450, "left"); });
      if (k > 0.01) { g.save(); g.globalCompositeOperation = "difference"; g.globalAlpha *= k; g.fillStyle = WHITE; g.beginPath(); g.roundRect(-PW / 2, -PH / 2, PW, PH, 26); g.fill(); g.restore(); }
    });
    if (on && u < 0.5) { const q = eOut(u / 0.5); box(x, y, PW + 26 * q, PH + 26 * q, 26 + 12 * q, 0.5 * (1 - u / 0.5), 0, 2.5); }
  });
};
