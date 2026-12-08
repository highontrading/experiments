// Orbit ring: the spoken words circle his body on a tilted ring, passing behind him and sweeping round in front.
VFX.style({
  id: "vi-orbit", name: "Orbit Ring", bg: "violet", family: "person",
  fonts: ["Zen Dots"],
  desc: "The caption runs on a tilted glowing ring that orbits his waist: letters swing round the front big and bright and pass behind his body on the far side.",
  use: "Hero intros, personal brands and 'all about me' lines: wraps the words around the speaker.",
  needs: ["cut"],
  render(c, S) {
    const { pg } = VI.page(S, { max: 5, chars: 22 });
    if (!pg) return;
    const out = 1 - S.outP, inK = U.outCubic(U.inv(0, 0.45, S.lt));
    const B = S.body, hd = S.head;
    const cx = B.cx, cy = hd.y1 + (B.y1 - hd.y1) * 0.38;
    const rx = Math.max(400, Math.min(470, B.w * 0.95)), ry = 92, tilt = -0.07;
    const size = 66, F = U.font(size, "Zen Dots", 400);
    c.font = F;
    const chars = []; let s = 0;
    pg.words.forEach(w => { [...w.w.toUpperCase()].forEach(ch => { const cw = c.measureText(ch).width + 6; chars.push({ ch, s: s + cw / 2, w }); s += cw; }); s += size * 0.7; });
    // arc length on the front of the ring ~ rx per radian; keep the newest word near the front centre
    const act = U.activeIdx(S.words, S.lt);
    const spin = S.lt * 0.55;
    let lead = 0; chars.forEach(ch => { if (S.lt >= ch.w.t0) lead = ch.s; });
    const base = Math.PI / 2 - (lead - s * 0.0) / rx * 0.5 + spin * 0.35;
    const pos = ch => { const a = base + (ch.s - lead * 0.5) / rx; return { a, x: -Math.cos(a) * rx, y: Math.sin(a) * ry, z: Math.sin(a) }; };
    const ring = (front) => {
      c.save(); c.translate(cx, cy); c.rotate(tilt);
      c.strokeStyle = front ? "rgba(63,245,255,0.75)" : "rgba(63,245,255,0.3)"; c.lineWidth = front ? 3 : 2; c.shadowColor = "#3ff5ff"; c.shadowBlur = front ? 14 : 0;
      c.beginPath(); c.ellipse(0, size * 0.62, rx, ry, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2); c.stroke();
      c.restore();
    };
    const drawChars = (front) => {
      c.save(); c.translate(cx, cy); c.rotate(tilt); c.textAlign = "center"; c.textBaseline = "alphabetic"; c.font = F;
      chars.forEach(ch => {
        if (S.lt < ch.w.t0 - 0.04) return;
        const p = pos(ch); if (front ? p.z < 0 : p.z >= 0) return;
        const ap = U.outCubic(U.inv(ch.w.t0 - 0.04, ch.w.t0 + 0.2, S.lt));
        const sc = 0.62 + 0.38 * (p.z + 1) / 2, edge = Math.abs(Math.cos(p.a));
        c.save(); c.translate(p.x, p.y); c.scale(sc * (1 - edge * 0.55), sc);
        c.globalAlpha = out * inK * ap * (front ? 1 : 0.55);
        c.fillStyle = front ? (ch.w.emph ? "#3ff5ff" : "#ffffff") : "#b9a6ff";
        if (front) { c.shadowColor = ch.w.emph ? "#3ff5ff" : "#a07bff"; c.shadowBlur = 18; }
        c.fillText(ch.ch, 0, (1 - ap) * -40); c.restore();
      });
      c.restore();
    };
    c.save(); c.globalAlpha = out * inK; ring(false); drawChars(false); c.restore();
    S.person(c);
    c.save(); c.globalAlpha = out * inK; ring(true); drawChars(true); c.restore();
  },
});
