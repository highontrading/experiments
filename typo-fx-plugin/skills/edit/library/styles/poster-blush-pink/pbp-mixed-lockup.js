// Mixed Lockup: an editorial poster lockup that mixes a fat italic serif, a bouncy script for the
// key words and tiny boxed grotesk for the small words, with marker stars and an underline.
VFX.style({
  id: "pbp-mixed-lockup", name: "Mixed Lockup", bg: "blush-pink", family: "layout", collection: "poster",
  fonts: ["DM Serif Display", "Yellowtail", "Inter"],
  desc: "The line builds into an editorial poster lockup: fat italic serif for the main words, cherry script for the key words and tiny boxed grotesk for the small ones, finished with marker stars and a swoosh underline.",
  use: "Quotes, mantras and thumbnail-worthy statements that should look designed.",
  needs: [],
  render(c, S) {
    const P = PBP, C = P.C, lt = S.lt, out = P.out(S);
    const small = w => /^(a|an|the|is|of|to|in|on|and|or|for|at|it|my|your|you|be|so|i|we|by|as|but)$/i.test(P.bare(w.w));
    const role = w => w.emph ? "s" : small(w) ? "g" : "f";
    const font = (s, w) => { const r = role(w); return r === "s" ? U.font(s, "Yellowtail", 400) : r === "g" ? U.font(s, "Inter", 800) : U.font(s, "DM Serif Display", 400, "italic"); };
    const lay = P.cache(`ml-lay|${P.key(S)}`, () => P.layout(c, S.words, { font, txt: w => role(w) === "g" ? P.bare(w.w).toUpperCase() || w.w : w.w, maxW: 960, maxH: 860, max: 210, min: 50, lh: 1.0, gap: 0.16, top: 600, valign: "middle", pad: 0, scale: w => ({ s: 1.25, g: 0.3, f: 1 })[role(w)] }));
    lay.items.forEach((w, i) => {
      const k = U.outCubic(P.k(w, lt, 0.25)); if (k <= 0) return;
      const r = role(w);
      c.save(); c.globalAlpha = out * k; c.font = font(w.size, w); c.textBaseline = "alphabetic";
      if (r === "g") {
        // tiny boxed grotesk, sitting at mid-height of the line
        const pad = w.size * 0.35, by = w.y - lay.lines[w.line].h * 0.32;
        c.translate(0, (1 - k) * 10);
        c.strokeStyle = C.choc; c.lineWidth = 3; U.rr(c, w.x - pad * 0.2, by - w.size - pad * 0.5, w.width + pad * 0.4, w.size + pad, 6); c.stroke();
        c.fillStyle = C.choc; c.fillText(w.txt, w.x, by - pad * 0.12);
      } else if (r === "s") {
        c.translate(w.x, w.y); c.rotate(-0.06); c.scale(0.8 + 0.2 * k, 0.8 + 0.2 * k);
        c.fillStyle = "rgba(120,10,30,0.2)"; c.fillText(w.txt, 5, 7);
        c.fillStyle = C.cherry; c.fillText(w.txt, 0, 0);
      } else {
        c.translate(0, (1 - k) * 24);
        c.fillStyle = C.choc; c.fillText(w.txt, w.x, w.y);
      }
      c.restore();
    });
    // marker doodles: stars around, a swoosh under the script word
    const em = lay.items.find(w => role(w) === "s");
    c.save(); c.globalAlpha = out;
    if (em) P.marker(c, P.pts.squiggle(em.x, em.y + em.size * 0.18, em.width, 8, 1.5), U.clamp((lt - em.t0 - 0.25) / 0.4), C.cherry, 8);
    const st = [[110, lay.top - 30, 34], [985, lay.top + 30, 26], [960, lay.bottom + 10, 40]];
    st.forEach((s, j) => P.marker(c, P.pts.star(s[0], s[1], s[2], 5, 0.45, -1.4 + j), U.clamp((lt - 0.4 - j * 0.5) / 0.4), j === 1 ? C.cherry : C.choc, 5));
    c.restore();
    const a = U.outCubic(U.inv(0.2, 0.6, lt)) * out;
    c.globalAlpha = a;
    P.meta(c, "ISSUE Nº 12", 70, 1490, 18, C.choc, "left", 4);
    P.meta(c, "WORDS TO LIVE BY", 1010, 1490, 18, C.choc, "right", 4);
    c.globalAlpha = 1;
    P.grain(c, S, 0.06);
  },
});
