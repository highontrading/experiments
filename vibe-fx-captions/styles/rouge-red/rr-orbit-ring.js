// Orbit Ring: the words orbit the speaker's waist on a tilted ring: front half in front of him, back half behind.
VFX.style({
  id: "rr-orbit-ring", name: "Orbit Ring", bg: "rouge-red", family: "person",
  fonts: ["Oswald"],
  desc: "The spoken words ride a tilted ring around the speaker's waist; the live word swings round to the front while earlier words recede and pass behind his body.",
  use: "Playful product or personality reels where the text should physically wrap around the speaker.",
  needs: ["cut"],
  render(c, S) {
    const K = RR.C, lt = S.lt, a = RR.out(S);
    const act = U.activeIdx(S.words, lt + 0.05);
    if (act < 0) { return; }
    const fontFn = s => U.font(s, "Oswald", 700);
    const cx = S.body.cx, cy = U.clamp(S.body.y0 + S.body.h * 0.47, 700, 1350);
    const rx = Math.min(520, S.body.w * 0.82), ry = rx * 0.17, tilt = -0.06;
    // angular position (front = PI/2). active word glides to front.
    let fa = 0; S.words.forEach((w, i) => { fa += U.inOut(U.inv(w.t0 - 0.12, w.t0 + 0.18, lt)) * (i > 0 ? 1 : 0); });
    const step = 0.62;
    const items = [];
    S.words.forEach((w, i) => {
      if (!RR.on(w, lt, 0.12)) return;
      const ang = Math.PI / 2 + (fa - i) * step;     // older words move clockwise toward the back
      const z = Math.sin(ang);                       // 1 front, -1 back
      if (ang > Math.PI / 2 + Math.PI * 1.15) return;
      items.push({ w, ang, z });
    });
    const drawW = (it) => {
      const { w, ang, z } = it;
      const x = cx + Math.cos(ang) * rx, y = cy + Math.sin(ang) * ry + Math.cos(ang) * rx * tilt;
      const sc = 0.55 + 0.45 * (z + 1) / 2;
      const k = U.outCubic(U.inv(w.t0 - 0.12, w.t0 + 0.1, lt));
      c.save(); c.translate(x, y); c.scale(sc * Math.max(0.35, Math.abs(Math.sin(ang)) * 0.4 + 0.6), sc);
      c.font = fontFn(130); c.textAlign = "center"; c.textBaseline = "alphabetic";
      c.globalAlpha = a * k * (z > 0 ? 1 : 0.55 + 0.45 * (z + 1));
      const front = w.i === act;
      c.shadowColor = "rgba(10,0,2,0.6)"; c.shadowBlur = 20;
      c.fillStyle = front ? K.cream : z > 0 ? K.champ : "#c99a8f";
      c.fillText(w.w.toUpperCase(), 0, 40);
      c.restore();
    };
    // ring line
    const ring = (from, to, alpha) => {
      c.save(); c.strokeStyle = U.rgba(K.cream, alpha * a); c.lineWidth = 3; c.beginPath();
      for (let t = from; t <= to + 1e-3; t += 0.05) { const x = cx + Math.cos(t) * rx, y = cy + Math.sin(t) * ry + Math.cos(t) * rx * tilt + 60; t === from ? c.moveTo(x, y) : c.lineTo(x, y); }
      c.stroke(); c.restore();
    };
    const rk = U.outCubic(S.inP);
    ring(Math.PI, Math.PI + Math.PI * rk, 0.35);
    items.filter(i => i.z <= 0).forEach(drawW);
    S.person(c);
    ring(Math.PI - Math.PI * rk, Math.PI, 0.7);
    items.filter(i => i.z > 0).sort((p, q) => p.z - q.z).forEach(drawW);
  },
});
