// Hero word: the spoken word blown up huge and hairline-thin in the empty wall, with the running line set small beneath.
VFX.style({
  id: "cs-hero-word", name: "Hero Word", bg: "chair-studio", family: "layout",
  fonts: ["Inter", "Inter"],
  desc: "One enormous ultra-thin word fills the negative space above and beside the sitter, swapping on every word, with the full line running small underneath.",
  use: "Minimal, high-fashion reels where one word at a time should own the frame.",
  needs: [],
  render(c, S) {
    const ex = CS.exit(S), edge = CS.edge(S), x0 = 78;
    const ai = CS.act(S); if (ai < 0) return;
    const top = 400;
    const draw = (w, a, dy) => {
      if (!w || a <= 0) return 0;
      const txt = w.w.replace(/[,.!?;:]$/, "").toLowerCase();
      const avail = Math.min(930, edge(top, top + 260) - 40 - x0);
      c.letterSpacing = "-4px";
      const size = CS.fitSize(c, txt, avail, 300, s => U.font(s, "Inter", 100), 80);
      c.font = U.font(size, "Inter", 100);
      c.globalAlpha = a * ex; c.fillStyle = w.emph ? CS.walnut : CS.ink;
      c.fillText(txt, x0 - size * 0.04, top + size * 0.74 + dy);
      c.letterSpacing = "0px";
      return size;
    };
    const w = S.words[ai], pw = S.words[ai - 1];
    const k = U.outQuint(U.inv(w.t0 - 0.05, w.t0 + 0.22, S.lt));
    c.textBaseline = "alphabetic";
    c.save(); c.beginPath(); c.rect(0, top - 20, S.W, 330); c.clip();
    if (pw && k < 1) draw(pw, 1, -k * 330);
    const sz = draw(w, 1, (1 - k) * 330);
    c.restore();
    // running line, small
    const ry = top + 300 + 70, size = 38;
    c.font = U.font(size, "Inter", 500);
    const said = S.words.filter(q => CS.seen(q, S, 0.02));
    const lines = U.lines(c, said, Math.min(520, edge(ry - 40, ry + 120) - 40 - x0), size * 0.28);
    const shown = lines.slice(-3);
    CS.hair(c, x0, ry - 50, x0 + 40, ry - 50, 2, CS.ink, ex);
    shown.forEach((ln, li) => ln.words.forEach(q => { c.globalAlpha = ex * (q.i === ai ? 1 : 0.6); c.fillStyle = CS.ink; c.fillText(q.w, x0 + q.x, ry + li * size * 1.3); }));
  },
});
