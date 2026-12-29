// 01: words -> a dead audio line -> a muted speaker -> the pack -> one sound dragged onto the cut -> it lands.
"use strict";
const SC = window.SC = {};
const SKY = () => mix(ACC, [255, 255, 255], 0.55);
function packRow(x, y, w, h, i, o = {}) { const [n, c] = TL.packs[i], s = h / 118; if (o.hot) { rr(x, y, w, h, 26 * s); g.fillStyle = o.hot; g.fill(); } folder(x - w / 2 + 74 * s, y, 0.86 * s); txt(n, x - w / 2 + 140 * s, y + 2, 54 * s, rgb(INK), { align: "left" }); txt(`${c}`, x + w / 2 - 44 * s, y + 2, 46 * s, "rgba(20,20,40,0.42)", { align: "right", w: 500 }); }
SC.main = (t) => {
  if (t < T(4) - 0.02) {                                               // Your edit / looks good.
    const o = eIn((t - T(4) + 0.24) / 0.24); at(CX, CY - 330 * o, 1 + 0.05 * t, () => fade(1 - o, () => { phrase(0, 1, 0, -82, 158, t); phrase(2, 3, 0, 86, 158, t); })); return;
  }
  if (t < T(10) - 0.06) {                                              // So why does it feel ... empty?
    const sz = 176, gap = 52, xs = [0], w = [4, 5, 6, 7, 8].map((i) => wid(TL.words[i][0], sz)); w.forEach((q) => xs.push(xs[xs.length - 1] + q + gap)); const ew = wid("empty?", 272, { w: 640 });
    const c = w.map((q, i) => xs[i] + q / 2).concat(xs[5] + 30 + ew / 2); let cam = c[0] + 190; for (let k = 1; k < 6; k++) cam += (c[k] - (k === 1 ? c[0] + 190 : c[k - 1])) * sine((t - T(4 + k) + 0.16) / 0.3);
    const o = eIn((t - T(10) + 0.28) / 0.24), e = t - T(9) + 0.05;
    at(CX, CY, lerp(1, 1.06, clamp(e / 0.8)) * (1 + 0.25 * o), () => fade(1 - o, () => { g.translate(-cam, 0); for (let i = 0; i < 5; i++) word(TL.words[4 + i][0], xs[i], 0, sz, t - T(4 + i) + 0.05);
      if (e > 0) { const k = spring(e, 1.6, 6); fade(sine(e / 0.12), () => { const y = 110 * (1 - k) + 10; txt("empty?", xs[5] + 30, y, 272, rgb(mix(SKY(), ACC, sine(e / 0.4))), { align: "left", w: 640, stroke: 13 }); txt("empty?", xs[5] + 30, y, 272, rgb(PAPER), { align: "left", w: 640 }); }); } }), 0.02 * Math.sin(t * 2)); return;
  }
  if (t < T(25) - 0.02) {
    // the sky floods out of the icon, then settles to fog as the pack opens
    const fl = t - T(12) - 0.08, m = t - T(13) + 0.12, p = t - T(16) + 0.1, morph = eIO(m / 0.42), open = eIO(p / 0.45), Y = 930;
    if (fl > 0) { g.fillStyle = rgb(mix(SKY(), FOG, sine((m - 0.1) / 0.6))); if (fl < 0.42) { g.beginPath(); g.arc(CX, Y, eOut(fl / 0.42) * 1250, 0, 7); g.fill(); } else g.fillRect(-60, -60, 1200, 2040); }
    if (m < 0.35) { const o = eIn((m + 0.1) / 0.24); fade(1 - o, () => at(0, -140 * o, 1, () => { phrase(10, 11, CX, 600, 150, t); phrase(12, 12, CX, 1250, 190, t); }));
      const e = line([[-20, Y], [CX - 100, Y]], acc(0), 10, eIO((t - T(10) + 0.05) / (T(12) - T(10)))); if (t < T(12)) dot(e[0], e[1], 15, acc(0)); }
    const ic = back((t - T(12) + 0.04) / 0.36, 2.1); if (ic <= 0) return;
    const pw = lerp(lerp(270, 900, morph), 840, open), ph = lerp(lerp(270, 250, morph), 1010, open), py = lerp(lerp(Y, 900, morph), 1010, open), pr = lerp(lerp(70, 125, morph), 84, open);
    const wob = morph < 1 ? Math.sin((t - T(12)) * 16) * 0.09 * decay(t - T(12), 0.25) : 0;
    at(CX, py, ic, () => {
      card(0, 0, pw, ph, pr);
      if (open < 0.5) fade(1 - open * 2, () => { const sx = lerp(0, -305, morph), on = clamp((m - 0.3) / 0.3); rr(sx, 0, lerp(190, 160, morph), lerp(190, 160, morph), 48); const gr = g.createLinearGradient(0, -90, 0, 90); gr.addColorStop(0, acc(0.3)); gr.addColorStop(1, acc(0)); g.fillStyle = gr; g.fill(); speaker(sx - 4, 0, 1.12, "#fff", on); fade(sine((m - 0.22) / 0.2), () => txt("Sound FX", -190, 4, 136, rgb(INK), { align: "left", w: 600 })); });
      if (open > 0.35) { const a = clamp((open - 0.35) / 0.5), top = -ph / 2; g.save(); rr(0, 0, pw, ph, pr); g.clip();
        const sc = (eIO((t - T(20) - 0.02) / 0.55) - eIO((t - T(22) - 0.18) / 0.42)) * 5.35 * 122;
        g.save(); g.beginPath(); g.rect(-pw / 2, top + 168, pw, ph); g.clip();
        for (let i = 0; i < 12; i++) { const y = top + 238 + i * 122 - sc, u = p - 0.18 - Math.min(i, 7) * 0.055; if (y < top + 80 || y > ph / 2 + 80) continue; const hot = i === 0 ? sine((t - T(24) - 0.05) / 0.1) : 0; fade(sine(u / 0.2) * a * (i === 0 && t > T(25) - 0.12 ? 1 : 1), () => packRow(0, y + 40 * (1 - spring(u, 1.6, 8)), pw - 48, 112, i, { hot: hot > 0 ? acc(0.72, hot) : null })); }
        g.restore();
        fade(a, () => { txt("Sound FX", -pw / 2 + 56, top + 96, 84, "rgba(20,20,40,0.38)", { align: "left", w: 560 }); glass(pw / 2 - 92, top + 96, 66, "rgba(20,20,40,0.6)", 8); });
        const b = p / 0.95; if (b < 1.1) { const y = lerp(top - 300, ph / 2 + 300, eIO(b)), gr = g.createLinearGradient(0, y - 330, 0, y + 330); gr.addColorStop(0, acc(0.4, 0)); gr.addColorStop(0.5, acc(0.35, 0.95)); gr.addColorStop(1, acc(0.4, 0)); g.fillStyle = gr; g.fillRect(-pw / 2, y - 330, pw, 660); } g.restore(); }
    }, wob);
    if (m > 0 && open < 0.6) fade(1 - open * 2.4, () => phrase(13, 13, CX, 650, 130, t));
    // the line above the pack: count, packs, pick one
    const L = [[T(16), T(21) - 0.05, () => { const n = Math.round(283 * eOut((t - T(16)) / 0.95)); const wn = wid("283", 190, { w: 680 }), ws = wid("sounds", 130); txt(String(n), CX - (wn + 34 + ws) / 2 + wn, 368, 190, acc(0), { align: "right", w: 680 }); fade(sine((t - T(19) + 0.05) / 0.12), () => txt("sounds", CX - (wn + 34 + ws) / 2 + wn + 34, 384, 130, rgb(INK), { align: "left" })); }],
      [T(21), T(23) - 0.05, () => { const wn = wid("12", 190, { w: 680 }), ws = wid("packs", 130), x = CX - (wn + 34 + ws) / 2; txt("12", x, 368, 190, acc(0), { align: "left", w: 680 }); fade(sine((t - T(22) + 0.05) / 0.12), () => txt("packs", x + wn + 34, 384, 130, rgb(INK), { align: "left" })); }], [T(23), 99, () => phrase(23, 24, CX, 372, 150, t)]];
    L.forEach(([a, b, f]) => { const i = eOut((t - a + 0.08) / 0.24), o = eIn((t - b + 0.12) / 0.14); if (t > a - 0.08 && t < b + 0.03) fade(i * (1 - o), () => at(0, 80 * (1 - i) - 80 * o, 1, f)); });
    const h = eIO((t - T(23) + 0.1) / 0.5); if (h > 0) hand(lerp(900, 640, h), lerp(1700, 770, h), 1.25, Math.max(0, 1 - Math.abs(t - T(24) - 0.06) / 0.08), false, lerp(0.3, -0.08, h));
    return;
  }
  if (t < T(34) - 0.06) {                                              // drag it onto the cut, it lands
    bg(FOG); const pan = eIO((t - T(25) + 0.02) / 0.5), LND = E("land").hit, l = t - LND, sh = decay(l, 0.14) * 20, o = eIn((t - T(34) + 0.24) / 0.2);
    at(CX + Math.sin(t * 95) * sh, CY + Math.cos(t * 80) * sh, 1 - 0.3 * o, () => fade(1 - o, () => { g.translate(-CX, -CY);
      if (pan < 1) at(CX + pan * 1250, 1010, 1, () => { card(0, 0, 840, 1010, 84); txt("Sound FX", -364, -409, 84, "rgba(20,20,40,0.38)", { align: "left" }); for (let i = 1; i < 7; i++) packRow(0, -267 + i * 122, 792, 112, i); });
      const px = CX - 1250 * (1 - pan), z = 1 + 0.035 * decay(l, 0.16); at(px, 985, z, () => {
        card(0, 0, 700, 1130, 84); g.save(); rr(0, -190, 640, 690, 60); g.clip(); const cut = l >= 0, q = eOut(l / 0.26);
        g.save(); g.translate(cut ? -700 * q : 0, -190); if (!cut || q < 1) at(0, 0, 1.25, () => SCENE.dusk(t)); if (cut) { g.translate(700, 0); at(0, 40, 1.3 + 0.03 * l, () => SCENE.night(t)); } g.restore(); g.restore();
        // timeline inside the phone: two shots, the cut, an empty sound lane
        [[-162, 0.45], [162, 0]].forEach(([x, li], i) => { rr(x, 265, 312, 108, 20); g.fillStyle = i ? rgb(mix(ACC, INK, 0.7)) : acc(li); g.fill(); });
        if (l < 0) { g.save(); g.setLineDash([16, 14]); rr(0, 415, 636, 118, 26); g.strokeStyle = "rgba(20,20,40,0.2)"; g.lineWidth = 4; g.stroke(); g.restore(); }
        if (l >= 0) { const s = back(clamp(l / 0.25 + 0.6), 1.4); at(0, 415, s, () => { rr(0, 0, 380, 118, 26); g.fillStyle = acc(0); g.fill(); wave("whoosh-air-whoosh-03", -168, 0, 336, 86, 34, "#fff", 0.5 + l / 1.0, 0.45); }); }
        const ph = clamp(0.5 + (t - LND) * 0.42) * 640 - 320; g.fillStyle = rgb(INK); g.fillRect(ph - 3, 190, 6, 300); dot(ph, 190, 13, rgb(INK));
        floodPixels(0, 0, 700, 1130, 84, l, 0, 415, 0.8); });
      phrase(25, 29, CX, 318, 98, Math.min(t, 99), { gap: 0.22 , ...(t > T(30) - 0.1 ? { color: "rgba(0,0,0,0)" } : {}) }); if (t > T(30) - 0.1) phrase(30, 33, CX, 318, 112, t);
      if (l < 0.02) { const d = eIO((t - T(26)) / (LND - T(26) - 0.05)), w = lerp(792, 380, eIO((d - 0.35) / 0.65)), y = lerp(743, 1400, d) - 60 * Math.sin(Math.PI * d), tilt = 0.07 * Math.sin(Math.PI * Math.min(1, d * 1.4)); at(CX + 40 * Math.sin(t * 3) * (1 - d), y, 1, () => { card(0, 0, w, 118, 26, acc(0.72), 1.6); if (w > 600) packRow(0, 0, w, 112, 0); else { folder(-w / 2 + 62, 0, 0.8); txt("Whoosh", -w / 2 + 112, 2, 52, rgb(INK), { align: "left" }); } hand(w * 0.18, 34, 1.25, 0.7, true); }, -tilt); }
      else hand(CX + 70 + 200 * eOut(l / 0.6), 1440 + 380 * eIn(l / 0.6), 1.25, 0, true);
      burst(CX, 1400, l, acc(0.2), 18, 230, 360, 0.45, 9);
    })); return;
  }
  shrink("Clean", t, T(34), T(35) - 0.04, 250); shrink("Punchy", t, T(35), T(36) - 0.04, 250, { w: 680 });
  const cu = t - T(36), cs = decay(cu, 0.2) * 16; at(Math.sin(t * 90) * cs, Math.cos(t * 77) * cs, 1, () => { if (cu > 0) for (let i = 0; i < 3; i++) { const z = cu - i * 0.12; if (z > 0 && z < 0.9) ring(CX, CY, 200 + eOut(z / 0.9) * 800, acc(0.4, 0.8 * (1 - z / 0.9)), 7); } shrink("Cinematic", t, T(36), T(37) - 0.12, 230, { w: 620 }); });
  if (t > T(37) - 0.12) cta(t, 37, 39, 40);
};
