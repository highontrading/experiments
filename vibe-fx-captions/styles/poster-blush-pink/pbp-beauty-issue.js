// Beauty Issue: the frame becomes a beauty-magazine cover. The opening words form a giant cherry
// masthead behind his head; the rest arrive as cover lines down both sides, with issue furniture.
VFX.style({
  id: "pbp-beauty-issue", name: "Beauty Issue", bg: "blush-pink", family: "format", collection: "poster",
  fonts: ["Abril Fatface", "DM Serif Display", "Inter"],
  desc: "A glossy beauty-magazine cover: the opening words become a giant cherry masthead tucked behind his head, the rest land as mixed serif and grotesk cover lines down both sides, with issue number, price and barcode.",
  use: "Glow-ups, launches, 'cover star' energy and any line you want to feel like a headline.",
  needs: ["cut"],
  render(c, S) {
    const P = PBP, C = P.C, lt = S.lt, out = P.out(S);
    const MF = s => U.font(s, "Abril Fatface", 400);
    const ws = S.words, nM = ws.length > 6 ? 2 : 1;
    const mast = ws.slice(0, nM), rest = ws.slice(nM);
    const mtxt = mast.map(w => (P.bare(w.w) || w.w).toUpperCase()).join(" ");
    const ms = P.cache(`bi-ms|${mtxt}`, () => U.fit(c, mtxt, 1000, 330, MF, 80));
    // warm, glossy grade
    P.wash(c, "rgba(255,236,232,1)", "soft-light", 0.35);
    const mk = U.outCubic(P.k(mast[0], lt, 0.4));
    c.save(); c.globalAlpha = out * mk; c.font = MF(ms); c.textAlign = "center"; c.textBaseline = "alphabetic";
    c.letterSpacing = `${(1 - mk) * 40 - ms * 0.02}px`;
    const my = Math.max(300 + ms * 0.72, Math.min(S.head.y0 + ms * 0.6, 560));
    const vis = mast.filter(w => P.on(w, lt)).length;
    const g = c.createLinearGradient(0, my - ms * 0.75, 0, my); g.addColorStop(0, "#ff2a49"); g.addColorStop(1, "#a6061f");
    c.fillStyle = g; c.fillText(mast.slice(0, vis).map(w => (P.bare(w.w) || w.w).toUpperCase()).join(" ").padEnd(mtxt.length, " "), 540, my);
    c.restore(); c.letterSpacing = "0px";
    S.person(c);
    // cover lines: left column then right column, alternating serif / grotesk treatment
    const colW = 300;
    const lay = P.cache(`bi-lay|${P.key(S)}`, () => {
      const F = (s, w) => w.emph ? U.font(s, "DM Serif Display", 400, "italic") : U.font(s, "Inter", 800);
      const o = { font: F, txt: w => w.emph ? w.w : w.w.toUpperCase(), max: 76, min: 28, lh: 1.05, gap: 0.25, maxW: colW, maxH: 640, top: 760, valign: "top", align: "left", cx: 0, scale: w => w.emph ? 1.6 : 1 };
      if (!rest.length) return { n: 0, items: [] };
      const half = Math.ceil(rest.length / 2);
      const a = P.layout(c, rest.slice(0, half), o), b = rest.length > half ? P.layout(c, rest.slice(half), { ...o, align: "right" }) : null;
      const s = Math.min(a.size, b ? b.size : 999);
      const a2 = P.layout(c, rest.slice(0, half), { ...o, max: s }), b2 = b && P.layout(c, rest.slice(half), { ...o, max: s, align: "right" });
      return { n: half, items: a2.items.concat(b2 ? b2.items : []) };
    });
    lay.items.forEach((w, i) => {
      const k = U.outCubic(P.k(w, lt, 0.22)); if (k <= 0) return;
      const x = i < lay.n ? 70 + w.x : 1010 + w.x;
      c.save(); c.globalAlpha = out * k; c.translate((1 - k) * (i < lay.n ? -20 : 20), 0);
      c.font = w.emph ? U.font(w.size, "DM Serif Display", 400, "italic") : U.font(w.size, "Inter", 800);
      c.fillStyle = w.emph ? C.cherry : "#2b0d18"; c.shadowColor = "rgba(255,255,255,0.35)"; c.shadowBlur = 8;
      c.fillText(w.txt, x, w.y); c.restore();
    });
    // furniture
    const a = U.outCubic(U.inv(0.15, 0.6, lt)) * out;
    c.save(); c.globalAlpha = a;
    P.meta(c, "THE DREAMY ISSUE  ·  Nº 27  ·  DEC 2026", 540, my + 44, 18, "#2b0d18", "center", 6);
    c.fillStyle = C.cherry; c.beginPath(); c.arc(140, 700, 58, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#fff"; c.font = U.font(22, "Inter", 800); c.textAlign = "center"; c.fillText("NEW", 140, 694); c.font = U.font(30, "DM Serif Display", 400, "italic"); c.fillText("glow", 140, 724);
    // barcode
    const bx = 880, by = 1380;
    c.fillStyle = "#fff"; c.fillRect(bx - 10, by - 10, 140, 96);
    c.fillStyle = "#1a1014"; for (let i = 0; i < 38; i++) { const w = U.hash(i * 3.3) > 0.6 ? 3 : 1.5; c.fillRect(bx + i * 3.2, by, w, 60); }
    c.font = U.font(12, "Inter", 600); c.textAlign = "left"; c.fillText("9 771234 567003", bx, by + 78);
    P.meta(c, "$9.99", 80, 1450, 20, "#2b0d18", "left", 3);
    c.restore();
    P.grain(c, S, 0.05);
  },
});
