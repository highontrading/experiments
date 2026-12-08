// Cover Story: a fashion-magazine cover. Giant Didone capitals fill the void behind the sitter, the key word
// enormous in tomato italic, cover lines and issue meta around the edges; his head and shoulders cut in front.
VFX.style({
  id: "pcs-cover-story", name: "Cover Story", bg: "chair-studio", family: "person", collection: "poster",
  fonts: ["Bodoni Moda", "Instrument Serif", "Inter"],
  desc: "The line builds as giant high-contrast Didone capitals behind the sitter like a fashion-magazine cover, the key word huge in tomato italic, with cover lines and issue meta.",
  use: "Hooks and title cards that should feel like the cover of a glossy magazine.",
  needs: ["cut"], assets: [PCS.TEX("grain.png")],
  render(c, S) {
    const C = PCS.C, ex = PCS.exit(S), hero = PCS.heroSet(S);
    const isH = w => hero.has(w.i);
    const fontAt = (w, s) => isH(w) ? U.font(s, "Bodoni Moda", 500, "italic") : U.font(s, "Bodoni Moda", 700);
    const words = S.words.map(w => ({ ...w, w: isH(w) ? w.w : w.w.toUpperCase() }));
    const hd = S.head;
    // masthead: the hero word (first key word) fills the width behind his head
    const hw = S.words.find(isH), mast = PCS.clean(PCS.strip(hw.w)).toUpperCase();
    const ms = PCS.fitW(c, mast, 960, 360, s => U.font(s, "Bodoni Moda", 800), -6);
    const mE = U.outExpo(PCS.inn(hw, S, 0.7));
    if (mE > 0) {
      c.save(); c.font = U.font(ms, "Bodoni Moda", 800); c.letterSpacing = "-6px"; c.textAlign = "center"; c.textBaseline = "alphabetic";
      const my = Math.max(318 + ms * 0.74, hd.y0 + hd.h * 0.5);
      c.beginPath(); c.rect(0, my - ms * 0.8, S.W, ms * 0.86); c.clip();
      c.globalAlpha = ex; c.fillStyle = C.ink; c.fillText(mast, S.W / 2, my + (1 - mE) * ms * 0.8);
      c.restore();
    }
    // cover lines: the full spoken line in the left column beside his torso
    const zy0 = hd.y0 + hd.h * 0.62, zy1 = PCS.y(S, 1045), E = PCS.edge(S);
    const zones = [{ x: 74, y: zy0, w: Math.max(280, Math.min(560, E.L(zy0, zy1) - 74 - 30)), h: zy1 - zy0, align: "left" }];
    const B = PCS.memo("cover|" + S.text + "|" + Math.round(zones[0].y) + "|" + Math.round(zones[0].w), () => PCS.zoneFlow(c, words, zones, fontAt, { lhK: 0.9, gapK: 0.22, sp: -1, heroK: 1.3, max: 120, isHero: isH }));
    c.textBaseline = "alphabetic";
    B.lines.forEach(ln => {
      const y = ln.y;
      ln.words.forEach(w => {
        const e = U.outCubic(PCS.inn(w, S, 0.35)); if (e <= 0) return;
        c.save(); c.globalAlpha = ex * U.clamp(e * 1.5); c.font = fontAt(w, ln.size); c.letterSpacing = "-1px";
        c.fillStyle = isH(w) ? C.tomato : C.ink;
        c.fillText(w.w, w.x + (1 - e) * -24, y);
        c.restore();
      });
    });
    if (B.lines.length) {
      const l0 = B.lines[0], a0 = U.smooth(S.words[0].t0, S.words[0].t0 + 0.4, S.lt) * ex;
      c.save(); c.globalAlpha = a0; c.fillStyle = C.ink; c.fillRect(74, l0.y - l0.size * 0.95, 64 * a0, 3); c.restore();
    }
    c.letterSpacing = "0px";
    S.person(c);
    // cover furniture
    const a = U.smooth(0.1, 0.6, S.lt) * ex;
    PCS.meta(c, "VOL. " + (12 + S.index) + " — THE QUIET ISSUE", 1006, 248, { size: 15, a: 0.72 * a, sp: 3.5, align: "right" });
    PCS.meta(c, "WINTER 2026 · €12", 1006, 272, { size: 15, a: 0.5 * a, sp: 3.5, align: "right" });
    const last = S.words[S.words.length - 1];
    const a2 = U.smooth(last.t0, last.t0 + 0.5, S.lt) * ex * (1010 - PCS.x(S, 845) > 160 ? 1 : 0);
    c.save(); c.globalAlpha = a2; c.fillStyle = C.ink; c.font = U.font(34, "Instrument Serif", 400, "italic");
    c.textAlign = "right"; c.fillText("Sitting still,", 1010, 1300); c.fillText("on purpose.", 1010, 1340);
    c.fillStyle = C.tomato; c.fillRect(964, 1358, 46, 4);
    c.restore();
    PCS.meta(c, "P. 48", 1010, 1390, { size: 14, a: 0.65 * a2, sp: 3, align: "right" });
    PCS.grain(c, S, 0.12);
  },
});
