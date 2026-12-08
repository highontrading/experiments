// Polaroid Toss: instant photos of corners of the room spin onto the wall behind him, each captioned in marker with the words just spoken.
VFX.style({
  id: "plr-polaroid-toss", name: "Polaroid Toss", bg: "living-room", collection: "poster", family: "kinetic",
  fonts: ["Permanent Marker", "Courier Prime"],
  desc: "Instant photos of the lamp, the prints and the books spin in and land in a messy pile on the wall behind him, each one captioned in fat marker with the words he just said.",
  use: "Stories, memories, lists of moments and 'a few things I learned' lines.",
  needs: ["cut"],
  assets: PLR.A("paper.jpg", "grain.jpg"),
  render(c, S) {
    const P = PLR, C = P.C, out = P.out(S);
    const pages = P.memo("ptp" + P.segKey(S), () => {
      const n = S.words.length, per = n <= 6 ? 1 : n <= 12 ? 2 : 3;
      const groups = []; for (let i = 0; i < n; i += per) groups.push(S.words.slice(i, i + per));
      return groups.slice(0, 7).concat(groups.length > 7 ? [] : []);
    });
    // landing slots in raw coords: three across the top, then flanking his head
    const SL = [[235, 470, -0.09], [545, 440, 0.05], [850, 480, -0.04], [200, 870, 0.07], [880, 880, -0.08], [400, 640, -0.03], [700, 660, 0.06]];
    // photo sources in raw coords (things in the room)
    const SRC = [[80, 640, 300], [250, 380, 260], [480, 140, 230], [690, 560, 260], [40, 830, 300], [500, 360, 220], [700, 240, 200]];
    const g = U.layer("plr-pt").c;
    const [ox, oy] = S.map(0, 0), z = S.zoom;
    const PWd = 330, IMG = 290, PHd = IMG + 20 + 112;
    const ms = U.layer("plr-measure", 8, 8).c;
    pages.forEach((pg, i) => {
      if (i >= SL.length) return;
      const w0 = pg[0], p = U.inv(w0.t0 - 0.08, w0.t0 + 0.32, S.lt); if (p <= 0) return;
      const e = U.outCubic(p);
      const [rx, ry, rot] = SL[i];
      const fromX = i % 2 ? 1300 : -300, fromY = 1700;
      const x = ox + z * (rx + (fromX - rx) * (1 - e)), y = oy + z * (ry + (fromY - ry) * (1 - e) * 0.6);
      g.save(); g.translate(x, y); g.rotate(rot + (1 - e) * (i % 2 ? 1.4 : -1.4)); g.scale(z * 0.98, z * 0.98);
      P.shadow(g, 22 - 10 * e + 10, 0.5, 10 + 30 * (1 - e), 3);
      g.fillStyle = "#f6f2e8"; g.fillRect(-PWd / 2, -PHd / 2, PWd, PHd); P.noShadow(g);
      const pt = P.img(S, "paper.jpg"); if (pt) { g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.4; g.fillStyle = P.pat(g, pt, 0.7, i * 70); g.fillRect(-PWd / 2, -PHd / 2, PWd, PHd); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; }
      // photo: a crop of the room, faded instant-film grade
      const [sx, sy, ss] = SRC[(i + S.seed) % SRC.length];
      const ix = -IMG / 2, iy = -PHd / 2 + 20;
      g.drawImage(S.footage, ox + z * sx, oy + z * sy, z * ss, z * ss, ix, iy, IMG, IMG);
      g.globalCompositeOperation = "soft-light"; g.fillStyle = "rgba(255,170,100,0.6)"; g.fillRect(ix, iy, IMG, IMG);
      g.globalCompositeOperation = "screen"; g.fillStyle = "rgba(40,30,60,0.25)"; g.fillRect(ix, iy, IMG, IMG);
      g.globalCompositeOperation = "source-over";
      const vg = g.createRadialGradient(0, iy + IMG / 2, IMG * 0.25, 0, iy + IMG / 2, IMG * 0.75); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(30,15,5,0.4)");
      g.fillStyle = vg; g.fillRect(ix, iy, IMG, IMG);
      g.strokeStyle = "rgba(0,0,0,0.15)"; g.lineWidth = 1; g.strokeRect(ix, iy, IMG, IMG);
      // marker caption, written on as each word is spoken
      const text = pg.map(w => w.w).join(" ");
      const fs = U.fit(ms, text, PWd - 40, 60, s => U.font(s, "Permanent Marker", 400), 24);
      g.font = U.font(fs, "Permanent Marker", 400); g.textBaseline = "middle";
      const tw = g.measureText(text).width; let tx = -tw / 2; const ty = iy + IMG + 56;
      pg.forEach((w, j) => {
        const ww = g.measureText(w.w).width, wp = U.inv(w.t0 - 0.03, w.t0 + 0.25, S.lt);
        if (wp > 0) { g.save(); g.beginPath(); g.rect(tx - 4, ty - fs, (ww + 8) * wp, fs * 2); g.clip(); g.fillStyle = w.emph ? "#c8321e" : "#1c1a22"; g.fillText(w.w, tx, ty); g.restore(); }
        if (w.emph && wp >= 1) P.strokes(g, [P.shUnder(tx, tx + ww, ty + fs * 0.5, i)], U.inv(w.t0 + 0.2, w.t0 + 0.5, S.lt), { col: "#c8321e", w: 4 });
        tx += ww + g.measureText(" ").width;
      });
      g.restore();
      if (i === 0 || i === 2) P.tape(g, x, y - z * PHd / 2, 120 * z, 36 * z, rot + 0.1, { seed: i, col: "rgba(235,224,200,0.8)" });
    });
    P.relight(g, S, 0.75);
    c.save(); c.globalAlpha = out; c.drawImage(g.canvas, 0, 0); c.restore();
    S.person(c);
    P.grain(c, S, 0.08);
  },
});
