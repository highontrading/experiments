// TEXT ANIMATION scenes: kinetic white type on black, every move driven by one sound. Uses reel-kit/core.js helpers.
"use strict";
const SC = {};
const off = document.createElement("canvas"); off.width = 1100; off.height = 420;
const og = off.getContext("2d");

function typedN(key, t, n) {
  const on = E(key).onsets; if (!on.length) return 0;
  return Math.min(n, Math.round(on.filter((o) => o <= t).length * n / on.length));
}
function caret(x, y, h, t) { if (Math.floor(t * 2.4) % 2 === 0) { g.fillStyle = WHITE; g.fillRect(x, y - h / 2, 5, h); } }

SC.type = (t) => {
  const s1 = "words that", n = typedN("type", t, s1.length);
  const x0 = CX - measure(s1, 92, BODY, 500) / 2;
  const ue = U("enter", t), uf = U("feel", t), ua = U("alive", t);
  const lift = sine(ue / 0.25) * 0;
  txt(s1.slice(0, n), x0, CY - 210 - lift, 92, WHITE, BODY, 500, "left");
  if (ue < 0) caret(x0 + measure(s1.slice(0, n), 92, BODY, 500) + 8, CY - 210, 92, t);
  else if (uf < 0) caret(x0, CY - 90, 92, t);
  if (uf >= 0) {
    const s = back(uf / 0.22, 2.2);
    g.save(); g.translate(x0, CY - 90); g.scale(s, s); txt("feel", 0, 0, 92, WHITE, BODY, 700, "left"); g.restore();
  }
  if (ua > -0.12) {
    const k = ua < 0 ? sine((ua + 0.12) / 0.12) : 1, sc = lerp(1.9, 1, k);
    const sq = ua >= 0 ? Math.exp(-ua / 0.08) * Math.sin(ua * 50) * 0.06 : 0;
    g.save(); g.globalAlpha *= k; g.translate(CX, CY + 130); g.scale(sc * (1 + sq), sc * (1 - sq));
    txt("ALIVE", 0, 0, 330, WHITE, HEAD, 400, "center", 6); g.restore();
    if (ua > 0) for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2, r0 = 260 + eOut(ua / 0.4) * 160, r1 = r0 + 40 * (1 - clamp(ua / 0.4));
      line(CX + Math.cos(a) * r0, CY + 130 + Math.sin(a) * r0 * 0.5, CX + Math.cos(a) * r1, CY + 130 + Math.sin(a) * r1 * 0.5, 3, 1 - clamp(ua / 0.4));
    }
  }
};

SC.thump = (t) => {
  const words = [["w1", "ONE"], ["w2", "WORD"], ["w3", "AT A"], ["w4", "TIME"]];
  const out = sine((U("wout", t) + 0.16) / 0.3);
  words.forEach(([k, w], i) => {
    const u = U(k, t); if (u < 0) return;
    // each later word pushes this one up a line and dims it
    let push = 0, dim = 0;
    for (let j = i + 1; j < words.length; j++) { const p = eOut(U(words[j][0], t) / 0.2); push += p; dim += p; }
    const y = CY + 170 - push * 190, s = lerp(1.35, 1, eOut(u / 0.16)), a = Math.max(0.22, 1 - dim * 0.3);
    const x = CX - out * 1100;
    g.save(); g.globalAlpha *= a * (1 - out); g.translate(x, y); g.scale(s, s);
    txt(w, 0, 0, 230, WHITE, HEAD, 400, "center", 6); g.restore();
    if (out > 0 && out < 1) for (let j = 0; j < 4; j++) line(x + 320 + j * 50, y - 60 + j * 40, x + 640 + j * 70, y - 60 + j * 40, 2, 0.5 * Math.sin(Math.PI * out));
  });
};

SC.ticks = (t) => {
  const s = "letter by letter", e = E("ticks"), on = e.onsets;
  const x0 = CX - measure(s, 96, BODY, 600) / 2;
  let x = x0;
  for (let i = 0; i < s.length; i++) {
    const w = measure(s[i], 96, BODY, 600);
    const at = on[Math.min(on.length - 1, Math.floor(i * on.length / s.length))] ?? 99;
    const k = sine((t - at) / 0.09);
    if (k > 0) { g.save(); g.globalAlpha *= k; txt(s[i], x, CY - 40 + (1 - k) * 30, 96, WHITE, BODY, 600, "left"); g.restore(); }
    x += w;
  }
  const ud = U("tickding", t);
  if (ud >= 0) {
    const k = sine(ud / 0.35);
    line(CX - (x - x0) / 2 * k, CY + 40, CX + (x - x0) / 2 * k, CY + 40, 5, 1);
    star4(x + 26, CY - 90, 22, Math.sin(Math.PI * clamp(ud / 0.6)));
  }
};

