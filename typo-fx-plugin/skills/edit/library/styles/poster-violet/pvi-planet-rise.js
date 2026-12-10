// Planet Rise: the studio becomes space and a giant banded planet rises behind his legs with a
// glowing atmosphere; the line curves along the planet's horizon in big wide capitals.
VFX.style({
  id: "pvi-planet-rise", name: "Planet Rise", bg: "violet", collection: "poster", family: "layout",
  fonts: ["Tilt Warp", "Space Mono"],
  desc: "The wall becomes a starfield and a giant banded planet rises behind his legs with a mint-to-pink glowing atmosphere, while the line curves along the planet's horizon in big wide capitals, row above row, across his legs.",
  use: "Big-picture, 'new world' and launch lines; cinematic openers.",
  needs: ["cut"], assets: PVI.A("nebula.jpg", "grain.png"),
  render(c, S) {
    const C = PVI.C, out = PVI.out(S), neb = S.img(PVI.T + "nebula.jpg");
    const rise = U.outCubic(U.inv(0, 0.8, S.lt));
    // space
    c.save(); c.fillStyle = "rgba(6,3,22,0.82)"; c.fillRect(0, 0, 1080, 1920);
    if (neb) { c.globalAlpha = 0.6; c.globalCompositeOperation = "screen"; c.drawImage(neb, 0, 0, 1024, 600, -100, 150, 1300, 900); }
    c.restore();
    // planet
    const PR = 1100, pcx = 540, horizon = 1250 + (1 - rise) * 300, pcy = horizon + PR;
    c.save();
    c.globalCompositeOperation = "screen"; c.filter = "blur(30px)";
    c.beginPath(); c.arc(pcx, pcy, PR + 40, 0, Math.PI * 2); c.strokeStyle = "rgba(94,242,194,0.9)"; c.lineWidth = 50; c.stroke();
    c.filter = "blur(70px)"; c.strokeStyle = "rgba(255,61,154,0.7)"; c.lineWidth = 140; c.stroke();
    c.restore();
    c.save(); c.beginPath(); c.arc(pcx, pcy, PR, 0, Math.PI * 2); c.clip();
    const pg = c.createLinearGradient(0, horizon, 0, horizon + 600); pg.addColorStop(0, "#ff9a62"); pg.addColorStop(0.15, "#d13f8a"); pg.addColorStop(0.5, "#3a1a8a"); pg.addColorStop(1, "#120840"); c.fillStyle = pg; c.fillRect(0, horizon - 10, 1080, 700);
    // bands
    for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(pcx + Math.sin(S.t * 0.1 + i) * 40, pcy, PR * 1.1, PR - 30 - i * 26 - U.hash(i) * 14, 0, 0, Math.PI * 2); c.strokeStyle = `rgba(255,${180 - i * 10},${120 + i * 10},${0.25 - i * 0.02})`; c.lineWidth = 6 + U.hash(i * 3) * 14; c.stroke(); }
    // terminator shade
    const sh = c.createLinearGradient(0, 0, 1080, 0); sh.addColorStop(0, "rgba(8,3,30,0.55)"); sh.addColorStop(0.5, "rgba(8,3,30,0)"); sh.addColorStop(1, "rgba(8,3,30,0.4)"); c.fillStyle = sh; c.fillRect(0, horizon - 10, 1080, 700);
    c.restore();
    // stars
    c.save(); c.fillStyle = "#fff"; for (let i = 0; i < 120; i++) { const x = U.hash(i * 1.1) * 1080, y = 240 + U.hash(i * 2.3) * (horizon - 260); c.globalAlpha = 0.25 + 0.75 * U.hash(i * 5.7) * (0.6 + 0.4 * Math.sin(S.t * 3 + i)); c.fillRect(x, y, 2.5, 2.5); } c.restore();
    S.person(c);
    // curved lines of type on the horizon (centred on the planet), in front of him, his legs behind
    const F = s => U.font(s, "Tilt Warp", 400);
    const G = PVI.stack(c, S.words, { id: "prs", font: F, maxW: 960, maxH: 560, maxSize: 190, lh: 0.94, top: 300, gap: 0.2, upper: true, capH: 0.72 });
    const shift = (horizon - 30) - G.bottom;
    c.save(); c.textBaseline = "alphabetic"; c.textAlign = "center";
    G.lines.forEach((ln, li) => {
      const base = ln.base + shift + 10, r = pcy - base;
      ln.words.forEach(w => {
        const k = PVI.k(w, S.lt, 0.25); if (k <= 0) return;
        c.font = F(w.size);
        let x = w.x;
        [...w.t].forEach((ch, q) => {
          const cw = c.measureText(ch).width, xm = x + cw / 2; x += cw;
          const kk = U.clamp(U.inv(w.t0 - 0.04 + q * 0.015, w.t0 + 0.2 + q * 0.015, S.lt)); if (kk <= 0) return;
          const a = -Math.PI / 2 + (xm - pcx) / r;
          c.save(); c.translate(pcx + Math.cos(a) * r, pcy + Math.sin(a) * r); c.rotate(a + Math.PI / 2);
          c.globalAlpha = out * kk; c.translate(0, (1 - U.outCubic(kk)) * 40);
          c.shadowColor = "rgba(255,90,160,0.55)"; c.shadowBlur = 24;
          const g = c.createLinearGradient(0, -w.size * 0.75, 0, 0); g.addColorStop(0, "#ffffff"); g.addColorStop(1, w.emph ? C.acid : "#ffd2b8");
          c.fillStyle = g; c.fillText(ch, 0, 0);
          c.restore();
        });
      });
    });
    c.restore();
    // planet light on him: warm rim from below
    PVI.grain(c, S, 0.12);
  },
});
