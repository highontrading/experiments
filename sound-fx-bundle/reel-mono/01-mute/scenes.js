// 01 SOUND ON: a monitor plays each edit on mute, the switch flips, the tape rewinds, the same edit plays with sound.
"use strict";
const FW = 920, FH = 500, FY = 815;
function bigWord(s, u, size = 300) { const k = eOut(u / 0.14); fade(k, () => at(0, 0, lerp(1.7, 1, k), () => head(s, 0, 0, size, WHITE, "center", 6))); }
const CLIP = {
  a(u) {
    if (u < 1.0) { const k = eOut((u + 0.1) / 0.9); g.save(); g.translate(lerp(260, 0, k), 0); SHOT.city(u); g.restore(); return; }
    if (u < 1.6) return bigWord("CITY", u - 1.0);
    if (u < 2.2) return bigWord("NEVER", u - 1.6);
    if (u < 2.85) return bigWord("SLEEPS", u - 2.2);
    if (u < 3.4) { const f = Math.floor(u / 0.05); for (let i = 0; i < 9; i++) { const y = -190 + i * 42; g.save(); g.beginPath(); g.rect(-460, y, 920, 42); g.clip(); g.translate((hash(f, i) - 0.5) * 170, 0); head("SLEEPS", 0, 0, 300, WHITE, "center", 6); g.restore(); if (hash(f, i + 20) > 0.75) { g.fillStyle = WHITE; g.fillRect(-450 + hash(f, i) * 700, y, 160, 5); } } return; }
    if (u < 3.7) { for (let i = 0; i < 40; i++) { const a = hash(i) * 6.28, r = 60 + eIn((u - 3.4) / 0.3) * 420 + hash(i, 2) * 90; line(Math.cos(a) * r, Math.sin(a) * r, Math.cos(a) * (r + 70), Math.sin(a) * (r + 70), 2.5, 0.7); } return; }
    const b = u - 3.7, sh = 14 * decay(b, 0.12) * Math.sin(b * 70);
    g.save(); g.translate(sh, 0); fade(0.32, () => at(0, 20, 1.02 + b * 0.02, () => SHOT.city(u))); solid(0, 0, 840, 176); head("CITY NEVER SLEEPS", 0, 0, 140, WHITE, "center", 4); g.restore();
    fade(decay(b, 0.1), () => { g.fillStyle = WHITE; g.fillRect(-460, -250, 920, 500); });
  },
  b(u) {
    const pr = u - 0.4, m = back((u - 0.75) / 0.35, 1.2), out = sine((u - 0.6) / 0.2);
    fade(1 - out, () => at(0, 0, 1 - 0.06 * decay(Math.abs(pr), 0.05), () => { box(0, 0, 380, 112, 56, 1, 1); txt("Get started", 0, 2, 46, "#000", BODY, 600); }));
    if (u < 0.75) return cursor(lerp(300, 90, eIO(u / 0.38)), lerp(180, 14, eIO(u / 0.38)), decay(Math.abs(pr), 0.06));
    at(0, 0, m, () => {
      box(0, 0, 640, 410, 30, 0.9, 0.05);
      const on = sine((u - 1.5) / 0.14), v = clamp((u - 2.1) / 0.85), ok = u - 3.3;
      txt("Notifications", -270, -120, 38, WHITE, BODY, 500, "left"); box(220, -120, 110, 60, 30, 1, on); g.fillStyle = on > 0.5 ? "#000" : WHITE; g.beginPath(); g.arc(lerp(196, 244, on), -120, 21, 0, 7); g.fill();
      txt("Volume", -270, -20, 38, WHITE, BODY, 500, "left"); txt(`${Math.round(20 + 80 * eIO(v))}%`, 272, -20, 38, GREY, BODY, 500, "right");
      line(-270, 40, 270, 40, 8, 0.22); const x = lerp(-162, 270, eIO(v)); line(-270, 40, x, 40, 8); circle(x, 40, 20, 0, 1);
      box(0, 130, 540, 84, 42, 1, sine(ok / 0.16)); txt(ok > 0.05 ? "Saved" : "Save", ok > 0.05 ? -18 : 0, 132, 38, ok > 0.05 ? "#000" : WHITE, BODY, 600);
      if (ok > 0.05) { g.save(); g.strokeStyle = "#000"; g.lineWidth = 6; g.lineCap = g.lineJoin = "round"; g.beginPath(); g.moveTo(58, 130); g.lineTo(70, 143); g.lineTo(94, 116); g.stroke(); g.restore(); }
    });
    const K = [[0.75, 90, 14], [1.35, 226, -108], [1.7, 226, -108], [2.05, -158, 52], [2.12, -158, 52], [2.95, 274, 52], [3.2, 30, 142], [9, 30, 142]];
    let i = 0; while (K[i + 1][0] < u) i++; const q = eIO((u - K[i][0]) / (K[i + 1][0] - K[i][0]));
    cursor(lerp(K[i][1], K[i + 1][1], q), lerp(K[i][2], K[i + 1][2], q), Math.max(decay(Math.abs(u - 1.5), 0.05), u > 2.1 && u < 2.95 ? 0.8 : 0, decay(Math.abs(u - 3.3), 0.05)));
  },
  c(u) {
    const w1 = eIO((u - 0.45) / 0.3), w2 = eIO((u - 1.25) / 0.3), f = u - 2.2;
    const uu = f > 0 ? 2.2 : u;
    const world = () => { g.save(); g.translate(-920 * (w1 + w2), 0); SHOT.mountains(uu); g.translate(920, 0); SHOT.portrait(uu); g.translate(920, 0); SHOT.road(uu); g.restore();
      for (const w of [w1, w2]) if (w > 0.02 && w < 0.98) for (let i = 0; i < 12; i++) line(-460, -230 + i * 42, 460, -230 + i * 42, 2, 0.5 * Math.sin(Math.PI * w) * hash(i)); };
    if (f < 0) return world();
    const k = eOut(f / 0.4);
    at(0, lerp(0, -14, k), lerp(1, 0.66, k), () => { fade(k, () => { g.fillStyle = WHITE; g.fillRect(-484, -272, 968, 640); }); g.save(); g.beginPath(); g.rect(-460, -250, 920, 500); g.fillStyle = "#000"; g.fill(); g.clip(); world(); g.restore(); const c = back((u - 3.6) / 0.25, 2); if (c > 0) at(0, 310, c, () => txt("day 12, still driving", 0, 0, 58, "#000", BODY, 600)); }, lerp(0, -0.045, k));
    const h = u - 2.95; if (h > 0) at(330, -120, back(h / 0.3, 2.4), () => { g.fillStyle = WHITE; g.strokeStyle = "#000"; g.lineWidth = 12; g.beginPath(); g.moveTo(0, 52); g.bezierCurveTo(-92, -8, -62, -72, 0, -30); g.bezierCurveTo(62, -72, 92, -8, 0, 52); g.stroke(); g.fill(); });
    burst(330, -120, h, 12, 80, 120, 0.4);
    fade(decay(f, 0.09), () => { g.fillStyle = WHITE; g.fillRect(-460, -250, 920, 500); });
  },
  d(u) {
    const hit = u - 1.4;
    if (hit < 0) for (let i = 0; i < 90; i++) { const a = hash(i) * 6.28 + u * 1.4, k = eIn(u / 1.4), r = lerp(200 + hash(i, 2) * 330, 4, k); circle(Math.cos(a) * r, Math.sin(a) * r * 0.72, 2 + hash(i, 4) * 3.5, 0, 0.35 + 0.65 * k); }
    else {
      const k = eOut(hit / 0.5); circle(0, -30, 60 + eOut(hit / 1.1) * 460, 1 - clamp(hit / 1.1)); circle(0, -30, 60 + eOut(hit / 0.8) * 260, 1 - clamp(hit / 0.8));
      at(0, -40, lerp(1.5, 1, k), () => glow(40 * decay(hit, 0.5), 0.9, () => { circle(-236, 0, 62, 1, 0, 14); circle(-236, 0, 16, 0, 1); head("ORBIT", 86, 0, 220, WHITE, "center", 8); }));
      const sh = hit - 1.2; if (sh > 0 && sh < 0.9) { g.save(); g.globalCompositeOperation = "difference"; const x = lerp(-420, 420, sine(sh / 0.9)); g.fillStyle = WHITE; g.beginPath(); g.moveTo(x, -150); g.lineTo(x + 54, -150); g.lineTo(x - 26, 70); g.lineTo(x - 80, 70); g.fill(); g.restore(); }
      star4(330, -150, 34, Math.sin(Math.PI * clamp((hit - 1.2) / 0.8))); star4(-320, -140, 24, Math.sin(Math.PI * clamp((hit - 1.5) / 0.8)));
      at(0, 140, back((u - 4) / 0.3, 1.8), () => { box(0, 0, 330, 84, 42, 1, 1); txt("Out now", 0, 2, 40, "#000", BODY, 600); });
      fade(decay(hit, 0.08), () => { g.fillStyle = WHITE; g.fillRect(-460, -250, 920, 500); });
    }
  },
};
const SC = window.SC = {};
SC.main = (t) => {
  let i = 0; TL.runs.forEach((r, j) => { if (t >= r[1]) i = j; });
  const [id, s0, s1, click, o0] = TL.runs[i], cut = s1 - s0;
  const on = sine((t - click) / 0.12), rew = t > click + 0.1 && t < o0;
  const u = t < s1 ? t - s0 : t < click + 0.1 ? cut : t < o0 ? cut * (1 - eIO((t - click - 0.1) / (o0 - click - 0.1))) : t - o0;
  // monitor
  g.save(); g.beginPath(); g.roundRect(CX - FW / 2, FY - FH / 2, FW, FH, 26); g.clip(); g.translate(CX, FY);
  fade(lerp(0.62, 1, on), () => CLIP[id](Math.max(0, u)));
  if (rew) { for (let k = 0; k < 7; k++) { const y = ((k * 83 - t * 900) % 500 + 500) % 500 - 250; g.fillStyle = "rgba(255,255,255,0.13)"; g.fillRect(-460, y, 920, 16 + hash(k) * 26); } }
  const cf = decay(t - s0, 0.06); if (i > 0) fade(cf, () => { g.fillStyle = "#000"; g.fillRect(-460, -250, 920, 500); });
  g.restore();
  box(CX, FY, FW, FH, 26, lerp(0.45, 1, on), 0, 3);
  if (rew) { solid(CX, FY, 200, 130, 30, "#000"); [0, 1].forEach((k) => { g.fillStyle = WHITE; g.beginPath(); g.moveTo(CX - 62 + k * 58, FY); g.lineTo(CX - 6 + k * 58, FY - 40); g.lineTo(CX - 6 + k * 58, FY + 40); g.fill(); }); }
  // live level, flat while muted
  const N = 92, x0 = CX - FW / 2, bw = FW / N;
  for (let k = 0; k < N; k++) { const tt = t - (N - 1 - k) * 0.034, m = tt < 0 ? 0 : level(tt), h = Math.max(4, m * 118); g.fillStyle = `rgba(255,255,255,${h > 5 ? 0.35 + 0.65 * (k / N) : 0.35})`; g.beginPath(); g.roundRect(x0 + k * bw + bw * 0.2, 1142 - h / 2, bw * 0.6, h, 3); g.fill(); }
  // the switch
  const y = 1276, word = on > 0.5 ? "SOUND ON" : "SOUND OFF", ww = measure(word, 104, HEAD, 400, 3), tot = ww + 36 + 164, xl = CX - tot / 2, p = 1 + 0.12 * decay(t - click, 0.1) * (t >= click ? 1 : 0);
  head(word, xl, y, 104, on > 0.5 ? WHITE : GREY, "left");
  at(xl + ww + 36 + 82, y, p, () => { box(0, 0, 164, 86, 43, 1, on, 4); g.fillStyle = on > 0.5 ? "#000" : WHITE; g.beginPath(); g.arc(lerp(-39, 39, on), 0, 31, 0, 7); g.fill(); });
  if (t >= click) { const q = t - click; if (q < 0.5) box(xl + ww + 118, y, 164 + 90 * eOut(q / 0.5), 86 + 90 * eOut(q / 0.5), 90, 0.8 * (1 - q / 0.5)); }
};
