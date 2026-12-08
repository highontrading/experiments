// Cobalt Print: the whole frame is printed as a two-colour duotone, deep cobalt shadows and warm-white
// highlights, and the line builds behind the sitter in heavy condensed capitals knocked out in paper white.
VFX.style({
  id: "pcs-cobalt-print", name: "Cobalt Print", bg: "chair-studio", family: "inverse", collection: "poster",
  fonts: ["Archivo", "Inter"],
  desc: "The shot turns into a cobalt and warm-white duotone print and the line builds behind the sitter in heavy condensed paper-white capitals, key words in butter yellow.",
  use: "Bold brand statements and announcements that need one strong colour.",
  needs: ["cut"], assets: [PCS.TEX("grain.png")],
  render(c, S) {
    const C = PCS.C, ex = PCS.exit(S), hd = S.head;
    const k = U.smooth(0, 0.35, S.lt);
    // tri-tone gradient map through a lookup table: ink navy -> cobalt -> warm white (frame mapped once)
    const LUT = PCS.memo("duo-lut", () => {
      const st = [[0, [10, 16, 58]], [0.42, [28, 58, 200]], [0.74, [92, 128, 236]], [0.93, [238, 232, 220]], [1, [250, 245, 236]]];
      const t = new Uint8ClampedArray(768);
      for (let i = 0; i < 256; i++) { const v = i / 255; let j = 0; while (j < st.length - 2 && v > st[j + 1][0]) j++;
        const a = st[j], b = st[j + 1], f = U.clamp((v - a[0]) / (b[0] - a[0]), 0, 1);
        for (let ch = 0; ch < 3; ch++) t[i * 3 + ch] = a[1][ch] + (b[1][ch] - a[1][ch]) * f; }
      return t;
    });
    const D = U.layer("pcs-duo"); D.c.drawImage(S.footage, 0, 0);
    const im = D.c.getImageData(0, 0, S.W, S.H), px = im.data;
    for (let i = 0; i < px.length; i += 4) { const l = (px[i] * 77 + px[i + 1] * 150 + px[i + 2] * 29) >> 8;
      px[i] = LUT[l * 3]; px[i + 1] = LUT[l * 3 + 1]; px[i + 2] = LUT[l * 3 + 2]; }
    D.c.putImageData(im, 0, 0);
    c.save(); c.globalAlpha = k; c.drawImage(D.cv, 0, 0); c.restore();
    const fontAt = (w, s) => U.font(s, "Saira Condensed", 900);
    const words = S.words.map(w => ({ ...w, w: w.w.toUpperCase() }));
    const zones = PCS.zonesAround(S, { top: 312, bandEnd: hd.y0 + hd.h * 0.08, colEnd: 1040, x0: 60, x1: 1020, gap: 24, bandAlign: "left", right: true });
    const B = PCS.memo("duo|" + S.text + "|" + PCS.zkey(zones), () => PCS.zoneFlow(c, words, zones, fontAt, { lhK: 0.88, gapK: 0.18, heroK: 1.35, max: 240, capK: 0.84, isHero: w => w.emph }));
    c.textBaseline = "alphabetic";
    B.lines.forEach(ln => ln.words.forEach(w => {
      const e = U.outExpo(PCS.inn(w, S, 0.35)); if (e <= 0) return;
      c.save(); c.beginPath(); c.rect(w.x - 4, ln.y - ln.size, w.width + 10, ln.size * 1.04); c.clip();
      c.globalAlpha = ex; c.font = fontAt(w, ln.size); c.fillStyle = w.emph ? C.butter : "#f6efe2";
      c.fillText(w.w, w.x, ln.y + (1 - e) * ln.size); c.restore();
    }));
    // person, also in duotone
    const P = U.layer("pcs-duo-p"); P.c.drawImage(D.cv, 0, 0); P.c.globalCompositeOperation = "destination-in"; P.c.drawImage(S.personCanvas, 0, 0);
    c.save(); c.globalAlpha = k; c.drawImage(P.cv, 0, 0); c.restore();
    if (k < 1) S.person(c, 1 - k);
    PCS.meta(c, "TWO-COLOUR PRINT · PMS 2728 + WARM WHITE", 1010, 1470, { size: 13, a: 0.7 * ex, sp: 3, align: "right", col: "#f6efe2" });
    PCS.grain(c, S, 0.16);
  },
});
