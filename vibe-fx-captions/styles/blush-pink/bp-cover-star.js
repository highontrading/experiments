// Cover Star: the frame becomes a fashion-magazine cover. The spoken word is the giant Didone
// masthead set behind the speaker's head, with the full line as a cover line beneath.
VFX.style({
  id: "bp-cover-star", name: "Cover Star", bg: "blush-pink", family: "person",
  fonts: ["Bodoni Moda", "Inter"],
  desc: "Like a glossy magazine cover, each spoken word becomes a giant raspberry Didone masthead tucked behind the speaker's head, with the full line as a cover line below.",
  use: "Fashion, transformations, glow-ups and 'cover star' confidence moments.",
  needs: ["cut"],
  render(c, S) {
    const C = BP.C, lt = S.lt, out = BP.out(S);
    const H = S.head;
    const act = Math.max(0, U.activeIdx(S.words, lt));
    const w = S.words[act];
    const MF = s => U.font(s, "Bodoni Moda", 800);
    const word = w.w.replace(/[,.!?:;]+$/, "").toUpperCase();
    let fs = U.fit(c, word, 960, 330, MF, 90);
    c.font = MF(fs);
    const capH = fs * 0.72;
    const base = Math.max(330 + capH, Math.min(H.y1 + 10, 760));
    const k = U.outCubic(U.inv(w.t0 - 0.06, w.t0 + 0.16, lt));
    c.save(); c.globalAlpha = out * (S.lt < w.t0 - 0.06 ? 0 : 1);
    c.textAlign = "center"; c.textBaseline = "alphabetic";
    c.translate(540, base); c.scale(1.06 - 0.06 * k, 1.06 - 0.06 * k);
    c.letterSpacing = `${(1 - k) * 30 - 4}px`;
    c.globalAlpha *= U.clamp(k * 1.5);
    const g = c.createLinearGradient(0, -capH, 0, 0); g.addColorStop(0, "#d4266e"); g.addColorStop(1, "#9e0f4a");
    c.fillStyle = w.emph ? C.berry : g;
    c.fillText(word, 0, 0);
    c.restore();
    S.person(c);
    // cover line in front
    const pages = U.pages(S.words, { max: 5, chars: 26 });
    const pg = U.pageAt(pages, lt);
    const CF = s => U.font(s, "Inter", 800);
    c.save(); c.textBaseline = "alphabetic";
    const txt = pg.words.map(x => x.w.toUpperCase()).join(" ");
    const cs = U.fit(c, txt, 880, 54, CF, 28);
    c.font = CF(cs); c.letterSpacing = "2px";
    const tw = c.measureText(txt).width;
    let x = 540 - tw / 2;
    const y = 1290;
    // thin rule + kicker bar
    const ra = U.outCubic(U.inv(0.1, 0.5, lt)) * out;
    c.globalAlpha = ra; c.fillStyle = "#fff"; c.fillRect(540 - 60, y - cs - 26, 120, 5);
    for (const wd of pg.words) {
      const s = wd.w.toUpperCase() + " ";
      const ww = c.measureText(s).width;
      const a = U.outCubic(U.inv(wd.t0 - 0.05, wd.t0 + 0.12, lt));
      c.globalAlpha = out * a;
      c.shadowColor = "rgba(74,16,38,0.6)"; c.shadowBlur = 12; c.shadowOffsetY = 3;
      c.fillStyle = wd.emph ? "#ffd3e2" : "#fff"; c.fillText(s, x, y);
      x += ww;
    }
    c.restore();
  },
});
