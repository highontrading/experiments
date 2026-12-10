// Gallery placard: a museum wall label pinned to the studio wall; the spoken line becomes its description.
VFX.style({
  id: "cs-placard", name: "Gallery Placard", bg: "chair-studio", family: "format",
  fonts: ["Instrument Sans", "Instrument Serif", "IBM Plex Mono"],
  desc: "A small off-white museum label sits on the wall beside the sitter with title, year and materials; the voiceover writes itself in as the label text.",
  use: "Describing a product, outfit or piece of work as if it were in an exhibition.",
  needs: [],
  render(c, S) {
    const ex = CS.exit(S), edge = CS.edge(S);
    // anchored to the wall (raw coords), clamped into the safe zone
    let [px, py] = S.map(92, 470);
    const cw = Math.min(460, Math.max(320, edge(py, py + 560) - 46 - Math.max(70, px)));
    px = U.clamp(px, 70, 1010 - cw); py = U.clamp(py, 360, 900);
    const pad = 30, size = 38, lh = 50;
    const font = w => U.font(size, "Instrument Sans", w.emph ? 600 : 400);
    c.font = font({});
    const lines = U.lines(c, S.words, cw - pad * 2, size * 0.27, font);
    const ch = pad + 150 + lines.length * lh + 70;
    const a = U.outCubic(U.inv(0, 0.4, S.lt)) * ex;
    c.save(); c.globalAlpha = a; c.translate(0, (1 - a) * 16);
    c.shadowColor = "rgba(30,40,50,0.22)"; c.shadowBlur = 18; c.shadowOffsetX = 4; c.shadowOffsetY = 8;
    c.fillStyle = CS.paper; c.fillRect(px, py, cw, ch);
    c.shadowColor = "transparent";
    // header
    c.fillStyle = CS.ink; c.textBaseline = "alphabetic";
    c.font = U.font(36, "Instrument Sans", 600); c.fillText("The Sitter", px + pad, py + pad + 32);
    c.font = U.font(34, "Instrument Serif", 400, "italic"); c.fillStyle = CS.ink2; c.fillText("Untitled, 2026", px + pad, py + pad + 76);
    CS.meta(c, "WALNUT, LINEN, COTTON", px + pad, py + pad + 112, { size: 15, a: 0.75, sp: 2.5 });
    c.fillStyle = CS.ink; c.globalAlpha = a * 0.35; c.fillRect(px + pad, py + pad + 132, cw - pad * 2, 1); c.globalAlpha = a;
    // description: words write in
    lines.forEach((ln, li) => ln.words.forEach(w => {
      const e = U.outCubic(U.inv(w.t0 - 0.08, w.t0 + 0.25, S.lt)); if (e <= 0) return;
      c.globalAlpha = a * e; c.font = font(w); c.fillStyle = w.emph ? CS.walnut : CS.ink;
      c.fillText(w.w, px + pad + w.x, py + pad + 150 + size + li * lh + (1 - e) * 8);
    }));
    c.globalAlpha = a;
    CS.meta(c, "CAT. " + (100 + S.index * 7 + 3), px + pad, py + ch - pad + 4, { size: 14, a: 0.55, sp: 2 });
    c.fillStyle = CS.orange; c.beginPath(); c.arc(px + cw - pad - 6, py + ch - pad - 1, 6, 0, Math.PI * 2); c.fill();
    c.restore();
  },
});
