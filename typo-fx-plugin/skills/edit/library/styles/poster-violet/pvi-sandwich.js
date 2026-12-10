// Type Sandwich: a giant justified stack of tall capitals where the lines alternate depth: odd
// lines pass behind him, even lines cross in front, so he is woven into the poster.
VFX.style({
  id: "pvi-sandwich", name: "Type Sandwich", bg: "violet", collection: "poster", family: "person",
  fonts: ["Oswald", "Space Mono"],
  desc: "A giant justified stack of tall capitals fills the frame and he is woven into it: acid lines pass behind him, cream lines cross in front of him with a soft cast shadow, building line by line.",
  use: "Bold personal-brand statements; 'I am the poster' magazine-cover hooks.",
  needs: ["cut"], assets: PVI.A("grain.png"),
  render(c, S) {
    const C = PVI.C, out = PVI.out(S);
    const F = s => U.font(s, "Oswald", 700);
    const G = PVI.stack(c, S.words, { id: "swc", font: F, maxW: 980, maxH: 1170, maxSize: 330, lh: 0.9, top: 305, gap: 0.14, ls: -0.01, upper: true, capH: 0.76, minLines: Math.min(4, S.words.length) });
    const drawLine = (ln, front) => {
      ln.words.forEach(w => {
        const k = PVI.k(w, S.lt, 0.28, 0.04); if (k <= 0) return;
        c.save(); c.font = F(w.size); c.letterSpacing = (-0.01 * w.size) + "px"; c.textBaseline = "alphabetic";
        c.beginPath(); c.rect(w.x - 10, w.base - w.size * 0.86, w.width + 20, w.size * 0.94); c.clip();
        const dy = (1 - U.outCubic(k)) * w.size * 0.8;
        c.globalAlpha = out;
        if (front) { c.shadowColor = "rgba(8,2,30,0.55)"; c.shadowBlur = 24; c.shadowOffsetY = 12; }
        c.fillStyle = w.emph ? C.pink : (front ? C.cream : C.acid);
        c.fillText(w.t, w.x, w.base + dy);
        c.restore();
      });
    };
    G.lines.forEach((ln, i) => { if (i % 2 === 0) drawLine(ln, false); });
    S.person(c);
    G.lines.forEach((ln, i) => { if (i % 2 === 1) drawLine(ln, true); });
    PVI.grain(c, S, 0.12);
  },
});
