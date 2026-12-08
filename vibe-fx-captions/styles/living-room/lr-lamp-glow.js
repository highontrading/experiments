// Lamp Glow: the room dims, then each word switches on like a warm bulb, flickers, blooms and lights the room around it.
VFX.style({
  id: "lr-lamp-glow", name: "Lamp Glow", bg: "living-room", family: "material",
  fonts: ["Prata"],
  desc: "The room dims a little; every word switches on like a warm filament with a flicker and a bloom, and the lamps in the room brighten as the sentence fills with light.",
  use: "Evening routines, cosy home content and gentle, emotional lines.",
  needs: [],
  render(c, S) {
    const pages = LR.pages(S.words, { max: 6, chars: 26 });
    const pg = LR.pageAt(pages, S.lt); if (!pg) return;
    const out = LR.out(S);
    const F = s => U.font(s, "Prata", 400);
    const L = LR.layout(c, pg.words, 880, 104, F, 2, 54);
    const lh = L.size * 1.14, cy = 1270, y0 = cy - (L.lines.length - 1) * lh / 2 + L.size * 0.34;
    // how many words are lit (drives room light)
    let lit = 0; pg.words.forEach(w => lit += U.inv(w.t0, w.t0 + 0.3, S.lt));
    const litF = lit / pg.words.length;
    const dim = U.smooth(0, 0.4, S.lt) * out;
    c.fillStyle = `rgba(10,6,3,${0.42 * dim})`; c.fillRect(0, 0, 1080, 1920);
    // scene lamps respond
    const la = S.map(LR.SCENE.lampOrange.glow[0], LR.SCENE.lampOrange.glow[1] - 10), lb = S.map(LR.SCENE.lampWhite.glow[0], LR.SCENE.lampWhite.glow[1]);
    LR.glow(c, la[0], la[1], 300 * S.zoom, "255,140,50", (0.15 + 0.4 * litF) * out, "screen");
    LR.glow(c, lb[0], lb[1], 280 * S.zoom, "255,200,130", (0.12 + 0.3 * litF) * out, "screen");
    LR.glow(c, 540, cy, 760, "255,150,60", 0.22 * litF * out, "screen");
    c.textBaseline = "alphabetic";
    L.lines.forEach((ln, li) => {
      const x0 = 540 - ln.width / 2, y = y0 + li * lh;
      ln.words.forEach(w => {
        const k = U.inv(w.t0 - 0.04, w.t0 + 0.3, S.lt); if (k <= 0) return;
        // deterministic filament flicker during the first 0.2 s
        const fT = S.lt - w.t0 + 0.04;
        let on = fT < 0.22 ? (U.hash(Math.floor(fT * 40) + w.i * 9) > 0.45 ? 1 : 0.25) : 1;
        const heat = U.clamp(k * 1.4);
        const x = x0 + w.x;
        c.save(); c.font = F(L.size);
        // bloom
        c.globalCompositeOperation = "screen"; c.globalAlpha = out * on * heat;
        c.filter = "blur(18px)"; c.fillStyle = "rgba(255,140,40,0.95)"; c.fillText(w.w, x, y);
        c.filter = "blur(6px)"; c.fillStyle = "rgba(255,190,100,0.9)"; c.fillText(w.w, x, y);
        c.filter = "none"; c.globalCompositeOperation = "source-over";
        // core: from dull ember to white-hot cream
        const r = 255, g = Math.round(150 + 95 * heat), b = Math.round(70 + 150 * heat);
        c.fillStyle = w.emph ? `rgb(255,${Math.round(170 + 40 * heat)},${Math.round(80 + 40 * heat)})` : `rgb(${r},${g},${b})`;
        c.globalAlpha = out * (0.35 + 0.65 * on);
        c.fillText(w.w, x, y);
        c.restore();
        // light pool on the room right under the word
        LR.glow(c, x + w.width / 2, y - L.size * 0.3, w.width * 0.9 + 60, "255,160,70", 0.22 * heat * on * out, "screen");
      });
    });
  },
});
