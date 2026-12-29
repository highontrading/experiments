// 02: three identical whooshes -> everyone hears it -> 21 / 22 / 20 -> a wall of the other 220 -> search, click, drop.
"use strict";
const SC = window.SC = {};
const FILES = ["whoosh.wav", "whoosh_final.wav", "whoosh_final_2.wav"];
function chip(i, x, y, s, r, hot) { at(x, y, s, () => { card(0, 0, 860, 164, 46, hot > 0 ? rgb(mix([255, 255, 255], mix(ACC, [255, 255, 255], 0.72), hot)) : "#fff"); rr(-352, 0, 104, 104, 30); g.fillStyle = acc(0); g.fill(); g.beginPath(); g.moveTo(-368, -24); g.lineTo(-368, 24); g.lineTo(-328, 0); g.closePath(); g.fillStyle = "#fff"; g.fill(); txt(FILES[i], -276, 2, 47, rgb(INK), { align: "left" }); wave("whoosh-air-whoosh-02", 206, 0, 180, 84, 19, acc(0.1)); }, r); }
SC.nobrand = (t) => t > T(21) + 0.25 && t < T(25) - 0.05;
SC.main = (t) => {
  if (t < T(1) - 0.04) return shrink("Editors!", t, T(0) - 0.03, T(1) - 0.05, 260, { w: 660 });
  if (t < T(11) - 0.06) {
    const f = t - T(7) + 0.1, o = eIn(f / 0.3);
    if (f < 0.8) { fade(1 - o, () => at(0, -200 * o, 1, () => { phrase(1, 2, CX, 400, 146, t); phrase(3, 5, CX, 556, 146, t); }));
      [0, 1, 2].forEach((i) => { const u = t - E(`c${i}`).hit + 0.16, k = spring(u, 1.7, 7.5); if (u <= 0) return; const fall = Math.max(0, f - i * 0.04); at(0, 1700 * fall * fall * 2.2, 1, () => chip(i, CX + (i % 2 ? 1 : -1) * 900 * (1 - k), 800 + i * 194, 1, (i % 2 ? 0.06 : -0.06) * (1 - k) + (i - 1) * 0.7 * fall, decay(u - 0.16, 0.25))); });
      fade((1 - o), () => phrase(6, 6, CX, 1400, 150, t)); }
    if (f > 0) { const u = t - T(9), x = eIn((t - T(11) + 0.26) / 0.2);
      if (u > -0.1) for (let i = 0; i < 6; i++) { const z = u + 0.1 - i * 0.16; if (z > 0 && z < 1.3) ring(CX, 960, 120 + eOut(z / 1.3) * 760, acc(0.35, 0.75 * (1 - z / 1.3) * (1 - x)), 9); }
      at(CX, 900, (1 + 0.05 * f) * (1 + 0.5 * x), () => fade(1 - x, () => { phrase(7, 8, 0, -84, 150, t); phrase(9, 10, 0, 84, 150, t); })); }
    return;
  }
  if (t < T(20) - 0.05) {                                              // 21 whooshes, 22 impacts, 20 risers
    const K = [T(14) - 0.1, T(16) - 0.1, T(18) - 0.1]; let pos = -1; K.forEach((k) => { pos += eIO(clamp((t - k + 0.06) / 0.34)); });
    const out_ = eIn((t - T(20) + 0.24) / 0.18);
    const page = (k, fn) => { const x = (k - pos) * 1180; if (Math.abs(x) < 1300) { g.save(); g.translate(x, 0); fn(t - K[k]); g.restore(); } };
    page(-1, () => { phrase(11, 13, CX, CY, 170, t); });
    const num = (n, name, u, o = {}) => { txt(String(Math.round(n * eOut(u / 0.42))), CX, 800, 560, acc(0), { w: 700 }); word(name, CX - wid(name, 158) / 2, 1160, 158, t - o.t + 0.05); };
    at(CX, CY, 1 + 0.35 * out_, () => fade(1 - out_, () => { g.translate(-CX, -CY);
      page(0, (u) => { for (let i = 0; i < 16; i++) { const p = ((u * (1.5 + hash(i)) + hash(i, 2)) % 1.3) - 0.2; line([[lerp(1200, -400, p), 460 + i * 58], [lerp(1200, -400, p) + 190 + hash(i, 3) * 170, 460 + i * 58]], acc(0.6, 0.7 * Math.sin(Math.PI * clamp(p))), 8); } num(21, "whooshes", u, { t: T(15) }); });
      page(1, (u) => { const h = t - E("p1").hit, s = decay(h, 0.16) * 24; for (let i = 0; i < 3; i++) { const z = h - i * 0.1; if (z > 0 && z < 0.9) ring(CX, 830, 220 + eOut(z / 0.9) * 700, acc(0.3, 0.9 * (1 - z / 0.9)), 14 - i * 3); } at(Math.sin(t * 99) * s, Math.cos(t * 83) * s, 1, () => { at(CX, 830, lerp(1.7, 1, eOut((u + 0.02) / 0.2)), () => { g.translate(-CX, -830); num(22, "", 9, { t: 99 }); }); word("impacts", CX - wid("impacts", 158) / 2, 1160, 158, t - T(17) + 0.05); }); });
      page(2, (u) => { const r = clamp((t - T(18) + 0.05) / 0.9); for (let i = 0; i < 15; i++) { const h = Math.pow((i + 1) / 15, 1.8) * 1150 * eOut(clamp(r * 1.5 - i * 0.033)); g.fillStyle = acc(0.78 - i * 0.022); g.beginPath(); g.roundRect(24 + i * 70, 1530 - h, 52, Math.max(8, h), 26); g.fill(); } at(0, -40 * r, 1, () => num(20, "risers", u, { t: T(19) })); });
    })); return;
  }
  if (t < T(25) - 0.06) {                                              // the other 220
    const o = eIO((t - T(25) + 0.36) / 0.3), z = lerp(1.18, 1, eOut((t - T(21) + 0.1) / 1.0)) * (1 - 0.4 * o), n = 220;
    at(CX, 960, z, () => fade(1 - o, () => { for (let i = 0; i < n; i++) { const c = i % 11, r = Math.floor(i / 11), x = (c - 5) * 100, y = (r - 9.5) * 100, d = Math.hypot(x, y), u = t - T(21) + 0.12 - d / 2600; if (u <= 0) continue; const k = back(u / 0.32, 1.8), p = Math.max(0, Math.sin((t - T(21)) * 5 - d / 130)); at(x, y, k, () => { rr(0, 0, 88, 88, 24); g.fillStyle = acc(0.9 - 0.3 * p); g.fill(); wave(TL.rest[i], -30, 0, 60, 50, 8, acc(0.25)); }); } }));
    const u = t - T(21) + 0.08; if (u < 0) return phrase(20, 20, CX, 960, 190, t);
    const k = back(u / 0.34, 1.5) * (1 - o); at(CX, 960, k, () => { card(0, 0, 790, 440, 110, "#fff", 2); txt("+" + Math.round(220 * eOut(u / 0.7)), 0, -48, 280, acc(0), { w: 700 }); word("more", -wid("more", 130) / 2, 132, 130, t - T(24) + 0.05); }); return;
  }
  if (t < T(32) - 0.05) {                                              // search it, click it, drop it in
    bg(FOG); const D = E("drop").hit, B = E("boom").hit, b = t - B, pan = eIO((t - T(29) + 0.08) / 0.42), sh = decay(b, 0.16) * 24, o = eIn((t - T(32) + 0.24) / 0.2), inn = eOut((t - T(25) + 0.1) / 0.3);
    at(CX + Math.sin(t * 91) * sh, CY + Math.cos(t * 84) * sh, 1 - 0.3 * o, () => fade((1 - o) * inn, () => { g.translate(-CX, -CY);
      const heads = [[25, 26, T(25), T(27) - 0.05], [27, 28, T(27), T(29) - 0.05], [29, 31, T(29), 99]]; heads.forEach(([i, j, a, e]) => { const x = eIn((t - e + 0.12) / 0.14); if (t > a - 0.1 && t < e + 0.03) fade(1 - x, () => at(0, -70 * x, 1, () => phrase(i, j, CX, 420, 190, t))); });
      g.save(); g.translate(-1180 * pan, 0); const cam = 1 + 0.12 * eIO((t - T(25)) / 1.6); at(CX, 900, cam, () => { g.translate(-CX, -900);
        card(CX, 700, 860, 176, 88); glass(212, 702, 78, "rgba(20,20,40,0.55)", 9); const n = clamp(Math.floor((t - T(25) - 0.1) / 0.1), 0, 4), q = "boom".slice(0, n), w = txt(q, 290, 704, 92, rgb(INK), { align: "left", w: 580 }); if (t < T(27)) { g.fillStyle = acc(0); g.fillRect(290 + (n ? w + 6 : 0), 660, 7, 88); } fade(sine((t - T(26) - 0.12) / 0.15), () => txt("3 results", 900, 704, 44, "rgba(20,20,40,0.42)", { align: "right", w: 500 }));
        const r = t - T(26) - 0.1, hot = sine((t - T(27) - 0.05) / 0.1); if (r > 0) { const H = 480 * eOut(r / 0.3); card(CX, 820 + H / 2, 860, H, 70); g.save(); rr(CX, 820 + H / 2, 860, H, 70); g.clip(); ["01", "02", "03"].forEach((s, i) => { const y = 910 + i * 146, u = r - 0.06 - i * 0.05, a = sine(u / 0.15); if (i === 0 && t > T(29)) return; fade(a, () => { if (i === 0 && hot > 0) { rr(CX, y, 820, 132, 44); g.fillStyle = acc(0.72, hot); g.fill(); } boomRow(CX, y + 30 * (1 - a), s, 820); }); }); g.restore(); }
      });
      const h = eIO((t - T(26) + 0.1) / 0.5); if (h > 0 && t < T(29)) hand(lerp(1000, 720, h), lerp(1700, 950, h), 1.3, Math.max(0, 1 - Math.abs(t - T(27) - 0.06) / 0.08), false, lerp(0.3, -0.05, h));
      g.restore();
      // the edit it lands in
      g.save(); g.translate(1180 * (1 - pan), 0); const Y = 1000; card(CX, Y, 900, 860, 84); g.save(); rr(CX, Y - 130, 840, 520, 58); g.clip(); at(CX, Y - 130, 1.2 + (b > 0 ? 0.12 * decay(b, 0.3) : 0), () => (b > 0 ? SCENE.night(t) : SCENE.dusk(t))); if (b > 0) { fade(decay(b, 0.12), () => { g.fillStyle = "#fff"; g.fillRect(0, 400, 1080, 1000); }); g.fillStyle = rgb(mix(ACC, INK, 0.85), 0.5); g.fillRect(0, 400, 1080, 1000); at(CX, Y - 130, lerp(1.6, 1, eOut(b / 0.22)), () => txt("NIGHT ONE", 0, 0, 140, "#fff", { w: 740 })); } g.restore();
      if (b < 0) { g.save(); g.setLineDash([18, 15]); rr(CX, Y + 280, 830, 150, 36); g.strokeStyle = "rgba(20,20,40,0.2)"; g.lineWidth = 4; g.stroke(); g.restore(); } else at(CX, Y + 280, back(clamp(b / 0.25 + 0.6), 1.4), () => { rr(0, 0, 830, 150, 36); g.fillStyle = acc(0); g.fill(); wave("impact-cinematic-boom-03", -380, 0, 760, 116, 66, "#fff", b / 1.6, 0.45); });
      floodPixels(CX, Y, 900, 860, 84, b, CX, Y + 280, 0.75); g.restore();
      if (t > T(29) - 0.08 && b < 0.02) { const d = eIO((t - T(29) + 0.02) / (B - T(29) - 0.03)), y = lerp(918, 1280, d) - 130 * Math.sin(Math.PI * d); at(CX, y, 1, () => { card(0, 0, 830, 142, 42, acc(0.72), 1.8); boomRow(0, 0, "01", 820); hand(200, 40, 1.3, 0.7, true); }, -0.07 * Math.sin(Math.PI * d)); } else if (b >= 0) hand(740 + 240 * eOut(b / 0.6), 1320 + 460 * eIn(b / 0.6), 1.3, 0, true);
      burst(CX, Y + 280, b, acc(0.2), 20, 420, 560, 0.45, 9);
    })); return;
  }
  cta(t, 32, 35, 36);
};
function boomRow(x, y, n, w) { rr(x - w / 2 + 70, y, 88, 88, 26); g.fillStyle = acc(0); g.fill(); g.beginPath(); g.moveTo(x - w / 2 + 57, y - 20); g.lineTo(x - w / 2 + 57, y + 20); g.lineTo(x - w / 2 + 90, y); g.closePath(); g.fillStyle = "#fff"; g.fill(); txt(`Cinematic Boom ${n}`, x - w / 2 + 138, y + 2, 50, rgb(INK), { align: "left" }); wave(`impact-cinematic-boom-${n}`, x + w / 2 - 222, y, 190, 80, 18, acc(0.1)); }
