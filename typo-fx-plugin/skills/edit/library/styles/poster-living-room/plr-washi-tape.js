// Washi Tape: each word is typed onto its own torn strip of patterned washi tape, stuck crookedly across the shot; the key word gets a wide red strip.
VFX.style({
  id: "plr-washi-tape", name: "Washi Tape", bg: "living-room", collection: "poster", family: "emphasis",
  fonts: ["Courier Prime", "Special Elite"],
  desc: "Every spoken word is typed onto its own torn strip of patterned washi tape (stripes, dots, grids in sage, mustard, sky and pink) slapped crookedly over the shot above and below his face; the key word gets a wide tomato strip in bigger type.",
  use: "Journaling, planners, cute tips and soft, crafty lists.",
  needs: [],
  assets: PLR.A("grain.jpg"),
  render(c, S) {
    const P = PLR, out = P.out(S);
    const TAPES = [
      { col: "rgba(157,176,143,0.9)", stripe: "rgba(255,255,255,0.35)" }, { col: "rgba(232,177,58,0.9)", dots: "rgba(255,255,255,0.6)" },
      { col: "rgba(108,180,228,0.88)", grid: "rgba(255,255,255,0.35)" }, { col: "rgba(239,154,168,0.9)", stripe: "rgba(255,255,255,0.4)" },
      { col: "rgba(243,233,212,0.92)", dots: "rgba(200,70,50,0.45)" }, { col: "rgba(184,138,90,0.9)", grid: "rgba(255,255,255,0.25)" },
    ];
    const ms = U.layer("plr-measure", 8, 8).c;
    const L = P.memo("wa" + P.segKey(S), () => P.flow(ms, S.words, {
      maxW: 880, maxH: 1100, size: 84, min: 40, lh: 1.9, gap: 0.62, maxLines: 7, txt: w => P.bare(w.w).toUpperCase(),
      font: (s, w) => U.font(w.emph ? s * 1.35 : s, "Courier Prime", 700),
    }));
    let y = 360 + L.s, k = 0;
    L.lines.forEach((ln, li) => {
      y = P.skipHead(S, y, L.lh, 690, 990);
      const lx = 540 - ln.width / 2 + P.j(li + S.seed, 30);
      ln.items.forEach(it => {
        const w = it.w, idx = k++;
        const p = U.inv(w.t0 - 0.08, w.t0 + 0.12, S.lt); if (p <= 0) return;
        const fs = w.emph ? L.s * 1.35 : L.s;
        const tw = it.width + fs * 0.9, th = fs * 1.35, rot = P.j(idx * 2.9 + S.seed, 0.08);
        const tp = w.emph ? { col: "rgba(214,64,40,0.93)", stripe: "rgba(255,255,255,0.18)" } : TAPES[(idx * 5 + S.seed) % TAPES.length];
        const cx = lx + it.x + it.width / 2, cy = y - fs * 0.32;
        // tape is pulled across from the left
        const e = U.outCubic(p);
        c.save(); c.globalAlpha = out; c.beginPath(); c.rect(cx - tw, cy - th * 2, tw * 2 * e + 10, th * 4); c.clip();
        P.tape(c, cx, cy, tw, th, rot, Object.assign({ seed: idx * 7 + S.seed }, tp));
        c.translate(cx, cy); c.rotate(rot);
        c.font = it.f; c.textBaseline = "middle"; c.fillStyle = w.emph ? "#fff6e6" : "#221b16";
        c.fillText(it.t, -it.width / 2, fs * 0.04);
        c.restore();
      });
      y += L.lh;
    });
    P.grain(c, S, 0.07);
  },
});
