// Sound Rings: concentric psychedelic rings pulse out from behind his head with the voice: each
// ring is born at the loudness of that moment (thick and bright when loud, thin when quiet).
VFX.style({
  id: "pvi-sound-rings", name: "Sound Rings", bg: "violet", collection: "poster", family: "voice",
  fonts: ["Titan One", "Space Mono"],
  desc: "Thick 70s rings in acid, tangerine, pink and mint ripple outward from behind his head in time with the real voice, each one as thick as the voice was loud, while the spoken word bounces with the same loudness.",
  use: "Podcast clips, music talk and any line where the voice itself is the hook.",
  needs: ["cut"], assets: PVI.A("grain.png"),
  render(c, S) {
    const C = PVI.C, out = PVI.out(S);
    const cx = S.head.cx, cy = S.head.cy;
    const cols = [C.acid, C.tang, C.pink, C.mint, C.lav];
    const k0 = U.outCubic(U.inv(0, 0.35, S.lt));
    c.save(); c.fillStyle = `rgba(14,6,44,${0.35 * k0})`; c.fillRect(0, 0, 1080, 1920); c.restore();
    // rings born every 0.11 s at the voice loudness of that moment
    const dt = 0.11, speed = 520, life = 2.6, segT0 = S.t - S.lt;
    const kNow = Math.floor(S.t / dt);
    c.save(); c.globalAlpha = out;
    for (let k = kNow; k > kNow - Math.ceil(life / dt); k--) {
      const tb = k * dt; if (tb < segT0) break;
      const age = S.t - tb, r = 70 + age * speed;
      const a = S.amp(tb); if (a < 0.06) continue;
      const lw = 6 + a * 46;
      c.globalAlpha = out * U.clamp(1 - age / life) * (0.5 + 0.5 * a);
      c.strokeStyle = cols[((k % 5) + 5) % 5]; c.lineWidth = lw;
      c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke();
    }
    c.restore();
    // steady thin guide rings
    c.save(); c.strokeStyle = "rgba(230,220,255,0.15)"; c.lineWidth = 1.5; for (let r = 160; r < 1300; r += 90) { c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke(); } c.restore();
    c.save(); c.globalAlpha = 0.6; c.filter = "blur(16px) brightness(0)"; c.drawImage(S.personCanvas, 0, 0); c.restore();
    S.person(c);
    // the line: stacked chunky type, active word bouncing with the voice
    const F = s => U.font(s, "Titan One", 400);
    const G = PVI.stack(c, S.words, { id: "snd", font: F, maxW: 940, maxH: 520, maxSize: 190, lh: 0.98, cy: 1200, gap: 0.24, upper: true, capH: 0.72 });
    const act = U.activeIdx(S.words, S.lt), amp = S.amp();
    c.save(); c.textBaseline = "alphabetic"; c.lineJoin = "round";
    G.all.forEach(w => {
      const k = PVI.k(w, S.lt, 0.2); if (k <= 0) return;
      const isA = w.i === act, s = isA ? 1 + amp * 0.16 : 1;
      c.save(); c.globalAlpha = out * k; c.translate(w.x + w.width / 2, w.base); c.scale(s, s); c.translate(-w.width / 2, 0);
      c.font = F(w.size);
      c.strokeStyle = "#1b0f4d"; c.lineWidth = w.size * 0.16; c.strokeText(w.t, 0, 0);
      c.fillStyle = isA ? cols[w.i % 4] : (w.emph ? C.acid : C.cream); c.fillText(w.t, 0, 0);
      c.restore();
    });
    c.restore();
    // level meter readout
    c.save(); c.globalAlpha = 0.75 * out; c.fillStyle = C.lilac; c.font = U.font(20, "Space Mono", 700); c.letterSpacing = "3px";
    c.fillText("VOX " + String(Math.round(amp * 99)).padStart(2, "0") + " dB", 72, 1470);
    for (let i = 0; i < 16; i++) { c.fillStyle = i / 16 < amp ? (i > 12 ? C.pink : C.acid) : "rgba(230,220,255,0.2)"; c.fillRect(300 + i * 20, 1452, 14, 22); }
    c.restore();
    PVI.grain(c, S, 0.12);
  },
});
