// Film Print: the frame turns into a grainy 35 mm theatrical one-sheet: warm printed highlights, lifted blacks,
// halation and gate weave, a billing block on top and the line as the film's title in soft-serif capitals.
VFX.style({
  id: "pcs-film-print", name: "Film Print", bg: "chair-studio", family: "format", collection: "poster",
  fonts: ["Fraunces", "Bebas Neue", "Inter"],
  desc: "The shot is printed like a grainy 35 mm film poster with halation and warm highlights; a billing block sits on top and the line builds as the film title in soft-serif capitals.",
  use: "Story openers, 'main character' moments and anything cinematic.",
  needs: [], assets: [PCS.TEX("grain.png")],
  render(c, S) {
    const C = PCS.C, ex = PCS.exit(S);
    const k = U.smooth(0, 0.4, S.lt);
    // print grade: warm highlights, cool lifted shadows, slight fade + gate weave
    const wx = Math.round(U.noise1(S.t * 6) * 2), wy = Math.round(U.noise1(S.t * 5 + 9) * 2);
    c.save(); c.filter = `contrast(${1 + 0.12 * k}) saturate(${1 - 0.15 * k}) sepia(${0.22 * k})`; c.drawImage(S.footage, wx, wy); c.restore();
    c.save(); c.globalCompositeOperation = "lighten"; c.fillStyle = `rgba(36,46,58,${0.9 * k})`; c.fillRect(0, 0, S.W, S.H); c.restore();       // lifted blacks
    // halation: red-orange glow around highlights
    c.save(); c.globalCompositeOperation = "screen"; c.globalAlpha = 0.16 * k; c.filter = "blur(18px) sepia(1) saturate(4) hue-rotate(-25deg)"; c.drawImage(S.footage, 0, 0); c.restore();
    PCS.vignette(c, S, 0.38 * k);
    // bottom fade for the title block
    const g = c.createLinearGradient(0, 960, 0, 1600); g.addColorStop(0, "rgba(16,20,24,0)"); g.addColorStop(1, `rgba(16,20,24,${0.78 * k})`);
    c.fillStyle = g; c.fillRect(0, 960, S.W, 960);
    // billing block (top)
    const a = U.smooth(0.05, 0.5, S.lt) * ex;
    c.save(); c.globalAlpha = a; c.fillStyle = "#2b2520"; c.textAlign = "center";
    c.font = U.font(30, "Bebas Neue", 400); c.letterSpacing = "9px";
    c.fillText("A STUDIO SESSIONS PICTURE", S.W / 2, 336);
    c.font = U.font(19, "Inter", 600); c.letterSpacing = "5px"; c.globalAlpha = a * 0.75;
    c.fillText("SHOT ON ONE CHAIR  ·  IN ONE ROOM  ·  IN ONE TAKE", S.W / 2, 372); c.restore();
    // the title: soft serif caps, stacked, bottom-centred over the fade
    const fontAt = (w, s) => U.font(s, "Fraunces", w.emph ? 800 : 600, w.emph ? "italic" : "normal");
    const words = S.words.map(w => ({ ...w, w: w.w.toUpperCase() }));
    const B = PCS.memo("film|" + S.text, () => PCS.fitBlock(c, words, 920, 420, fontAt, { gapK: 0.24, lhK: 0.96, max: 150, maxLines: 4, sp: 1 }));
    const yb = 1430 - B.height;
    c.textBaseline = "alphabetic";
    B.lines.forEach((ln, li) => {
      const y = yb + li * B.lh + B.size * 0.8, x0 = (S.W - ln.width) / 2;
      ln.words.forEach(w => {
        const e = U.outCubic(PCS.inn(w, S, 0.5)); if (e <= 0) return;
        c.save(); c.globalAlpha = ex * e; c.font = fontAt(w, B.size); c.letterSpacing = "1px";
        if (e < 1) c.filter = `blur(${((1 - e) * 6).toFixed(1)}px)`;
        c.shadowColor = "rgba(255,120,60,0.35)"; c.shadowBlur = 10;                              // halation on the title
        c.fillStyle = w.emph ? "#ffb08a" : "#f6eedd"; c.fillText(w.w, x0 + w.x, y); c.restore();
      });
    });
    // credits line + release date
    const last = S.words[S.words.length - 1], a2 = U.smooth(last.t0, last.t0 + 0.5, S.lt) * ex;
    c.save(); c.globalAlpha = a2 * 0.8; c.fillStyle = "#f3ead8"; c.textAlign = "center"; c.font = U.font(15, "Inter", 600); c.letterSpacing = "2px";
    c.fillText("DIRECTED BY THE VOICE  ·  WRITTEN BY THE SCRIPT  ·  SCORE BY SILENCE", S.W / 2, 1472);
    c.font = U.font(26, "Bebas Neue", 400); c.letterSpacing = "8px"; c.fillText("IN CINEMAS THIS WINTER", S.W / 2, 1510); c.restore();
    PCS.grain(c, S, 0.32, "overlay", 1.4);
    PCS.grain(c, S, 0.12, "soft-light", 2.2);
  },
});