SC.slide = (t) => {
  const u1 = U("slide1", t), u2 = U("slide2", t), uo = U("slideout", t);
  const out = sine((uo + 0.2) / 0.42);
  const blur = (x, y, dir, k) => { for (let j = 0; j < 4; j++) line(x - dir * (260 + j * 50), y - 70 + j * 45, x - dir * (520 + j * 70), y - 70 + j * 45, 2, 0.45 * Math.sin(Math.PI * k)); };
  const k1 = sine((u1 + 0.16) / 0.28), k2 = sine((u2 + 0.14) / 0.26);
  g.save(); g.globalAlpha *= 1 - out; g.translate(0, -out * 420);
  if (u1 > -0.16) { const x = lerp(-700, CX, k1); txt("SLIDE", x, CY - 90, 290, WHITE, HEAD, 400, "center", 8); if (k1 < 1) blur(x, CY - 90, 1, k1); }
  if (u2 > -0.14) { const x = lerp(W + 700, CX, k2); txt("IN STYLE", x, CY + 150, 170, GREY, HEAD, 400, "center", 6); if (k2 < 1) blur(x, CY + 150, -1, k2); }
  g.restore();
};

SC.glitch = (t) => {
  const ug = U("glitch", t), us = U("stutter", t), uz = U("zap", t);
  og.clearRect(0, 0, 1100, 420); og.fillStyle = WHITE; og.font = `400 330px ${HEAD}`; og.textAlign = "center"; og.textBaseline = "middle";
  og.letterSpacing = "8px"; og.fillText("GLITCH", 550, 220);
  const step = Math.floor(t / 0.05), on = ug >= 0 && ug < 0.55;
  const squash = uz >= 0 ? eIn(uz / 0.22) : 0, fadeDot = uz >= 0.22 ? 1 - sine((uz - 0.22) / 0.35) : 1;
  g.save(); g.translate(CX, CY); g.scale(1 + squash * 0.3, Math.max(0.01, 1 - squash)); g.translate(-CX, -CY);
  if (squash < 0.99) {
    const slices = 14, sh = 420 / slices;
    const ghosts = us >= 0 && us < 0.6 ? 3 : 0;
    for (let gi = ghosts; gi >= 0; gi--) {
      const q = ghosts ? Math.floor(us / 0.06) : 0;
      const gx = gi ? (gi * 46 * ((q % 2) ? 1 : -1)) : 0;
      g.save(); g.globalAlpha *= gi ? 0.22 : 1;
      for (let i = 0; i < slices; i++) {
        const dx = on && hash(i, step) > 0.55 ? (hash(i, step + 9) - 0.5) * 240 : 0;
        if (on && hash(i + 3, step) > 0.88) continue;
        g.drawImage(off, 0, i * sh, 1100, sh, CX - 550 + dx + gx, CY - 210 + i * sh, 1100, sh);
      }
      g.restore();
    }
    if (on) for (let i = 0; i < 6; i++) { g.fillStyle = WHITE; g.globalAlpha = 0.8; g.fillRect(CX - 460 + hash(i, step) * 900, CY - 260 + hash(i, step + 1) * 520, 30 + hash(i, step + 2) * 220, 4 + hash(i, step + 4) * 16); g.globalAlpha = 1; }
  }
  g.restore();
  if (squash > 0.5) { g.save(); g.globalAlpha *= fadeDot; line(CX - 380 * (1 - squash * 0.98), CY, CX + 380 * (1 - squash * 0.98), CY, 4, 1); g.shadowColor = "#fff"; g.shadowBlur = 20; circle(CX, CY, 8 * fadeDot, 0, 1); g.restore(); }
};

SC.write = (t) => {
  const e = E("scribble"), u = t - e.start, k = clamp(u / (e.len * 0.92));
  const w = measure("important", 120, BODY, 600), x0 = CX - w / 2 - 20;
  txt("important", CX - 20, CY - 80, 120, WHITE, BODY, 600);
  // hand-drawn underline: a loose double stroke drawn left to right as the marker sounds
  const pts = [];
  for (let i = 0; i <= 120; i++) {
    const v = i / 120, pass = v < 0.55 ? v / 0.55 : 1 - (v - 0.55) / 0.45;
    pts.push([x0 + pass * (w + 40), CY + 10 + (v < 0.55 ? 0 : 26) + Math.sin(v * 31) * 5 + hash(i, 5) * 3]);
  }
  const n = Math.floor(k * pts.length);
  if (n > 1) { g.save(); g.strokeStyle = WHITE; g.lineWidth = 9; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < n; i++) g.lineTo(...pts[i]); g.stroke(); g.restore(); }
  const uc = U("check", t);
  if (uc >= 0) {
    const ck = sine(uc / 0.16), cx = CX + w / 2 + 70, cy = CY - 80;
    const a = [cx - 30, cy], b = [cx - 6, cy + 26], c = [cx + 42, cy - 36];
    g.save(); g.strokeStyle = WHITE; g.lineWidth = 11; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(...a);
    if (ck < 0.4) g.lineTo(lerp(a[0], b[0], ck / 0.4), lerp(a[1], b[1], ck / 0.4)); else { g.lineTo(...b); g.lineTo(lerp(b[0], c[0], (ck - 0.4) / 0.6), lerp(b[1], c[1], (ck - 0.4) / 0.6)); }
    g.stroke(); g.restore();
  }
  const es = E("sparkle");
  [[-360, -200], [330, -230], [-250, 120], [400, 60], [0, -260]].forEach(([dx, dy], i) => {
    const at = es.onsets[i] ?? es.start + i * 0.08, v = t - at;
    if (v > 0) star4(CX + dx, CY - 80 + dy, 22, Math.sin(Math.PI * clamp(v / 0.5)));
  });
};

