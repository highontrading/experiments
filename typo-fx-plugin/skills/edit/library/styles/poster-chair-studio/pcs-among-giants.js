// Among Giants: the key word lands as giant warm-white plaster letters standing on the studio floor in front
// of the sitter, hiding his feet, with real contact shadows; the full line is set as an italic serif lockup above.
VFX.style({
  id: "pcs-among-giants", name: "Among Giants", bg: "chair-studio", family: "person", collection: "poster",
  fonts: ["Anton", "Instrument Serif", "Inter"],
  desc: "The key word drops in as giant plaster letters that stand on the studio floor in front of the sitter with soft contact shadows, while the line builds as an italic serif lockup above.",
  use: "One-word takeaways and brand words that should feel like a physical set piece.",
  needs: ["cut"], assets: [PCS.TEX("plaster.jpg"), PCS.TEX("grain.png")],
  render(c, S) {
    const C = PCS.C, ex = PCS.exit(S), hd = S.head, hero = PCS.heroSet(S);
    const hw = S.words.find(w => hero.has(w.i)), word = PCS.clean(PCS.strip(hw.w)).toUpperCase();
    // lockup above (behind him)
    const fontAt = (w, s) => hero.has(w.i) ? U.font(s, "Instrument Serif", 400, "italic") : U.font(s, "Instrument Serif", 400);
    const zones = PCS.zonesAround(S, { top: 310, bandEnd: hd.y0 - 6, colEnd: 1020, x0: 66, x1: 1014, gap: 24, bandAlign: "left" });
    const B = PCS.memo("giants|" + S.text + "|" + PCS.zkey(zones), () => PCS.zoneFlow(c, S.words, zones, fontAt, { lhK: 0.92, gapK: 0.22, heroK: 1.0, max: 150, capK: 0.78 }));
    B.lines.forEach(ln => ln.words.forEach(w => {
      const e = U.outCubic(PCS.inn(w, S, 0.35)); if (e <= 0) return;
      c.save(); c.globalAlpha = ex * e; c.font = fontAt(w, ln.size); c.fillStyle = hero.has(w.i) ? C.tomato : C.ink;
      c.fillText(w.w, w.x, ln.y + (1 - e) * 16); c.restore();
    }));
    S.person(c);
    // the giants: letters stand on the floor in front of his feet
    const base = Math.min(1640, PCS.y(S, 1660));
    const fs = Math.min(540, PCS.fitW(c, word, 990, 540, s => U.font(s, "Anton", 400), 10));
    c.font = U.font(fs, "Anton", 400); c.letterSpacing = "10px";
    const total = c.measureText(word).width; c.letterSpacing = "0px";
    let x = (S.W - total) / 2;
    const letters = [...word].map(ch => { c.font = U.font(fs, "Anton", 400); const wd = c.measureText(ch).width + 10; const o = { ch, x }; x += wd; o.w = wd; return o; });
    const t0 = hw.t0 - 0.05;
    letters.forEach((L, k) => {
      const lt = S.lt - t0 - k * 0.07; if (lt <= 0) return;
      const drop = 1 - U.clamp(U.spring(lt, 16, 0.55), 0, 1.15);            // falls from above and settles
      const T = PCS.textCanvas(L.ch, U.font(fs, "Anton", 400), { pad: 16 });
      const y = base + drop * -520;
      const land = U.clamp(1 - drop * 3);
      c.save(); c.globalAlpha = ex;
      // contact shadow + long soft shadow falling back and right onto the floor
      PCS.contact(c, L.x + L.w / 2 + 10, base + 4, L.w * 0.62, 16, 0.55 * land);
      PCS.shadow(c, T.cv, L.x - T.ox, base - T.base, { blur: 14, alpha: 0.22 * land, m: [1, 0, 0.55, -0.32, 0, T.base * 1.32 - 4] });
      PCS.solid(c, S, T, L.x, y, { key: "giant|" + L.ch + "|" + Math.round(fs), depth: fs * 0.2, dir: [0.35 * (L.x + L.w / 2 - 540) / 540, -1], sideA: "#7d766b", sideB: "#d9d2c5",
        face: { bevel: Math.max(5, fs * 0.018), profile: "chisel", color: [244, 239, 230], tex: "plaster.jpg", texMul: 0.45, amb: 0.62, diff: 0.42, ao: 0.15 } });
      c.restore();
    });
    PCS.meta(c, "PLASTER, " + (fs / 100).toFixed(1) + " M · " + word.length + " PIECES", 1012, 300, { size: 14, a: 0.6 * U.smooth(0.2, 0.6, S.lt) * ex, sp: 3, align: "right" });
    PCS.grain(c, S, 0.1);
  },
});
