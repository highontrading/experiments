// Planet Doodles: a white-marker sketchbook layer: ringed planets, stars, a comet and an orbit
// line that loops behind him draw on around a mixed lockup of heavy caps and a script key word.
VFX.style({
  id: "pvi-planet-doodles", name: "Planet Doodles", bg: "violet", collection: "poster", family: "layout",
  fonts: ["Archivo Black", "Pacifico", "Caveat"],
  desc: "Hand-drawn marker doodles of ringed planets, stars and a comet draw on around him, an orbit line loops behind his body, and the line builds as a lockup of heavy caps with a hot-pink script key word.",
  use: "Fun, creative, curious lines for creators and educators; light-hearted hooks.",
  needs: ["cut"], assets: PVI.A("grain.png"),
  render(c, S) {
    const C = PVI.C, out = PVI.out(S), hd = S.head, bd = S.body;
    const P = (lt0, len) => U.clamp(U.inv(lt0, lt0 + len, S.lt));
    const marker = (col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = "round"; c.lineJoin = "round"; };
    // orbit ellipse around his waist: back half before person, front half after
    const ox = bd.cx, oy = bd.y0 + bd.h * 0.46, orx = 470, ory = 120;
    const orbit = (front) => {
      const pts = []; for (let i = 0; i <= 60; i++) { const a = (front ? 0 : Math.PI) + i / 60 * Math.PI; pts.push([ox + Math.cos(a) * orx, oy + Math.sin(a) * ory - Math.cos(a) * 40]); }
      c.save(); c.globalAlpha = out; marker("#fff", 6); c.setLineDash([2, 16]); PVI.drawOn(c, pts, P(front ? 0.5 : 0.1, 0.6)); c.restore();
    };
    // doodles behind him
    const doodles = (lay) => {
      c.save(); c.globalAlpha = out; marker("#fff", 6);
      // ringed planet top right
      const px = 840, py = 470, pr = 78;
      PVI.drawOn(c, PVI.wobble(PVI.circlePts(px, py, pr, pr, 1.02, 50, -1.5), 2, 3), P(0.2, 0.5));
      c.save(); c.translate(px, py); c.rotate(-0.35); PVI.drawOn(c, PVI.wobble(PVI.circlePts(0, 0, pr * 1.9, pr * 0.42, 1.0, 60, 0.2), 2, 9), P(0.45, 0.5)); c.restore();
      c.fillStyle = C.acid; c.globalAlpha = out * P(0.6, 0.2) * 0.9; c.beginPath(); c.arc(px - 22, py - 20, 14, 0, Math.PI * 2); c.fill(); c.globalAlpha = out;
      // small planet left
      marker(C.mint, 6); PVI.drawOn(c, PVI.wobble(PVI.circlePts(190, 660, 46, 46, 1.05, 40, 0.5), 2, 5), P(0.5, 0.4));
      // stars
      marker("#fff", 5);
      [[160, 420, 34], [960, 760, 26], [120, 1080, 22], [980, 1210, 30], [620, 340, 18]].forEach(([x, y, r], i) => PVI.drawOn(c, PVI.wobble(PVI.starPts(x, y, r, 5, 0.45), 1.5, i), P(0.3 + i * 0.25, 0.35)));
      // comet
      marker(C.pink, 6); PVI.drawOn(c, PVI.wobble([[60, 900], [140, 860], [230, 830], [300, 815]], 2, 4), P(0.9, 0.4));
      c.fillStyle = C.pink; c.globalAlpha = out * P(1.2, 0.2); c.beginPath(); c.arc(306, 813, 14, 0, Math.PI * 2); c.fill();
      c.restore();
    };
    doodles();
    orbit(false);
    S.person(c);
    orbit(true);
    // lockup: heavy caps + script emphasis, upper area overlapping his shoulders
    const F = (s, w) => (w && w.emph ? U.font(s * 1.05, "Pacifico", 400) : U.font(s, "Archivo Black", 400));
    const G = PVI.stack(c, S.words, { id: "pdo", font: F, maxW: 900, maxH: 560, maxSize: 190, lh: 0.95, top: 900, gap: 0.22, ls: -0.02, capH: 0.72, upper: w => !w.emph });
    c.save(); c.textBaseline = "alphabetic";
    G.all.forEach((w, i) => {
      const k = PVI.k(w, S.lt, 0.25); if (k <= 0) return;
      const e = U.outBack(k, 2.2);
      c.save(); c.globalAlpha = out * U.clamp(k * 2); c.translate(w.x + w.width / 2, w.base); c.rotate(w.emph ? -0.08 : 0); c.scale(e, e); c.translate(-w.width / 2, 0);
      c.font = F(w.size, w); c.letterSpacing = (w.emph ? 0 : -0.02 * w.size) + "px";
      if (w.emph) { c.fillStyle = "#3b0d2e"; c.fillText(w.w, 4, 6); c.fillStyle = C.pink; c.fillText(w.w, 0, 0); }
      else { c.fillStyle = "rgba(20,8,60,0.5)"; c.fillText(w.t, 5, 7); c.fillStyle = "#ffffff"; c.fillText(w.t, 0, 0); }
      c.restore();
      // marker underline under emphasis
      if (w.emph) { c.save(); c.globalAlpha = out; marker(C.acid, 7); PVI.drawOn(c, PVI.wobble([[w.x, w.base + 18], [w.x + w.width * 0.5, w.base + 26], [w.x + w.width, w.base + 14]], 2, i), U.clamp(U.inv(w.t0 + 0.15, w.t0 + 0.45, S.lt))); c.restore(); }
    });
    c.restore();
    // hand-drawn arrow pointing at him
    c.save(); c.globalAlpha = out; marker(C.lilac, 6);
    const ax = hd.x1 + 170, ay = hd.cy - 40;
    PVI.drawOn(c, PVI.wobble([[ax + 120, ay - 60], [ax + 60, ay - 40], [ax + 10, ay], [ax - 60, ay + 30]], 2, 7), P(0.6, 0.35));
    PVI.drawOn(c, [[ax - 30, ay + 2], [ax - 62, ay + 31], [ax - 24, ay + 46]], P(0.95, 0.15));
    c.restore();
    PVI.grain(c, S, 0.1);
  },
});
