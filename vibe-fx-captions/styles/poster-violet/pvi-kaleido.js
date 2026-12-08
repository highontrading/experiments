// Kaleidoscope: the word being spoken is mirrored into a turning 16-segment kaleidoscope that fills
// the wall behind him; the line stacks up crisp in Monoton disco lettering over his legs.
VFX.style({
  id: "pvi-kaleido", name: "Kaleidoscope", bg: "violet", collection: "poster", family: "kinetic",
  fonts: ["Monoton", "Bungee"],
  desc: "Each spoken word is shattered into a slowly turning sixteen-segment kaleidoscope of acid, pink and mint that fills the wall behind him, while the line stacks up crisp in seventies disco lettering over his legs.",
  use: "Trippy music edits, festival recaps and 'my brain right now' lines.",
  needs: ["cut"], assets: PVI.A("grain.png"),
  render(c, S) {
    const C = PVI.C, out = PVI.out(S);
    const act = Math.max(0, U.activeIdx(S.words, S.lt)), aw = S.words[act];
    const cx = S.head.cx, cy = S.head.cy + 120;
    // source strip along the wedge's radial axis (x = radius): shapes + the active word
    const N = 8, half = Math.PI / N, Rm = 1500;
    const src = U.layer("pvi-kal-src", 1500, 700), sc = src.c;   // y centre 350 = wedge axis
    const ph = S.lt - (aw ? aw.t0 : 0);
    const cols = [C.acid, C.pink, C.mint, C.tang];
    sc.fillStyle = "#1b0f4d"; sc.fillRect(0, 0, 1500, 700);
    // concentric stripes
    for (let r = 0; r < 1500; r += 70) { sc.fillStyle = (r / 70) % 2 ? "#2c1878" : "#1b0f4d"; sc.fillRect(r + (S.t * 40) % 70, 0, 35, 700); }
    for (let i = 0; i < 9; i++) { const r = 120 + ((i * 160 + S.t * 60) % 1400); sc.fillStyle = cols[(i + act) % 4]; sc.beginPath(); sc.arc(r, 350 + Math.sin(i * 2 + S.t) * r * 0.25, 14 + r * 0.04, 0, Math.PI * 2); sc.fill(); }
    if (aw) {
      const t = aw.w.toUpperCase();
      const fs = U.fit(sc, t, 640, 190, s => U.font(s, "Bungee", 400), 50);
      sc.font = U.font(fs, "Bungee", 400); sc.textBaseline = "middle"; sc.textAlign = "left";
      const x0 = 200 + (1 - U.outCubic(U.clamp(ph / 0.4))) * 300;
      sc.lineWidth = 8; sc.strokeStyle = "#fff"; sc.lineJoin = "round"; sc.strokeText(t, x0, 350 - fs * 0.2);
      sc.fillStyle = cols[act % 4]; sc.fillText(t, x0, 350 - fs * 0.2);
    }
    const rot = S.t * 0.22;
    const k0 = U.outCubic(U.inv(0, 0.4, S.lt));
    c.save(); c.globalAlpha = k0; c.translate(cx, cy); c.rotate(rot);
    for (let i = 0; i < N * 2; i++) {
      c.save(); c.rotate(i * half); if (i % 2) c.scale(1, -1);
      c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, Rm, -0.002, half + 0.004); c.closePath(); c.clip();
      c.drawImage(src.cv, 0, -350);
      c.restore();
    }
    c.restore();
    // tunnel shading + ring
    c.save(); const g = c.createRadialGradient(cx, cy, 30, cx, cy, 1000); g.addColorStop(0, "rgba(20,8,60,0.6)"); g.addColorStop(0.25, "rgba(20,8,60,0)"); g.addColorStop(1, "rgba(10,4,30,0.5)"); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); c.restore();
    c.save(); c.globalAlpha = 0.55 * k0; c.filter = "blur(20px) brightness(0)"; c.drawImage(S.personCanvas, 0, 0); c.restore();
    S.person(c);
    // the line in Monoton
    const F = s => U.font(s, "Monoton", 400);
    const G = PVI.stack(c, S.words, { id: "kal", font: F, maxW: 980, maxH: 640, maxSize: 210, lh: 0.96, cy: 1170, minLines: 3, gap: 0.2, upper: true, capH: 0.72 });
    c.save(); c.textBaseline = "alphabetic";
    G.all.forEach(w => {
      const k = PVI.k(w, S.lt, 0.25); if (k <= 0) return;
      c.font = F(w.size); c.globalAlpha = out * k;
      c.fillStyle = "#1b0f4d"; c.fillText(w.t, w.x + 6, w.base + 7);
      c.shadowColor = w.emph ? C.acid : C.pink; c.shadowBlur = 22 * (1.5 - k);
      c.fillStyle = w.emph ? C.acid : "#fff6ea"; c.fillText(w.t, w.x, w.base + (1 - U.outCubic(k)) * 24);
      c.shadowBlur = 0;
    });
    c.restore();
    PVI.grain(c, S, 0.12);
  },
});
