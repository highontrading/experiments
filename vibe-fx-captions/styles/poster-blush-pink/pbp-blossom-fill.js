// Blossom Letters: giant slab letters packed with fresh blossoms run up and down both sides of the
// speaker like a flower-wall installation; his sleeves overlap the arrangement.
VFX.style({
  id: "pbp-blossom-fill", name: "Blossom Letters", bg: "blush-pink", family: "material", collection: "poster",
  fonts: ["Bowlby One", "Instrument Serif", "Inter"],
  desc: "The line is built as giant letters stuffed with real-looking blossoms, stacked in front of the speaker like a flower-shop arrangement, petals popping in word by word.",
  use: "Romantic, spring, beauty or wedding content and soft-launch announcements.",
  needs: [],
  assets: ["assets/tex/poster-blush-pink/blossoms.jpg"],
  render(c, S) {
    const P = PBP, C = P.C, lt = S.lt, out = P.out(S);
    const F = s => U.font(s, "Bowlby One", 400);
    const lay = P.cache(`bf-lay|${P.key(S)}`, () => P.layout(c, S.words, { font: F, upper: true, strip: true, max: 230, min: 60, lh: 0.88, gap: 0.2, maxW: 1000, maxH: 600, top: 880, valign: "bottom", scale: w => w.emph ? 1.12 : 1 }));
    const tex = S.img(P.A("blossoms.jpg"));
    const draw = (w, i) => {
      const k = U.clamp((lt - w.t0 + 0.06) / 0.35);
      if (k <= 0) return;
      const mk = P.mask(w.txt, F(w.size), Math.round(w.size * 0.12));
      const key = `bf|${w.txt}|${w.size}`;
      const alb = P.albedo(key, mk, (g, W, H) => { if (tex) { const s = w.size / 420; g.save(); g.scale(s, s); g.fillStyle = g.createPattern(tex, "repeat"); g.translate(-U.hash(i * 3.7) * 700, -U.hash(i * 1.3) * 700); g.fillRect(0, 0, W / s + 1400, H / s + 1400); g.restore(); } else { g.fillStyle = "#f7b"; g.fillRect(0, 0, W, H); } });
      const lit = P.lit(key, mk, { blur: Math.round(w.size * 0.05), depth: w.size * 0.07, albedo: alb, amb: 0.78, dif: 0.38, spec: 0.12, shin: 20, spec2: 0.08, shin2: 6, rim: [90, 10, 40], rimK: 0.9 });
      const sh = P.shadow(key, mk, Math.round(w.size * 0.06), "rgb(120,30,60)");
      // petals pop in: a circular wipe from the word centre
      c.save();
      c.globalAlpha = out * 0.4 * k; c.drawImage(sh.cv, w.x + sh.ox + w.size * 0.05, w.y + sh.oy + w.size * 0.08);
      c.globalAlpha = out;
      if (k < 1) { c.beginPath(); c.arc(w.x + w.width / 2, w.y - w.size * 0.35, (w.width * 0.6 + w.size) * U.outCubic(k), 0, Math.PI * 2); c.clip(); }
      c.drawImage(lit.cv, w.x + lit.ox, w.y + lit.oy);
      c.restore();
    };
    lay.items.forEach((w, i) => draw(w, i));
    // tiny editorial caption under his feet line
    const a = U.outCubic(U.inv(0.3, 0.8, lt)) * out;
    c.globalAlpha = a; c.fillStyle = C.ink; c.font = U.font(40, "Instrument Serif", 400, "italic"); c.textAlign = "left";
    c.fillText("in full bloom —", 70, lay.top - 10);
    c.globalAlpha = 1;
    P.grain(c, S, 0.06);
  },
});
