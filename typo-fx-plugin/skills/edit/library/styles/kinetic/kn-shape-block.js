// Shape Block: the phrase is set as a justified block, each row scaled to the same width, mixing glass, solid,
// inverse and outline rows; the top rows sit behind the speaker and the bottom rows in front.
VFX.style({
  id: "kn-shape-block", name: "Shape Block", bg: "kinetic", family: "layout",
  fonts: ["Poppins"],
  desc: "The phrase builds a solid typographic shape: every row is scaled to exactly the same width, so big and small words lock into one block. Rows alternate between tinted glass, solid white and outline, the upper rows behind the speaker and the lower rows in front. Rows slide in from alternating sides, crisp.",
  use: "Statements, hooks and quotes that should look like a designed poster built around the speaker.",
  needs: ["cut"],
  render(c, S) {
    const acc = KN.acc(S, KN.C.red), ink = KN.ink(S), lt = S.lt;
    const pages = U.pages(S.words, { max: 6, chars: 30 });
    for (const { pg, k } of KN.flow(S, pages, 0.16)) {
      // rows of up to 2 words (a key word gets a row to itself)
      const rows = []; let cur = [];
      const len = ws => ws.reduce((n, w) => n + KN.bare(w.w).length + 1, 0);
      pg.words.forEach(w => { if (w.emph && KN.bare(w.w).length >= 4) { if (cur.length) rows.push(cur); rows.push([w]); cur = []; } else { cur.push(w); if (len(cur) >= 9) { rows.push(cur); cur = []; } } });
      if (cur.length) rows.push(cur);
      const BW = S.opt.width || 880, fontFn = q => KN.sans(q, 900);
      const R = rows.map(ws => {
        const s = ws.map(w => KN.bare(w.w).toUpperCase()).join(" ");
        c.font = fontFn(100); const m = c.measureText(s), size = Math.min(250, 100 * BW / m.width);
        c.font = fontFn(size); const mm = c.measureText(s);
        return { ws, s, size, font: fontFn(size), asc: mm.actualBoundingBoxAscent, desc: Math.max(0, mm.actualBoundingBoxDescent) };
      });
      const gap = 14; let h = 0; R.forEach(r => { h += r.asc + gap; }); h -= gap;
      const ke = U.inCubic(k);
      const close = S.head.w > S.W * 0.22 || S.head.y1 > 620;   // close-up: the block goes under the chin, never over the face
      const top = U.clamp(S.opt.y != null ? S.opt.y * S.H - h / 2 : (close ? S.head.y1 + 90 + S.head.h * 0.3 : S.head.y1 - h * 0.35), 200, Math.max(200, 1440 - h));
      let y = top; const splitY = S.head.y1 + 40;
      const back = [], front = [];
      R.forEach((r, i) => {
        y += r.asc; const t0 = r.ws[0].t0, e = U.inv(t0 - 0.08, t0 + 0.42, lt), side = i % 2 ? -1 : 1;
        const it = { s: r.s, font: r.font, x: S.W / 2 + (1 - U.outExpo(e)) * 620 * side - ke * 300 * side, y: y - ke * 30, asc: r.asc, a: U.clamp(e * 4) * (1 - ke), sc: 1, pv: 0, mode: ["glass", "solid", "outline", "solid"][(i + (S.opt.shift || 0)) % 4] };
        (y < splitY ? back : front).push(it); y += gap;
      });
      const paint = list => {
        KN.glass(c, S, list.filter(x => x.mode === "glass"), { tint: acc, shadow: 0.2 });
        KN.shadow(c, 0.4, 14); KN.drawItems(c, list.filter(x => x.mode === "solid"), ink); KN.noShadow(c);
        KN.invert(c, list.filter(x => x.mode === "inverse"));
        KN.drawItems(c, list.filter(x => x.mode === "outline"), ink, "stroke", 3.5);
      };
      paint(back); S.person(c); paint(front);
    }
  },
});
