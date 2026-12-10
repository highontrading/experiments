// Vinyl Inflate: the whole line becomes a stack of giant glossy bubblegum vinyl letters that pump
// up on their word, squeezed together behind the speaker with soft contact shadows.
VFX.style({
  id: "pbp-vinyl-inflate", name: "Vinyl Inflate", bg: "blush-pink", family: "material", collection: "poster",
  fonts: ["Bagel Fat One", "Inter"],
  desc: "Every word pumps up into a giant glossy bubblegum vinyl balloon letter, piling into a squishy poster stack behind the speaker with real contact shadows and his shadow falling across them.",
  use: "Hype lines, product drops and playful hooks that should feel touchable.",
  needs: ["cut"],
  render(c, S) {
    const P = PBP, C = P.C, lt = S.lt, out = P.out(S);
    const F = (s) => U.font(s, "Bagel Fat One", 400);
    const o = { font: F, upper: true, strip: true, max: 300, min: 70, lh: 0.86, gap: 0.14, scale: w => w.emph ? 1.1 : 1 };
    const lay = P.cache(`vi-lay|${P.key(S)}`, () => P.split(c, S.words, { ...o, top: 300, maxH: 250, maxW: 1030, maxLines: 2, valign: "bottom" }, { ...o, top: 640, maxH: 820, maxW: 960, valign: "middle" }, 1.15));
    const L = U.layer("pbp-vi");
    const cols = { n: [255, 96, 168], e: [222, 18, 52] };
    const draw = (g, i, w) => {
      const k = U.clamp((lt - w.t0 + 0.05) / 0.5);
      const sp = U.spring(lt - w.t0 + 0.05, 13, 0.38);
      const sc = 0.25 + 0.75 * sp;
      const rot = (U.hash(i * 3.3 + S.seed) - 0.5) * 0.12;
      const font = F(w.size);
      const mk = P.mask(w.txt, font, Math.round(w.size * 0.16));
      const key = `vi|${w.txt}|${w.size}|${w.emph}`;
      const lit = P.lit(key, mk, { blur: Math.round(w.size * 0.085), depth: w.size * 0.14, base: w.emph ? cols.e : cols.n, rim: w.emph ? [120, 0, 20] : [196, 40, 110], rimK: 0.75, amb: 0.5, dif: 0.62, spec: 1.1, shin: 90, spec2: 0.32, shin2: 7, deep: w.emph ? [255, 60, 80] : [255, 170, 210] });
      const sh = P.shadow(key, mk, Math.round(w.size * 0.05), "rgb(120,20,60)");
      const px = w.width / 2, py = -w.size * 0.33;
      const yo = (1 - U.outCubic(k)) * 40;
      g.save(); g.globalAlpha = 0.42 * U.clamp(k * 2);
      P.blit(g, sh, w.x + w.size * 0.04, w.y + w.size * 0.1 + yo, sc, rot, px, py, sc * (0.92 + 0.08 * sp));
      g.restore();
      g.save(); g.globalAlpha = U.clamp(k * 4);
      P.blit(g, lit, w.x, w.y + yo, sc, rot, px, py, sc * (1.06 - 0.06 * sp));
      g.restore();
    };
    const n = lay.n;
    lay.items.forEach((w, i) => { if (i < n && P.on(w, lt)) draw(L.c, i, w); });
    // the speaker's shadow falls across the vinyl behind him
    const m = S.matte, g = L.c;
    if (m) { g.save(); g.globalCompositeOperation = "source-atop"; g.globalAlpha = 0.3; g.filter = "blur(14px) brightness(0)"; g.drawImage(m, 30, 22); g.restore(); }
    c.save(); c.globalAlpha = out; c.drawImage(L.cv, 0, 0); c.restore();
    S.person(c);
    c.save(); c.globalAlpha = out;
    lay.items.forEach((w, i) => { if (i >= n && P.on(w, lt)) draw(c, i, w); });
    c.restore();
    // tiny grotesk credits
    const a = U.outCubic(U.inv(0.2, 0.6, lt)) * out;
    c.globalAlpha = a;
    P.meta(c, "INFLATABLE TYPE  ·  VOL. 03", 70, 1468, 20, C.ink, "left", 4);
    P.meta(c, "PUMPED TO ORDER", 1010, 1468, 20, C.ink, "right", 4);
    c.globalAlpha = 1;
    P.grain(c, S, 0.07);
  },
});
