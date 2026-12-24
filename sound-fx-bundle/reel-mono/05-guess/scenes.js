// 05 GUESS: a circular waveform hides behind a question mark, three options wait, the ring runs out, the drawing is revealed.
"use strict";
const QY = 792, QR = 160;
const ICON = {
  camera(k, u) { poly([[-96, -70], [96, -70], [112, 62], [-112, 62]], k, 6, 1, true); fade(k, () => { circle(0, -8, 42, 1, 0, 6); circle(0, -8, 18, 0, 1); box(70, -46, 28, 18, 4, 1, 0, 5); }); const p = eIO((u - 0.8) / 0.7); if (p > 0) { g.save(); g.beginPath(); g.rect(-120, 66, 240, 120); g.clip(); box(0, 62 - 50 + p * 100 - 6, 130, 100, 4, 1, 0.12, 5); g.restore(); } line(-84, 66, 84, 66, 7, k); },
  zipper(k, u) { const z = lerp(-96, 70, eIO((u - 0.75) / 0.7)); for (let i = 0; i < 15; i++) { const y = -104 + i * 15, op = y > z ? clamp((y - z) / 70) * 46 : 0, a = clamp(k * 15 - i); line(-4 - op, y, -20 - op, y, 6, a); line(4 + op, y + 7, 20 + op, y + 7, 6, a); } fade(k, () => { box(0, z, 34, 40, 8, 1, 1); box(0, z + 44, 16, 44, 7, 1, 0, 5); }); },
  fire(k, u, t) { const f = (s, o) => { const p = []; for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI * 2, tip = Math.pow((1 + Math.cos(a)) / 2, 2), hh = 74 * s * (1 + 0.07 * Math.sin(t * 11 + o)); p.push([Math.sin(a) * Math.pow(Math.sin(a / 2), 1.3) * 88 * s + Math.sin(t * 7 + o) * 16 * s * tip, 56 - hh - Math.cos(a) * hh]); } poly(p, k, 6, 1, true); }; f(1, 0); f(0.52, 2); line(-104, 84, 104, 62, 12, k); line(-104, 62, 104, 84, 12, k); for (let i = 0; i < 6; i++) { const q = (t * 0.7 + hash(i)) % 1; circle((hash(i, 2) - 0.5) * 130, 20 - q * 150, 4, 0, k * (1 - q)); } },
  typewriter(k, u) { const x = lerp(44, -44, eIO((u - 0.75) / 0.4)); poly([[-90, 0], [90, 0], [116, 92], [-116, 92]], k, 6, 1, true); box(x, -18, 200, 26, 8, k, 0, 6); box(x, -78, 120, 92, 4, k, 0, 5); for (let i = 0; i < 3; i++) line(x - 40, -102 + i * 20, x + 34 - i * 14, -102 + i * 20, 5, k); for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) circle(-70 + i * 28, 34 + r * 30, 8, k, 0, 4); ripple(-132, -60, u - 0.75, 10, 60, 0.6, 4); },
  cassette(k, u, t) { box(0, 0, 250, 158, 16, k, 0, 6); box(0, -10, 176, 66, 33, k, 0, 5); for (const x of [-52, 52]) { circle(x, -10, 24, k, 0, 5); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 - (u > 0.7 ? (u - 0.7) * 22 : 0); line(x + Math.cos(a) * 10, -10 + Math.sin(a) * 10, x + Math.cos(a) * 19, -10 + Math.sin(a) * 19, 5, k); } } poly([[-70, 79], [-56, 46], [56, 46], [70, 79]], k, 5); line(-92, -56, 92, -56, 5, k); },
};
const SC = window.SC = {};
SC.main = (t) => {
  const S0 = TL.step, i = clamp(Math.floor((t - 0.05 + 0.0) / S0), 0, 4), [opts, right, icon, id] = TL.rounds[i];
  const ua = U(`q${i}`, t), rv = E(`ok${i}`).hit, ur = t - rv, t0 = i * S0 + 0.05, inn = i ? sine((t - t0) / 0.3) : 1, out = i < 4 ? sine((t - t0 - S0 + 0.22) / 0.2) : 0;
  fade(inn * (1 - out), () => {
    txt(`Round ${i + 1} of 5`, CX, 545, 34, GREY, BODY, 550);
    // circular live waveform
    const n = 88, pk = P[id], play = ur < 0 ? t : t, lv = level(play);
    for (let j = 0; j < n; j++) { const a = j / n * Math.PI * 2 - Math.PI / 2, v = pk[Math.floor((j + Math.floor(t * 14)) % n * pk.length / n)] || 0, h = 6 + (10 + 62 * v) * clamp(lv * 1.4), r = QR + 14; line(CX + Math.cos(a) * r, QY + Math.sin(a) * r, CX + Math.cos(a) * (r + Math.min(h, 40)), QY + Math.sin(a) * (r + Math.min(h, 40)), 5, 0.4 + 0.6 * clamp(lv * 2)); }
    circle(CX, QY, QR, ur >= 0 ? 1 : 0.25, 0, 4);
    const cd = clamp((ua - 0.2) / (rv - E(`q${i}`).hit - 0.2)); if (ur < 0) arc(CX, QY, QR, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * (1 - cd), 8);
    const near = [0, 1, 2].map((k) => E(`tick${i}${k}`).hit).filter((x) => x <= t), left = 3 - near.length;
    if (ur < 0) { const pul = near.length ? decay(t - near[near.length - 1], 0.12) : 0; at(CX, QY, 1 + 0.25 * pul + 0.12 * lv, () => head(near.length ? String(left + 1) : "?", 0, 0, 250)); }
    else { fade(decay(ur, 0.1), () => circle(CX, QY, QR, 0, 1)); at(CX, QY, 1, () => ICON[icon](eOut(ur / 0.6), ur, t)); for (let q = 0; q < 2; q++) ripple(CX, QY, ur - q * 0.12, QR, QR + 80, 0.6, 4); }
    opts.forEach((o, k) => {
      const y = 1062 + k * 112, a = back((t - t0 - 0.12 - k * 0.09) / 0.35, 1.2), ok = k === right && ur >= 0, no = k !== right && ur >= 0;
      fade(no ? lerp(1, 0.25, sine(ur / 0.2)) : 1, () => at(CX, y, (i || t > 0.05 ? a : 1) * (ok ? 1 + 0.05 * decay(ur, 0.15) : 1), () => {
        const f = ok ? sine(ur / 0.12) : 0, c = f > 0.5 ? "#000" : WHITE;
        box(0, 0, 780, 94, 47, 1, f, 3.5); g.fillStyle = c; g.beginPath(); g.arc(-340, 0, 28, 0, 7); g.fill(); txt("ABC"[k], -340, 2, 32, f > 0.5 ? WHITE : "#000", BODY, 700); txt(o, -286, 2, 42, c, BODY, 550, "left");
        if (ok) { g.save(); g.strokeStyle = "#000"; g.lineWidth = 9; g.lineCap = g.lineJoin = "round"; g.beginPath(); g.moveTo(312, 2); g.lineTo(328, 19); g.lineTo(356, -17); g.stroke(); g.restore(); }
      }));
    });
  });
};
