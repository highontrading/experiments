// Orbit Ring: a pearly halo ring orbits the speaker's shoulders; its back arc slips behind his
// head and neck while the words ride the front arc in flowing script, glints circling round.
VFX.style({
  id: "bp-orbit-ring", name: "Halo Orbit", bg: "blush-pink", family: "person",
  fonts: ["Parisienne"],
  desc: "A pearly halo ring orbits the speaker's shoulders, slipping behind his neck at the back while the words ride its front arc in flowing script.",
  use: "Self-love, confidence and 'main character' lines that should circle the creator.",
  needs: ["cut"],
  render(c, S) {
    const C = BP.C, lt = S.lt, out = BP.out(S);
    const H = S.head;
    const cx = H.cx, cy = H.y1 + H.h * 0.5;
    const k0 = U.outBack(U.inv(0, 0.5, lt), 1.4);
    const rx = 420 * Math.min(1.2, S.zoom) * k0, ry = 150 * Math.min(1.2, S.zoom) * k0, tilt = -0.06;
    const P = th => [cx + rx * Math.cos(th) * Math.cos(tilt) - ry * Math.sin(th) * Math.sin(tilt), cy + rx * Math.cos(th) * Math.sin(tilt) + ry * Math.sin(th) * Math.cos(tilt)];
    const arc = (a0, a1, col, lw) => { c.beginPath(); for (let j = 0; j <= 60; j++) { const [x, y] = P(a0 + (a1 - a0) * j / 60); j ? c.lineTo(x, y) : c.moveTo(x, y); } c.strokeStyle = col; c.lineWidth = lw; c.stroke(); };
    const glints = n => { for (let j = 0; j < n; j++) { const th = S.t * 1.1 + j * Math.PI * 2 / n; const back = Math.sin(th) < 0; yield_(th, back); } };
    let yield_ = () => {};
    if (rx < 2) return;
    c.save(); c.globalAlpha = out;
    // back arc (top half, behind the person)
    c.shadowColor = "rgba(255,255,255,0.8)"; c.shadowBlur = 14;
    arc(Math.PI, 2 * Math.PI, "rgba(255,248,250,0.85)", 7);
    arc(Math.PI, 2 * Math.PI, "rgba(201,162,79,0.6)", 2);
    yield_ = (th, back) => { if (!back) return; const [x, y] = P(th); BP.sparkle(c, x, y, 14, "#fff", th); };
    glints(5);
    c.restore();
    S.person(c);
    c.save(); c.globalAlpha = out;
    c.shadowColor = "rgba(255,255,255,0.8)"; c.shadowBlur = 14;
    arc(0, Math.PI, "rgba(255,248,250,0.95)", 8);
    c.shadowColor = "transparent";
    arc(0, Math.PI, "rgba(201,162,79,0.75)", 2);
    yield_ = (th, back) => { if (back) return; const [x, y] = P(th); BP.sparkle(c, x, y, 18, "#fff", th); };
    glints(5);
    c.restore();
    if (k0 < 0.6) return;
    // words on the front arc, reading left to right (theta from PI down to 0)
    const pages = U.pages(S.words, { max: 3, chars: 18 });
    const pg = U.pageAt(pages, lt);
    const F = s => U.font(s, "Parisienne", 400);
    const txt = pg.words.map(w => w.w).join(" ");
    const arcLen = Math.PI * (rx + ry) * 0.5 * 0.82;
    const fs = U.fit(c, txt, arcLen, 124, F, 50);
    c.font = F(fs); c.textBaseline = "alphabetic";
    const total = c.measureText(txt).width;
    // map arc-length to theta by sampling
    const N = 200, lens = [0];
    for (let j = 1; j <= N; j++) { const [x0, y0] = P(Math.PI - Math.PI * (j - 1) / N), [x1, y1] = P(Math.PI - Math.PI * j / N); lens.push(lens[j - 1] + Math.hypot(x1 - x0, y1 - y0)); }
    const L = lens[N], start = (L - total) / 2;
    const thAt = s => { let j = 0; while (j < N && lens[j + 1] < s) j++; const f = (s - lens[j]) / Math.max(1e-3, lens[j + 1] - lens[j]); return Math.PI - Math.PI * (j + f) / N; };
    let s = start;
    for (const w of pg.words) {
      const a = U.outCubic(U.inv(w.t0 - 0.05, w.t0 + 0.2, lt));
      for (const ch of w.w + " ") {
        const cw = c.measureText(ch).width;
        if (a > 0 && ch !== " ") {
          const th = thAt(s + cw / 2), [x, y] = P(th), [x2, y2] = P(th - 0.01);
          c.save(); c.globalAlpha = out * a; c.translate(x, y + 14 + (1 - a) * 18); c.rotate(Math.atan2(y2 - y, x2 - x));
          c.shadowColor = "rgba(255,240,245,0.95)"; c.shadowBlur = 12;
          c.fillStyle = w.emph ? C.rasp : C.berry; c.fillText(ch, -cw / 2, fs * 0.32);
          c.restore();
        }
        s += cw;
      }
    }
  },
});
