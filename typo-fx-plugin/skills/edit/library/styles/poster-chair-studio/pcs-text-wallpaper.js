// Text Wallpaper: the backdrop becomes wallpaper printed with the line in tiny tone-on-tone capitals, row after
// row, every word filling in across all rows as it is spoken; the key word stands huge in tomato behind him.
VFX.style({
  id: "pcs-text-wallpaper", name: "Text Wallpaper", bg: "chair-studio", family: "person", collection: "poster",
  fonts: ["Inter", "Playfair Display"],
  desc: "The seamless turns into wallpaper printed with the line in tiny slate capitals row after row, each spoken word filling every row at once, with the key word huge in tomato italic behind the sitter.",
  use: "Mantras, repeated phrases and personal-brand slogans.",
  needs: ["cut"], assets: [PCS.TEX("grain.png")],
  render(c, S) {
    const C = PCS.C, ex = PCS.exit(S), hd = S.head, hero = PCS.heroSet(S);
    const rows = 30, rh = 1640 / rows, fs = 25;
    c.save(); c.beginPath(); c.rect(0, 0, S.W, S.H); c.rect(0, 190, 560, 125); c.clip("evenodd");
    c.globalAlpha = ex; c.font = U.font(fs, "Inter", 800); c.textBaseline = "alphabetic"; c.letterSpacing = "1.5px";
    const parts = S.words.map(w => PCS.clean(w.w).toUpperCase());
    const widths = parts.map(p => c.measureText(p + " ").width);
    const unit = widths.reduce((a, b) => a + b, 0) + c.measureText("— ").width;
    for (let r = 0; r < rows; r++) {
      const y = 250 + r * rh;
      let x = -((r * 173.7 + S.t * (r % 2 ? 14 : -14)) % unit) - unit;
      while (x < S.W) {
        parts.forEach((p, i) => {
          const w = S.words[i], a = U.outCubic(PCS.inn(w, S, 0.25, 0.04 - r * 0.008));
          if (a > 0) { c.globalAlpha = ex * a * (hero.has(i) ? 0.9 : 0.5); c.fillStyle = hero.has(i) ? C.tomato : C.slateDp; c.fillText(p, x, y); }
          x += widths[i];
        });
        c.globalAlpha = ex * 0.4; c.fillStyle = C.slateDp; c.fillText("—", x, y); x += c.measureText("— ").width;
      }
    }
    c.restore(); c.letterSpacing = "0px";
    // giant key word behind him
    const hw = S.words.find(w => hero.has(w.i)), word = PCS.clean(PCS.strip(hw.w)).toLowerCase();
    const e = U.outExpo(PCS.inn(hw, S, 0.6));
    if (e > 0) {
      const size = PCS.fitW(c, word, 980, 420, s => U.font(s, "Playfair Display", 900, "italic"), -4);
      c.save(); c.globalAlpha = ex * e; c.font = U.font(size, "Playfair Display", 900, "italic"); c.letterSpacing = "-4px"; c.textAlign = "center";
      // knock the wallpaper out behind the word, then the word
      const by = Math.max(320 + size * 0.75, hd.y0 + hd.h * 0.45);
      c.fillStyle = C.tomato; c.fillText(word, S.W / 2, by + (1 - e) * 40);
      c.restore(); c.letterSpacing = "0px";
    }
    S.person(c);
    PCS.grain(c, S, 0.1);
  },
});
