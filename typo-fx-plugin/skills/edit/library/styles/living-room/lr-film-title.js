// Film Grain Title: a seventies film title: warm grade, grain, gate weave, flicker, halation and a light leak; words expose in.
VFX.style({
  id: "lr-film-title", name: "Film Grain Title", bg: "living-room", family: "material",
  fonts: ["Abril Fatface", "Courier Prime"],
  desc: "The shot turns into warm seventies film stock with grain, flicker and a drifting light leak, and fat serif words burn in with red halation.",
  use: "Nostalgic stories, throwbacks and 'back in the day' moments, or a cinematic hook.",
  needs: [],
  render(c, S) {
    const pages = LR.pages(S.words, { max: 5, chars: 22 });
    const pg = LR.pageAt(pages, S.lt); if (!pg) return;
    const out = LR.out(S);
    const f = Math.floor(S.t * 24);
    // grade: warm, lifted blacks, a little faded
    c.save(); c.globalCompositeOperation = "soft-light"; c.fillStyle = "rgba(255,170,90,0.45)"; c.fillRect(0, 0, 1080, 1920); c.restore();
    c.save(); c.globalCompositeOperation = "lighten"; c.fillStyle = "rgba(42,26,18,1)"; c.fillRect(0, 0, 1080, 1920); c.restore();
    // flicker
    const fl = 0.04 * U.hash(f * 1.7);
    c.fillStyle = `rgba(255,230,190,${fl})`; c.fillRect(0, 0, 1080, 1920);
    // light leak drifting on the right edge
    const lx = 1000 + Math.sin(S.t * 0.7) * 80, ly = 700 + Math.cos(S.t * 0.5) * 300;
    LR.glow(c, lx, ly, 520, "255,90,30", 0.35, "screen");
    LR.glow(c, lx + 60, ly + 80, 260, "255,190,90", 0.25, "screen");
    LR.vignette(c, 0.7, 0.4);
    // gate weave offset
    const gx = U.noise1(S.t * 3.1) * 2.2, gy = U.noise1(S.t * 2.3 + 9) * 3;
    const F = s => U.font(s, "Abril Fatface", 400);
    const L = LR.layout(c, pg.words, 880, 132, F, 2, 60);
    const lh = L.size * 1.05, cy = 1270, y0 = cy - (L.lines.length - 1) * lh / 2 + L.size * 0.34;
    c.textBaseline = "alphabetic";
    L.lines.forEach((ln, li) => {
      const x0 = 540 - ln.width / 2, y = y0 + li * lh;
      ln.words.forEach(w => {
        const k = U.inv(w.t0 - 0.05, w.t0 + 0.3, S.lt); if (k <= 0) return;
        const exp = U.pulse(S.lt, w.t0 - 0.05, 0.3); // over-exposure flash
        const x = x0 + w.x + gx, yy = y + gy;
        c.save(); c.font = F(L.size); c.globalAlpha = out * U.clamp(k * 2.5);
        // halation
        c.filter = "blur(10px)"; c.fillStyle = `rgba(255,70,30,${0.55 + 0.4 * exp})`; c.fillText(w.w, x, yy); c.filter = "none";
        c.fillStyle = exp > 0.05 ? "#fffaf0" : (w.emph ? "#ffc165" : "#fff0d6");
        c.fillText(w.w, x, yy);
        c.restore();
      });
    });
    // emulsion dust and a hair, then grain
    for (let i = 0; i < 6; i++) {
      const sd = f * 13 + i;
      if (U.hash(sd) > 0.55) continue;
      c.fillStyle = U.hash(sd + 1) > 0.5 ? "rgba(255,245,230,0.5)" : "rgba(20,10,5,0.5)";
      c.beginPath(); c.arc(U.hash(sd + 2) * 1080, U.hash(sd + 3) * 1920, 1 + U.hash(sd + 4) * 3, 0, 7); c.fill();
    }
    if (U.hash(Math.floor(S.t * 2) * 7.1) > 0.6) { c.strokeStyle = "rgba(20,10,5,0.35)"; c.lineWidth = 1.2; const hx = U.hash(Math.floor(S.t * 2)) * 1000; c.beginPath(); c.moveTo(hx, 400); c.bezierCurveTo(hx + 30, 480, hx - 20, 520, hx + 10, 600); c.stroke(); }
    LR.grain(c, S, 0.28);
  },
});
