// Eclipse Knockout: a huge acid-yellow disc hangs behind him; the line is punched OUT of the disc
// (dark sky shows through the letters) and flips to solid yellow wherever it leaves the disc.
VFX.style({
  id: "pvi-eclipse", name: "Eclipse Knockout", bg: "violet", collection: "poster", family: "inverse",
  fonts: ["Tilt Warp", "Space Mono"],
  desc: "A giant acid-yellow sun disc with a glowing corona hangs behind him; the words are punched out of the disc so the dark sky shows through them, and turn solid yellow wherever they run off its edge.",
  use: "Bold statements and contrarian takes; graphic, high-contrast hooks.",
  needs: ["cut"], assets: PVI.A("grain.png"),
  render(c, S) {
    const C = PVI.C, out = PVI.out(S);
    const k0 = U.outCubic(U.inv(0, 0.45, S.lt));
    const cx = S.head.cx, cy = S.head.cy + 300, R = 390 * (0.85 + 0.15 * k0);
    c.save(); c.fillStyle = `rgba(10,5,34,${0.6 * k0})`; c.fillRect(0, 0, 1080, 1920); c.restore();
    // corona
    c.save(); c.globalCompositeOperation = "screen"; c.globalAlpha = 0.8 * k0; c.filter = "blur(50px)"; c.fillStyle = "#ffe14a"; c.beginPath(); c.arc(cx, cy, R * 1.1, 0, Math.PI * 2); c.fill(); c.restore();
    const L = U.layer("pvi-ecl"), lc = L.c;
    lc.fillStyle = C.acid; lc.beginPath(); lc.arc(cx, cy, R, 0, Math.PI * 2); lc.fill();
    // subtle sun texture
    lc.globalCompositeOperation = "source-atop"; const sg = lc.createRadialGradient(cx - R * 0.3, cy - R * 0.3, 10, cx, cy, R); sg.addColorStop(0, "rgba(255,255,255,0.35)"); sg.addColorStop(1, "rgba(255,140,0,0.25)"); lc.fillStyle = sg; lc.fillRect(cx - R, cy - R, R * 2, R * 2);
    lc.globalCompositeOperation = "xor";
    const F = s => U.font(s, "Tilt Warp", 400);
    const G = PVI.stack(c, S.words, { id: "ecl", font: F, maxW: 1000, maxH: 1080, maxSize: 280, lh: 0.88, cy: U.clamp(cy, 860, 1000), gap: 0.18, ls: -0.02, upper: true, capH: 0.72 });
    lc.textBaseline = "alphabetic"; lc.fillStyle = C.acid;
    G.all.forEach(w => {
      const k = PVI.k(w, S.lt, 0.18, 0.03); if (k <= 0) return;
      lc.font = F(w.size); lc.letterSpacing = (-0.02 * w.size) + "px";
      lc.save(); lc.translate(w.x, w.base); const e = U.outCubic(k); lc.translate(0, (1 - e) * 40); lc.globalAlpha = 1;
      lc.fillText(w.t, 0, 0); lc.restore();
    });
    c.save(); c.globalAlpha = out * k0; c.drawImage(L.cv, 0, 0); c.restore();
    // emphasis words get a hot-pink underline bar
    G.all.forEach(w => { if (!w.emph) return; const k = PVI.k(w, S.lt, 0.3, -0.05); if (k <= 0) return; c.fillStyle = C.pink; c.globalAlpha = out; c.fillRect(w.x, w.base + w.size * 0.06, w.width * U.outCubic(k), w.size * 0.07); c.globalAlpha = 1; });
    S.person(c);
    c.save(); c.globalAlpha = 0.7 * out * k0; c.fillStyle = C.acid; c.font = U.font(20, "Space Mono", 700); c.letterSpacing = "4px"; c.textAlign = "center";
    c.fillText("TOTALITY  ·  04:12:26", 540, 1478); c.restore();
    PVI.grain(c, S, 0.12);
  },
});