SC.typewriter = (t) => {
  const e = E("tw"), bell = e.start + 1.95, ret = e.start + 2.25;
  const keys = e.onsets.filter((o) => o < bell - 0.02), s = "the end?";
  const n = Math.min(s.length, Math.round(keys.filter((o) => o <= t).length * s.length / Math.max(1, keys.length)));
  const typed = s.slice(0, n), tw = measure(typed, 96, BODY, 500, 4);
  const back_ = t >= ret ? sine((t - ret) / 0.28) : 0;
  const lineUp = t >= ret ? sine((t - ret - 0.05) / 0.3) : 0;
  box(CX, CY - 20, 860, 360, 18, 0.5, 0.03, 2.5);
  // the typing point stays centred; the paper moves left with each key, then the carriage throws it back
  const x = CX - lerp(tw, tw / 2, back_);   // after the return the finished line settles centred
  g.save(); g.beginPath(); g.rect(CX - 430, CY - 200, 860, 360); g.clip();
  txt(typed, x, CY - 20 - 50 * lineUp, 96, WHITE, BODY, 500, "left", 4);
  g.restore();
  if (t < ret) line(CX + 8, CY - 75, CX + 8, CY + 35, 4, 0.9);
  else line(CX - tw / 2, CY + 80, CX - tw / 2 + 4, CY + 80, 4, Math.floor(t * 2.4) % 2 ? 0 : 0.9 * lineUp);
  if (t >= bell) { const u = t - bell; star4(CX + 360, CY - 160, 24, Math.sin(Math.PI * clamp(u / 0.5))); }
};

SC.reveal = (t) => {
  const word = "TITLES", ub = U("boom", t), ur = E("riser");
  const k = clamp((t - ur.start) / (ur.hit - ur.start)), fadeOut = sine((U("logo", t) + 0.35) / 0.35);
  if (fadeOut < 1) {
    const size = 300, total = measure(word, size, HEAD, 400, 10);
    let x = CX - total / 2;
    g.save(); g.globalAlpha *= 1 - fadeOut;
    for (let i = 0; i < word.length; i++) {
      const w = measure(word[i], size, HEAD, 400, 10), tx = x + w / 2, ty = CY - 20;
      const sx = CX + (hash(i, 1) - 0.5) * 1300, sy = CY + (hash(i, 2) - 0.5) * 700, rot = (hash(i, 3) - 0.5) * 2.2;
      const p = ub >= 0 ? 1 : eIn(k);
      g.save(); g.translate(lerp(sx, tx, p), lerp(sy, ty, p)); g.rotate(rot * (1 - p)); const s = lerp(0.4, 1, p) * (ub >= 0 ? 1 + 0.06 * pop(ub, 0.2) : 1); g.scale(s, s);
      g.globalAlpha *= lerp(0.25, 1, p); txt(word[i], 0, 0, size, WHITE, HEAD, 400, "center"); g.restore();
      x += w;
    }
    for (let i = 0; i < 18; i++) {   // build-up streaks converge toward the centre
      if (ub >= 0) break;
      const a = (i / 18) * Math.PI * 2, r = lerp(620, 120, eIn(k)), len = 40 + 120 * k;
      line(CX + Math.cos(a) * r, CY - 20 + Math.sin(a) * r * 0.6, CX + Math.cos(a) * (r + len), CY - 20 + Math.sin(a) * (r + len) * 0.6, 2, 0.15 + 0.6 * k);
    }
    if (ub >= 0) {
      circle(CX, CY - 20, 60 + eOut(ub / 0.8) * 520, 2, 0, 4 * (1 - clamp(ub / 0.8)));
      const fl = 1 - clamp(ub / 0.25), gr = g.createRadialGradient(CX, CY - 20, 0, CX, CY - 20, 280);
      gr.addColorStop(0, `rgba(255,255,255,${0.55 * fl})`); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.save(); g.fillStyle = gr; g.fillRect(CX - 560, CY - 560, 1120, 1080); g.restore();
    }
    g.restore();
  }
  endCard(t, "logo", "cta");
};

window.SC = SC;
