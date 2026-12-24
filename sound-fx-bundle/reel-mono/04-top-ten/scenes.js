// 04 TOP 10: a giant numeral counts down, the use-case word performs the effect, the sound's waveform fills the width.
"use strict";
const WY = 882;
const ACT = [
  (w, u, s) => { const k = back(u / 0.24, 2.6); if (u >= 0) at(CX, WY, k, () => { box(0, 0, measure(w, s, HEAD, 400, 3) + 110, s * 1.15, 40, 0, 1); head(w, 0, 0, s, "#000"); }); },
  (w, u, s) => { at(CX, WY, u >= 0 ? 1 : 1 + u * 0.1, () => { fade(u >= 0 ? 1 : 0.4, () => head(w, u < 0 ? Math.sin(u * 30) * 16 : 0, 0, s)); const k = u >= 0 ? eOut(u / 0.25) : 0, bw = lerp(1080, 960, k), bh = lerp(420, 250, k); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) poly([[a * bw / 2, b * (bh / 2 - 50)], [a * bw / 2, b * bh / 2], [a * (bw / 2 - 50), b * bh / 2]], 1, 6, k); fade(decay(u, 0.08), () => { g.fillStyle = WHITE; g.fillRect(-540, -210, 1080, 420); }); }); },
  (w, u, s) => { const [a, b] = w.split(" "), wa = measure(a + " ", s, HEAD, 400, 3), x0 = CX - measure(w, s, HEAD, 400, 3) / 2, k = u >= 0 ? eOut(u / 0.16) : 0; if (u < 0) return; const x = lerp(-900, 0, k); head(a, x0 + x, WY, s, WHITE, "left"); head(b, x0 + wa - x, WY, s, WHITE, "left"); if (k < 1) for (let i = 0; i < 9; i++) line(0, WY - 90 + i * 22, W, WY - 90 + i * 22, 3, 0.6 * (1 - k) * hash(i)); },
  (w, u, s, i, t) => { const n = typed(`a${i}`, t, w.length), x0 = CX - measure(w, s, HEAD, 400, 3) / 2, c = w.slice(0, n); head(c, x0, WY, s, WHITE, "left"); if (Math.floor(t * 3) % 2 === 0 || u < 1.3) { g.fillStyle = WHITE; g.fillRect(x0 + (n ? measure(c, s, HEAD, 400, 3) : 0) + 8, WY - s * 0.38, 9, s * 0.76); } },
  (w, u, s) => { if (u < 0) return; const k = sine(u / 0.18), ww = measure(w, s, HEAD, 400, 3); fade(k, () => head(w, CX, WY - 10, s)); line(CX - ww / 2, WY + s * 0.52, CX - ww / 2 + ww * eOut((u - 0.05) / 0.5), WY + s * 0.52, 12); star4(CX + ww / 2 + 16, WY - s * 0.45, 40, Math.sin(Math.PI * clamp(u / 1.1))); },
  (w, u, s, i, t) => { const on = u >= 0 && u < 0.6, f = Math.floor(t / 0.05); if (u < 0) return; if (!on) return head(w, CX, WY, s); for (let r = 0; r < 8; r++) { const h = s / 7, y = WY - s / 2 + (r - 0.5) * h; g.save(); g.beginPath(); g.rect(0, y, W, h); g.clip(); head(w, CX + (hash(f, r) - 0.5) * 190, WY, s); g.restore(); if (hash(f, r + 9) > 0.7) { g.fillStyle = WHITE; g.fillRect(hash(f, r) * 800, y, 220, 6); } } },
  (w, u, s) => { if (u < 0) return; for (let i = 0; i < 3; i++) ripple(CX, WY, u - i * 0.1, 80, 560, 1.0, 4); at(CX, WY, lerp(1.35, 1, eOut(u / 0.4)), () => glow(60 * decay(u, 0.5), 0.9, () => head(w, 0, 0, s))); for (let i = 0; i < 6; i++) star4(CX + (hash(i) - 0.5) * 900, WY + (hash(i, 2) - 0.5) * 330, 12 + 22 * hash(i, 3), Math.sin(Math.PI * clamp((u - 0.1 - i * 0.07) / 0.7))); },
  (w, u, s) => { const p = clamp(u / 1.33), q = Math.pow(p, 2.2); at(CX + (u < 1.35 ? (hash(Math.floor(u * 40)) - 0.5) * 16 * q : 0), WY, u < 1.35 ? lerp(0.35, 1.08, q) : lerp(1.08, 1, eOut((u - 1.35) / 0.25)), () => { fade(u < 0 ? 0 : 0.35 + 0.65 * q, () => head(w, 0, 0, s)); }); if (u > 0 && u < 1.35) for (let i = 0; i < 26; i++) { const a = hash(i) * 6.28, d = 620 - ((u * (0.5 + p) * 900 + hash(i, 2) * 500) % 520); line(CX + Math.cos(a) * d, WY + Math.sin(a) * d * 0.45, CX + Math.cos(a) * (d + 50), WY + Math.sin(a) * (d + 50) * 0.45, 3, 0.7 * p); } if (u > 1.35) burst(CX, WY, u - 1.35, 26, 300, 520, 0.5, 5); },
  (w, u, s) => { if (u < 0) return; const [a, b] = w.split(" "), k = eIO(u / 0.5), sh = decay(u - 0.45, 0.2) * (u > 0.45 ? 14 : 0); at(CX + Math.sin(u * 80) * sh, WY + Math.cos(u * 90) * sh, lerp(2.4, 1, k), () => fade(k, () => { head(a, 0, -92, 200); head(b, 0, 92, 200); })); },
  (w, u, s) => { const h = u - 0.95; if (u < 0) return; if (h < 0) { const k = clamp(u / 0.95); for (let i = 0; i < 18; i++) line(lerp(-700, 900, k) + hash(i) * 500, WY - 170 + i * 20, lerp(-700, 900, k) + hash(i) * 500 + 260, WY - 170 + i * 20, 4, 0.55); return; } const sh = decay(h, 0.12) * 18; at(CX + Math.sin(h * 90) * sh, WY, lerp(1.3, 1, eOut(h / 0.16)), () => { box(0, 0, 940, 270, 10, 1, 0, 6); box(0, 0, 900, 230, 4, 0.5, 0, 3); head(w, 0, 0, s); }); fade(decay(h, 0.07), () => { g.fillStyle = WHITE; g.fillRect(0, WY - 210, W, 420); }); },
];
const SC = window.SC = {};
SC.main = (t) => {
  const S0 = TL.step, i = clamp(Math.floor((t - 0.12) / S0), 0, 9), t0 = 0.12 + i * S0, [use, id, again] = TL.items[i];
  const ua = U(`a${i}`, t), ub = again ? U(`b${i}`, t) : -1, u = ub >= -0.06 ? (ub >= 0 ? ub : -0.06) : ua, out = i === 9 ? 0 : sine((t - t0 - S0 + 0.2) / 0.18);
  const kn = i === 0 ? 1 : eOut((t - t0) / 0.3), size = fit(use, 880, 230);
  // the numeral: huge outline behind, then parked top left
  const num = String(10 - i), park = eIO((t - t0 - 0.28) / 0.34);
  fade((1 - out) * (i === 0 ? 1 : clamp((t - t0) / 0.08)), () => {
    at(lerp(CX, 138, park), lerp(890, 618, park), lerp(lerp(1.35, 1, kn), 0.25, park), () => head(num, 0, 0, 640, WHITE, "center", 0));
    fade(sine((t - t0 - 0.6) / 0.2), () => txt("use it for", 226, 620, 40, GREY, BODY, 500, "left"));
  });
  g.save(); g.beginPath(); g.rect(0, WY - 186, W, 372); g.clip();
  if (t > t0 + 0.6) fade(1 - out, () => ACT[i](use, u, size, i, t)); g.restore();
  // waveform across the full width with a playhead
  const e = ub >= 0 ? E(`b${i}`) : E(`a${i}`), p = clamp((t - e.start) / e.len), y = 1200;
  fade(sine((t - t0 - 0.3) / 0.25) * (1 - out), () => {
    wave(id, 80, y, 920, 210 * lerp(0.4, 1, sine((t - t0 - 0.3) / 0.35)), ua < 0 ? 0 : p, { n: 72, off: 0.24 });
    if (ua >= 0 && p < 1) glow(18, 0.8, () => { g.fillStyle = WHITE; g.fillRect(80 + 920 * p - 2, y - 130, 4, 260); });
  });
  for (let k = 0; k < 10; k++) box(CX - 9 * 46 + k * 92, 1344, 76, 6, 3, 0, k < i ? 0.9 : k === i ? lerp(0.25, 1, (t - t0) / S0) : 0.2);
};
