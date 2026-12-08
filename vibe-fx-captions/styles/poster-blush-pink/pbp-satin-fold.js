// Satin Folds: heavy italic serif letters cut from cherry satin, with soft folds and a liquid sheen
// that slides over the fabric, hanging across the frame like draped couture.
VFX.style({
  id: "pbp-satin-fold", name: "Satin Folds", bg: "blush-pink", family: "material", collection: "poster",
  fonts: ["Playfair Display", "Inter"],
  desc: "Words unfurl as heavy italic letters made of creased cherry satin, with rippling folds and a liquid sheen gliding across the fabric as the line drapes over the frame.",
  use: "Luxury, fashion, beauty drops and anything that should feel expensive and soft.",
  needs: [],
  assets: ["assets/tex/poster-blush-pink/fbm.png"],
  render(c, S) {
    const P = PBP, C = P.C, lt = S.lt, out = P.out(S);
    const F = s => U.font(s, "Playfair Display", 900, "italic");
    const lay = P.cache(`sf-lay|${P.key(S)}`, () => P.layout(c, S.words, { font: F, maxW: 980, maxH: 860, max: 230, min: 60, lh: 0.95, gap: 0.2, top: 600, valign: "middle", scale: w => w.emph ? 1.18 : 1 }));
    const fbm = P.texData(S, "fbm.png");
    const sweep = (S.t * 0.35) % 1;
    lay.items.forEach((w, i) => {
      const k = U.clamp((lt - w.t0 + 0.05) / 0.4);
      if (k <= 0) return;
      const emph = w.emph;
      const mk = P.mask(w.txt, F(w.size), Math.round(w.size * 0.16));
      const key = `sf|${w.txt}|${w.size}|${emph}`;
      const base = emph ? [255, 150, 178] : [214, 16, 44];
      const lit = P.lit(key, mk, {
        blur: Math.round(w.size * 0.05), depth: w.size * 0.5, profile: "soft",
        ridges: { freq: 0.03, amp: 0.55, dir: [0.75, 0.66], warp: 1.6 },
        bump: fbm && { data: fbm, sc: 1.2, amp: 0.5, ox: i * 90 },
        base, deep: emph ? [255, 120, 150] : [160, 0, 28], amb: 0.32, dif: 0.75, spec: 0.75, shin: 10, spec2: 0.55, shin2: 4, specCol: emph ? [255, 240, 245] : [255, 170, 185], rim: emph ? [190, 60, 100] : [90, 0, 16], rimK: 0.6,
      });
      const sh = P.shadow(key, mk, Math.round(w.size * 0.07), "rgb(100,10,30)");
      // drape: words sag along each line and swing in from a fold
      const ln = lay.lines[w.line], u = (w.x + w.width / 2 - ln.x0) / Math.max(1, ln.width) - 0.5;
      const sag = (0.25 - u * u) * 60, rot = u * 0.16 * (w.line % 2 ? -1 : 1);
      const e = U.outBack(k, 1.4);
      c.save(); c.globalAlpha = out * 0.32 * k;
      P.blit(c, sh, w.x + 10, w.y + sag + 22, 1, rot, w.width / 2, -w.size * 0.35);
      c.globalAlpha = out * U.clamp(k * 3);
      c.translate(0, (1 - e) * -30);
      P.blit(c, lit, w.x, w.y + sag, 1, rot, w.width / 2, -w.size * 0.35, e);
      // moving liquid sheen across the satin
      c.restore();
    });
    // sheen pass: a soft diagonal light band sliding through the fabric (screen over letters only)
    P.grain(c, S, 0.05);
    const a = U.outCubic(U.inv(0.2, 0.6, lt)) * out;
    c.globalAlpha = a;
    P.meta(c, "COUTURE TYPE — SS/27", 540, 1470, 20, C.ink, "center", 6);
    c.globalAlpha = 1;
  },
});
