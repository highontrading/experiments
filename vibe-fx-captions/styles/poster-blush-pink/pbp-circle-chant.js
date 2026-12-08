// Circle Chant: the line is repeated around three concentric rings painted on the wall behind the
// speaker, each in a different face, slowly turning in opposite directions like a record.
VFX.style({
  id: "pbp-circle-chant", name: "Circle Chant", bg: "blush-pink", family: "layout", collection: "poster",
  fonts: ["Archivo Black", "Instrument Serif", "Inter"],
  desc: "The line chants itself around three concentric rings behind the speaker: chunky cherry capitals, chocolate italic serif and tiny tracked grotesk, each word appearing on every ring as it is spoken while the rings slowly counter-rotate.",
  use: "Mantras, repeated hooks and loopable affirmations.",
  needs: ["cut"],
  render(c, S) {
    const P = PBP, C = P.C, lt = S.lt, out = P.out(S);
    const cx = S.body.cx, cy = S.body.y0 + S.body.h * 0.3;
    const RINGS = [
      { r: 300, f: s => U.font(s, "Archivo Black", 400), up: true, col: C.cherry, dir: 1, max: 74 },
      { r: 410, f: s => U.font(s, "Instrument Serif", 400, "italic"), up: false, col: C.choc, dir: -1, max: 86 },
      { r: 505, f: s => U.font(s, "Inter", 700), up: true, col: C.cherryD, dir: 1, max: 34, sp: 6 },
    ];
    const ws = S.words.map(w => ({ ...w, s: (P.bare(w.w) || w.w) }));
    const ra = U.outCubic(U.inv(0, 0.5, lt));
    RINGS.forEach((R, ri) => {
      // the full line + separator, repeated to fill the ring
      const unit = []; ws.forEach((w, i) => { const t = (R.up ? w.s.toUpperCase() : w.s); [...t].forEach(ch => unit.push([ch, i])); unit.push([" ", i]); });
      [" ", "✦", " ", " "].forEach(ch => unit.push([ch, -1]));
      const circ = Math.PI * 2 * R.r;
      c.font = R.f(R.max); if (R.sp) c.letterSpacing = R.sp + "px";
      const uw = unit.reduce((a, u) => a + c.measureText(u[0]).width, 0);
      const reps = Math.max(1, Math.floor(circ / uw)), sz = R.max * circ / (uw * reps) * 0.995;
      c.font = R.f(sz);
      const rot = S.t * 0.12 * R.dir + ri;
      c.save(); c.translate(cx, cy); c.globalAlpha = out * ra; c.fillStyle = R.col; c.textAlign = "center"; c.textBaseline = "middle";
      let a = rot;
      for (let k = 0; k < reps; k++) for (const [ch, wi] of unit) {
        const cw = c.measureText(ch).width, aa = a + cw / 2 / R.r; a += cw / R.r;
        if (ch === " ") continue;
        const kk = wi < 0 ? 1 : U.outCubic(P.k(S.words[wi], lt, 0.2)); if (kk <= 0) continue;
        c.save(); c.rotate(aa); c.translate(0, -R.r); c.globalAlpha = out * ra * kk; c.scale(1, 0.6 + 0.4 * kk);
        c.fillText(ch, 0, 0); c.restore();
      }
      c.restore(); c.letterSpacing = "0px";
      // fine ring rule
      c.save(); c.globalAlpha = out * ra * 0.5; c.strokeStyle = R.col; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, R.r + sz * 0.62, 0, Math.PI * 2); c.stroke(); c.restore();
    });
    S.person(c);
    P.grain(c, S, 0.05);
  },
});
