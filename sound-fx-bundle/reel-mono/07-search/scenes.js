// 07 SEARCH: one search field, real results with their real waveforms, the playing row turns white.
"use strict";
const SC = window.SC = {};
SC.main = (t) => {
  let i = 0; TL.queries.forEach((q, k) => { if (t >= q.t0 - 0.02) i = k; });
  const q = TL.queries[i], last = i === TL.queries.length - 1;
  let n = typed(q.type, t, q.q.length); if (t >= q.typeEnd) n = q.q.length;
  const del = last ? 0 : clamp((t - q.end) / 0.34); if (del > 0) n = Math.round(q.q.length * (1 - del));
  const s = q.q.slice(0, n), res = t - q.res, y0 = 636;
  // field
  box(CX, y0, 920, 132, 66, 1, 0, 4);
  circle(158, y0 - 5, 22, 1, 0, 6); line(174, y0 + 11, 190, y0 + 28, 7);
  if (n) txt(s, 226, y0 + 3, 66, WHITE, BODY, 600, "left"); else txt("What does your edit need?", 226, y0 + 3, 46, "#5f5f5f", BODY, 450, "left");
  const idle = t > q.typeEnd + 0.1 && t < q.end; if (!idle || Math.floor(t * 2.2) % 2 === 0) { g.fillStyle = WHITE; g.fillRect(226 + (n ? measure(s, 66, BODY, 600) + 7 : -7), y0 - 36, 5, 72); }
  fade(sine(res / 0.2) * (1 - del), () => txt(`${q.count} results`, 936, y0 + 3, 34, GREY, BODY, 550, "right"));
  // rows
  let sel = 0, play = null; for (const [tt, row, key] of q.plays) if (t >= tt) { sel = row; play = key || play; if (!key) play = null; }
  let selY = sel; const steps_ = q.plays.filter((x) => t >= x[0]); if (steps_.length > 1) { const a = steps_[steps_.length - 2][1], b = steps_[steps_.length - 1]; selY = lerp(a, b[1], eOut((t - b[0]) / 0.09)); }
  const RH = 118, Y1 = 786, act = q.plays.length && t >= q.plays[0][0];
  const rowsA = 1 - sine(del / 0.7);
  const drawRows = (inv) => q.rows.forEach(([id, name, secs], k) => {
    const u = res - k * 0.06, a = sine(u / 0.18) * rowsA, y = Y1 + k * RH + (1 - eOut(u / 0.3)) * 40, c = inv ? "#000" : WHITE;
    fade(a, () => {
      const e = play && sel === k ? E(play) : null, p = e ? clamp((t - e.start) / Math.max(0.2, e.secs)) : 0, on = e && t < e.start + e.len;
      g.fillStyle = c; if (on) { const lv = level(t); for (let b = 0; b < 3; b++) { const h = 12 + 34 * clamp(lv * (0.7 + 0.5 * Math.sin(t * 19 + b * 2.1))); g.beginPath(); g.roundRect(120 + b * 15, y - h / 2, 8, h, 4); g.fill(); } } else { g.beginPath(); g.moveTo(122, y - 18); g.lineTo(152, y); g.lineTo(122, y + 18); g.fill(); }
      txt(name, 188, y - 1, 36, c, BODY, 600, "left"); txt(`${secs.toFixed(1)} s`, 656, y, 28, inv ? "#555" : GREY, BODY, 500, "right");
      wave(id, 688, y, 284, 72, e ? p : 0, { n: 44, color: c, off: inv ? 0.32 : 0.45 });
    });
  });
  drawRows(false);
  q.rows.forEach((_, k) => { if (k) line(100, Y1 + k * RH - RH / 2, 980, Y1 + k * RH - RH / 2, 2, 0.16 * sine((res - k * 0.06) / 0.2) * rowsA); });
  if (act && rowsA > 0.01) { const y = Y1 + selY * RH; fade(rowsA, () => { g.save(); g.beginPath(); g.roundRect(80, y - RH / 2 + 5, 920, RH - 10, 24); g.fillStyle = WHITE; g.fill(); g.clip(); drawRows(true); g.restore(); }); }
};
