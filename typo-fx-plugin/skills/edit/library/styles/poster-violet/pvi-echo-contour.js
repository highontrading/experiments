// Echo Contour: 60s psychedelic concert-poster lettering. Each word sits inside rippling concentric
// contour bands (pink, tangerine, acid, mint) that pulse outward while it is spoken, behind him.
VFX.style({
  id: "pvi-echo-contour", name: "Echo Contour", bg: "violet", collection: "poster", family: "emphasis",
  fonts: ["Sigmar"],
  desc: "Sixties concert-poster lettering behind him: every word is wrapped in concentric contour bands of pink, tangerine, acid and mint, and the word being spoken ripples its bands outward like a sound wave.",
  use: "Music, festival and 'feel it' lines; psychedelic emphasis on a key word.",
  needs: ["cut"], assets: PVI.A("grain.png"),
  render(c, S) {
    const C = PVI.C, out = PVI.out(S);
    const F = s => U.font(s, "Sigmar", 400);
    const G = PVI.stack(c, S.words, { id: "ech", font: F, maxW: 900, maxH: 1080, maxSize: 240, lh: 1.1, top: 330, gap: 0.42, capH: 0.72, upper: true });
    const act = U.activeIdx(S.words, S.lt);
    const bands = [C.pink, C.tang, C.acid, C.mint, "#7a4cff"];
    c.save(); c.fillStyle = "rgba(14,6,44,0.3)"; c.fillRect(0, 0, 1080, 1920); c.restore();
    c.save(); c.textBaseline = "alphabetic"; c.lineJoin = "round";
    // draw all contour bands first (widest to narrowest), then letters
    const shown = G.all.filter(w => PVI.k(w, S.lt, 0.2) > 0);
    const nb = 7;
    for (let b = nb; b >= 1; b--) {
      shown.forEach(w => {
        const ph = S.lt - w.t0, isA = w.i === act;
        const grow = U.outCubic(U.clamp(ph / 0.5));
        const nBands = isA ? nb : Math.min(nb, 3 + Math.floor(grow * 1));
        if (b > nBands) return;
        const shift = isA ? (S.lt * 3.5) : 0;
        const ci = Math.floor(((b + shift) % bands.length + bands.length) % bands.length);
        c.font = F(w.size); c.strokeStyle = bands[ci]; c.globalAlpha = out * U.clamp(grow * 2) * (isA ? 1 : 0.9);
        c.lineWidth = w.size * 0.075 * b * 2 * (isA ? 1 : 0.8) * U.lerp(0.4, 1, grow);
        c.strokeText(w.t, w.x, w.base);
      });
    }
    shown.forEach(w => {
      const k = PVI.k(w, S.lt, 0.2);
      c.font = F(w.size); c.globalAlpha = out * k;
      c.strokeStyle = "#160a40"; c.lineWidth = w.size * 0.06; c.strokeText(w.t, w.x, w.base);
      c.fillStyle = w.emph ? C.acid : C.cream; c.fillText(w.t, w.x, w.base);
    });
    c.restore();
    S.person(c);
    PVI.grain(c, S, 0.14);
  },
});
