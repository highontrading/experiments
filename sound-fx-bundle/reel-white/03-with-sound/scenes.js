// 03: button, title, logo: each shown silent and flat, then again with sound, colour and life.
"use strict";
const SC = window.SC = {};
const swap = (t, a) => eIO((t - a + 0.2) / 0.36);              // 0 -> 1 across a whip to the next page
// "This is a x." silent, then "This is a x, / with sound." with the speaker switched on
function caption(t, i, j, k, l, m, y, ink = INK) {           // silent words i..j, loud words k..l, "with sound" m,m+1
  const o = eIn((t - T(k) + 0.2) / 0.18); if (t < T(k)) fade(1 - o, () => at(0, -80 * o, 1, () => phrase(i, j, CX, y, 122, t, { ink })));
  if (t > T(k) - 0.1) { phrase(k, l, CX, y - 26, 122, t, { ink }); const u = t - T(m) + 0.06; if (u > 0) at(CX, y + 128, back(u / 0.3, 1.8), () => { card(0, 0, 680, 146, 73, ink === INK ? acc(0) : "#fff", 1.2); const c = ink === INK ? "#fff" : acc(0); speaker(-256, 0, 0.86, c, clamp((t - T(m + 1) + 0.05) / 0.2)); txt("with sound", 50, 4, 88, c, { w: 620 }); }); }
}
SC.dark = (t) => (t > TL.at[2] + 0.1 && t < T(20) - 0.05) || (t > TL.at[3] + 0.12 && t < T(31) - 0.05);
SC.main = (t) => {
  const [p0, p1, tt, lg] = TL.at, s1 = swap(t, T(10) - 0.02), s2 = swap(t, T(20) - 0.02), s3 = swap(t, T(31) - 0.02);
  const page = (k, fn) => { const x = (k - s1 - s2 - s3) * 1240; if (Math.abs(x) < 1240) { g.save(); g.translate(x, 0); fn(); g.restore(); } };
  if (t < T(31) + 0.2) {
    page(0, () => {                                                    // the button
      caption(t, 0, 3, 4, 7, 8, 520);
      const u0 = t - p0, u1 = t - p1, loud = sine((t - T(9)) / 0.25), dn = Math.max(decay(Math.abs(u0), 0.05), decay(Math.abs(u1), 0.05)), Y = 1060, done = u1 > 0;
      if (done) { for (let i = 0; i < 4; i++) { const z = u1 - i * 0.09; if (z > 0 && z < 0.8) { const q = eOut(z / 0.8); rr(CX, Y, 720 + 420 * q, 220 + 420 * q, 320); g.strokeStyle = acc(0.25, 0.8 * (1 - z / 0.8)); g.lineWidth = 12 - i * 2; g.stroke(); } } for (let i = 0; i < 26; i++) { const a = hash(i) * 6.283, v = 520 + hash(i, 2) * 620, z = Math.min(u1, 1.2), x = CX + Math.cos(a) * v * z * (1 - z * 0.3), y = Y + Math.sin(a) * v * z * 0.8 - 160 * z + 620 * z * z; fade(1 - clamp((u1 - 0.5) / 0.6), () => at(x, y, 1, () => { rr(0, 0, 26, 14 + 12 * hash(i, 4), 6); g.fillStyle = i % 3 ? acc(0.15 + 0.5 * hash(i, 5)) : rgb(INK); g.fill(); }, a + u1 * 7)); } }
      const sq = done ? 0.16 * Math.sin(u1 * 26) * decay(u1, 0.16) : 0;
      at(CX, Y, (1 - 0.07 * dn) * (1 + sq), () => { const c = mix([222, 222, 230], ACC, loud); card(0, 0, 700, 206, 103, rgb(c), 0.4 + loud); const ok = clamp((u1 - 0.05) / 0.18); const col = rgb(mix([120, 120, 134], [255, 255, 255], loud)); fade(1 - ok, () => txt("Subscribe", 0, 4, 104, col, { w: 620 })); if (ok > 0) fade(ok, () => { txt("Subscribed", -44, 4, 96, "#fff", { w: 620 }); line([[226, 4], [250, 28], [294, -26]], "#fff", 14, clamp((u1 - 0.12) / 0.2)); }); }, 0, (1 - 0.07 * dn) * (1 - sq));
      const h = eIO((t - 0.35) / 0.75), aw = eIO((t - p1 - 0.12) / 0.5); hand(lerp(1020, 800, h) + 130 * aw, lerp(1720, 1150, h) + 170 * aw, 1.45, Math.max(0, dn), false, lerp(0.3, -0.06, h));
    });
    page(1, () => {                                                    // the title
      const u = t - tt, sh = decay(u, 0.2) * 30; if (u > 0) { g.fillStyle = acc(0); if (u < 0.14) { g.beginPath(); g.arc(CX, 1080, eOut(u / 0.14) * 1300, 0, 7); g.fill(); } else g.fillRect(-90, -60, 1330, 2040); }
      at(Math.sin(t * 93) * sh, Math.cos(t * 81) * sh, 1, () => { caption(t, 10, 13, 14, 17, 18, 520, u > 0.02 ? [255, 255, 255] : INK);
        const a = sine((t - T(13)) / 0.6) * (1 - sine((t - T(17)) / 0.2)); fade(a * 0.5, () => txt("Chapter One", CX, 1060, 110, rgb(INK), { w: 460 }));
        const pre = t - T(18); if (pre > 0 && u < 0) for (let i = 0; i < 34; i++) { const q = hash(i) * 6.283, d = 760 - ((pre * 900 + hash(i, 2) * 600) % 560); line([[CX + Math.cos(q) * d, 1060 + Math.sin(q) * d * 0.7], [CX + Math.cos(q) * (d + 70), 1060 + Math.sin(q) * (d + 70) * 0.7]], acc(0.35, 0.6 * clamp(pre)), 7); }
        if (u > 0) { for (let i = 0; i < 4; i++) { const z = u - i * 0.12; if (z > 0 && z < 1) ring(CX, 1080, 260 + eOut(z) * 760, `rgba(255,255,255,${0.7 * (1 - z)})`, 16 - i * 3); } at(CX, 1080, lerp(2.1, 1, eOut(u / 0.16)) * (1 + 0.04 * clamp(u / 1.3)), () => { txt("CHAPTER", 0, -96, 206, "#fff", { w: 800 }); txt("ONE", 0, 108, 280, "#fff", { w: 800 }); }); } });
    });
    page(2, () => {                                                    // the logo
      const u = t - lg, F0 = t - lg - 0.1; if (F0 > 0) { const gr = g.createRadialGradient(CX, 1060, 40, CX, 1060, 1250); gr.addColorStop(0, acc(0.22)); gr.addColorStop(1, acc(0)); g.fillStyle = gr; if (F0 < 0.45) { g.beginPath(); g.arc(CX, 1060, eOut(F0 / 0.45) * 1300, 0, 7); g.fill(); } else g.fillRect(-90, -60, 1330, 2040); }
      caption(t, 20, 23, 24, 28, 29, 520, F0 > 0.02 ? [255, 255, 255] : INK);
      const mark = (c, k, spin) => { for (let i = 0; i < 4; i++) at(0, 0, 1, () => { rr(0, -100, 118, 190, 59); g.fillStyle = c; g.globalAlpha *= 0.86; g.fill(); }, spin + Math.PI / 4 + (i / 4) * Math.PI * 2 * k); };
      const a = sine((t - T(23)) / 0.5) * (1 - sine((t - T(28)) / 0.2)); fade(a * 0.45, () => at(CX, 1000, 0.8, () => { mark("#777785", 1, 0); }));  fade(a * 0.5, () => txt("nova", CX, 1300, 130, "#55555f", { w: 500 }));
      const pre = clamp((t - T(29)) / (lg - T(29))); if (t > T(29) && u < 0) for (let i = 0; i < 80; i++) { const q = hash(i) * 6.283 + pre * 2.4, d = lerp(300 + 420 * hash(i, 2), 10, Math.pow(pre, 1.6)); dot(CX + Math.cos(q) * d, 1010 + Math.sin(q) * d, 6 + 8 * hash(i, 3), acc(0.3, 0.3 + 0.7 * pre)); }
      if (u > 0) { for (let i = 0; i < 4; i++) { const z = u - i * 0.16; if (z > 0 && z < 1.3) ring(CX, 1000, 200 + eOut(z / 1.3) * 760, `rgba(255,255,255,${0.6 * (1 - z / 1.3)})`, 9); } const k = spring(u, 1.3, 5); at(CX, 1000, k, () => mark("#fff", 1, 2.4 * (1 - eOut(u / 0.9)))); const s = t - lg - 0.5; if (s > 0 && s < 0.7) { g.save(); rr(CX, 1300, 700, 260, 10); g.clip(); g.restore(); }
        [["n", 0], ["o", 1], ["v", 2], ["a", 3]].reduce((x, [c, i]) => { word(c, x, 1320, 200, u - 0.18 - i * 0.07, { color: "#fff", w: 600, rise: 90 }); return x + wid(c, 200, { w: 600 }) - 4; }, CX - wid("nova", 200, { w: 600 }) / 2 + 4);
        for (let i = 0; i < 9; i++) { const z = u - 0.5 - i * 0.07, a = Math.sin(Math.PI * clamp(z / 0.7)); if (a > 0) at(CX + (hash(i) - 0.5) * 860, 1040 + (hash(i, 2) - 0.5) * 700, a * (0.5 + hash(i, 3)), () => { g.fillStyle = "#fff"; g.beginPath(); for (let q = 0; q < 8; q++) { const r = q % 2 ? 9 : 46, b = q / 8 * 6.283; q ? g.lineTo(Math.cos(b) * r, Math.sin(b) * r) : g.moveTo(r, 0); } g.fill(); }); } }
    });
    page(3, () => people(t)); return;
  }
  if (t < T(40) - 0.04) {
    const o = eIO((t - T(36) + 0.14) / 0.34), x = eIn((t - T(40) + 0.24) / 0.2); if (o < 1) fade(1 - o, () => at(0, -420 * o, 1, () => people(t)));
    if (o > 0) at(CX, CY, 1 - 0.25 * x, () => fade(o * (1 - x), () => { g.translate(-CX, -CY); phrase(36, 37, CX, 440, 146, t); phrase(38, 39, CX, 604, 146, t); const y = 1100 + 380 * (1 - spring(t - T(36) + 0.14, 1.5, 6.5)); card(CX, y, 900, 640, 76); g.save(); rr(CX, y - 46, 852, 500, 54); g.clip(); at(CX, y - 46, 1.05, () => SCENE.dusk(t * 3)); g.restore();
      const p = lerp(0.16, 0.985, clamp((t - T(36)) / (T(40) - T(36) - 0.1))); rr(CX, y + 256, 800, 22, 11); g.fillStyle = "rgba(20,20,40,0.1)"; g.fill(); g.save(); g.beginPath(); g.roundRect(CX - 400, y + 245, 800 * p, 22, 11); g.fillStyle = acc(0); g.fill(); g.restore(); dot(CX - 400 + 800 * p, y + 256, 24, acc(0)); })); return;
  }
  if (t < T(46) - 0.08) {                                              // 283 sounds fall into one pack
    const u = t - T(40) + 0.05, L = t - T(45), suck = clamp((t - T(43) - 0.2) / (T(45) - T(43) - 0.2)), Y = 1090, o = eIn((t - T(46) + 0.24) / 0.18);
    at(CX, CY, 1 - 0.3 * o, () => fade(1 - o, () => { g.translate(-CX, -CY);
      for (let i = 0; i < 283; i++) { const a = i * 2.399963, d = 34 * Math.sqrt(i + 6), k = back((u - i * 0.0022) / 0.3, 1.6), q = eIn(clamp(suck * 1.35 - (1 - i / 283) * 0.3)); if (k <= 0 || q >= 1) continue; const rr_ = d * (1 - q), an = a + q * 2.2 + t * 0.12; at(CX + Math.cos(an) * rr_, Y + Math.sin(an) * rr_, k * lerp(1, 0.25, q), () => { rr(0, 0, 50, 50, 15); g.fillStyle = acc(0.12 + 0.62 * hash(i)); g.fill(); g.fillStyle = "#fff"; for (let b = 0; b < 4; b++) { const h = 8 + 26 * (P[TL.ids[i]][b * 9 + 4] || 0.2); g.fillRect(-15 + b * 8, -h / 2, 5, h); } }); }
      const f = eIO((t - T(44) + 0.05) / 0.3), wn = wid("283", 210, { w: 680 }), ws = wid("sounds", 146), x = CX - (wn + 36 + ws) / 2; fade(1 - f, () => at(0, -120 * f, 1, () => { txt(String(Math.round(283 * eOut(u / 0.9))), x + wn, 420, 210, acc(0), { align: "right", w: 680 }); fade(sine((t - T(43) + 0.05) / 0.12), () => txt("sounds.", x + wn + 36, 438, 146, rgb(INK), { align: "left" })); }));
      phrase(44, 45, CX, 420, 200, t);
      if (L > -0.12) { const k = back((L + 0.12) / 0.34, 2); at(CX, Y, k * (1 + 0.05 * decay(L, 0.1)), () => { folder(0, 0, 6.2); txt("SOUND FX", 0, 66, 92, "#fff", { w: 720 }); }); burst(CX, Y, L, acc(0.2), 22, 330, 470, 0.45, 10); }
    })); return;
  }
  cta(t, -1, -1, 46);
};
function people(t) { phrase(31, 31, CX, 640, 176, t); const d = sine((t - T(33) - 0.1) / 0.5); phrase(32, 33, CX, 850, 176, t, t > T(33) + 0.1 ? { color: rgb(mix(INK, [205, 205, 216], d)) } : {}); phrase(34, 35, CX, 1060, 176, t); }
