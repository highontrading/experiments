// Orbit Ring: the words orbit the speaker's waist on a tilted ring: front half in front of him, back half behind.
VFX.style({
  id: "rr-orbit-ring", name: "Orbit Ring", bg: "rouge-red", family: "person",
  fonts: ["Oswald"],
  desc: "The spoken words ride a tilted ring around the speaker's waist; the live word swings round to the front while earlier words recede around the side and pass behind his body.",
  use: "Playful product or personality reels where the text should physically wrap around the speaker.",
  needs: ["cut"],
  render(c, S) {
    const K = RR.C, lt = S.lt, a = RR.out(S);
    const act = U.activeIdx(S.words, lt + 0.05);
    if (act < 0) return;
    const fontFn = s => U.font(s, "Oswald", 700);
    const size = 120; c.font = fontFn(size);
    const cx = S.body.cx, cy = U.clamp(S.body.y0 + S.body.h * 0.47, 700, 1350);
    const rx = U.clamp(S.body.w * 0.85, 420, 520), ry = rx * 0.2, tilt = -0.05;
    // arc-length positions of the word centres along the ring
    let s = 0; const arc = S.words.map((w, i) => { const wd = c.measureText(w.w.toUpperCase()).width; const centre = s + wd / 2; s += wd + 120; return { w, wd, centre }; });
    // the "front" arc position glides to each word as it is spoken
    let front = arc[0].centre;
    arc.forEach((p, i) => { if (i === 0) return; const k = U.inOut(U.inv(p.w.t0 - 0.12, p.w.t0 + 0.2, lt)); front = U.lerp(front, p.centre, k); });
    const items = arc.filter(p => RR.on(p.w, lt, 0.12)).map(p => {
      const ang = Math.PI / 2 + (front - p.centre) / (rx * 0.95);
      return { ...p, ang, z: Math.sin(ang) };
    }).filter(p => p.ang < Math.PI * 1.75);
    const drawW = it => {
      const { w, ang, z } = it;
      const x = cx + Math.cos(ang) * rx, y = cy + Math.sin(ang) * ry + Math.cos(ang) * rx * tilt;
      const sc = 0.6 + 0.4 * (z + 1) / 2;
      const squash = 0.45 + 0.55 * Math.abs(Math.sin(ang));
      const k = U.outCubic(U.inv(w.t0 - 0.12, w.t0 + 0.1, lt));
      const fadeBack = U.clamp((Math.sin(ang) + 0.15) / 0.55);
      c.save(); c.translate(x, y); c.scale(sc * squash, sc);
      c.font = fontFn(size); c.textAlign = "center"; c.textBaseline = "alphabetic";
      c.globalAlpha = a * k * fadeBack * (z > 0 ? 1 : 0.7);
      c.shadowColor = "rgba(10,0,2,0.6)"; c.shadowBlur = 20;
      c.fillStyle = w.i === act ? K.cream : z > 0 ? K.champ : "#d8a79a";
      c.fillText(w.w.toUpperCase(), 0, size * 0.36);
      c.restore();
    };
    const ring = (from, to, alpha) => {
      c.save(); c.strokeStyle = U.rgba(K.cream, alpha * a); c.lineWidth = 3; c.beginPath();
      for (let t = from; t <= to + 1e-3; t += 0.04) { const x = cx + Math.cos(t) * rx, y = cy + Math.sin(t) * ry + Math.cos(t) * rx * tilt + size * 0.52; t === from ? c.moveTo(x, y) : c.lineTo(x, y); }
      c.stroke(); c.restore();
    };
    const rk = U.outCubic(S.inP);
    ring(Math.PI, Math.PI + Math.PI * rk, 0.3);
    items.filter(i => i.z <= 0).forEach(drawW);
    S.person(c);
    ring(Math.PI - Math.PI * rk, Math.PI, 0.7);
    items.filter(i => i.z > 0).sort((p, q) => p.z - q.z).forEach(drawW);
  },
});
