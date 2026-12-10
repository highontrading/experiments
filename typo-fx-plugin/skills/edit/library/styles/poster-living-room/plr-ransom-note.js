// Ransom Note: every letter is a scissor-cut chip from a different magazine, snapping on letter by letter as the word is spoken.
VFX.style({
  id: "plr-ransom-note", name: "Ransom Note", bg: "living-room", collection: "poster", family: "kinetic",
  fonts: ["Anton", "Abril Fatface", "Bowlby One", "Gloock", "Archivo Black", "Playfair Display", "Courier Prime", "Alfa Slab One", "Shrikhand", "Ultra", "Fraunces", "Young Serif"],
  desc: "Each letter of each word is a scissor-cut chip from a different magazine, in clashing typefaces and colours, snapping onto the shot one letter at a time and skipping around his face.",
  use: "Cheeky reveals, secrets, 'you didn't hear it from me' lines and anything that should feel like a prank.",
  needs: [],
  assets: PLR.A("newsprint.jpg", "grain.jpg"),
  render(c, S) {
    const P = PLR, C = P.C, out = P.out(S);
    const FONTS = [["Anton", 400, "normal"], ["Abril Fatface", 400, "normal"], ["Bowlby One", 400, "normal"], ["Gloock", 400, "normal"],
      ["Archivo Black", 400, "normal"], ["Playfair Display", 900, "italic"], ["Courier Prime", 700, "normal"], ["Alfa Slab One", 400, "normal"],
      ["Shrikhand", 400, "normal"], ["Ultra", 400, "normal"], ["Fraunces", 900, "normal"], ["Young Serif", 400, "normal"]];
    const CH = [["#f7f2e6", C.ink], [C.ink, "#f3e9d4"], [C.tomato, "#fbf4e6"], [C.mustard, C.ink], [C.sky, C.ink], ["#dcd7ca", C.ink],
      ["#f7f2e6", C.tomato], [C.kraft, C.ink], [C.pink, C.ink], [C.blue, "#fbf4e6"], ["#f7f2e6", C.blue], ["#e9e1cf", C.ink]];
    const ms = U.layer("plr-measure", 8, 8).c;
    const key = "rn" + P.segKey(S);
    const lay = P.memo(key, () => {
      for (let base = 150; base >= 54; base -= 4) {
        const words = S.words.map((w, wi) => {
          let x = 0; const letters = [];
          [...w.w].forEach((ch, li) => {
            const h = S.seed * 13 + wi * 31 + li * 7;
            const F = FONTS[Math.floor(U.hash(h) * FONTS.length)];
            const sz = base * (0.86 + U.hash(h + 1) * 0.3);
            const lower = /[a-z]/i.test(ch) && U.hash(h + 2) < 0.28;
            const t = lower ? ch.toLowerCase() : ch.toUpperCase();
            const font = U.font(sz, F[0], F[1], F[2]);
            ms.font = font; const m = ms.measureText(t);
            const asc = m.actualBoundingBoxAscent, desc = m.actualBoundingBoxDescent;
            const isP = /[.,!?'’;:]/.test(ch);
            const px = isP ? 5 : 8 + U.hash(h + 3) * 9, py = isP ? 6 : 9 + U.hash(h + 4) * 8;
            const cw = m.width + px * 2;
            letters.push({ t, font, x, w: cw, asc, desc, px, py, tw: m.width, ch: CH[Math.floor(U.hash(h + 5) * CH.length)], photo: !isP && U.hash(h + 6) < 0.1, rot: P.j(h + 7, 0.13), dy: P.j(h + 8, base * 0.08), isP, h });
            x += cw - 3;
          });
          return { w, letters, width: x };
        });
        const gap = base * 0.42, maxW = 930, lines = []; let cur = { ws: [], width: 0 };
        words.forEach(o => { const nx = cur.ws.length ? cur.width + gap : 0; if (cur.ws.length && nx + o.width > maxW) { lines.push(cur); cur = { ws: [], width: 0 }; } o.x = cur.ws.length ? cur.width + gap : 0; cur.ws.push(o); cur.width = o.x + o.width; });
        if (cur.ws.length) lines.push(cur);
        const lh = base * 1.32;
        if (lines.length * lh <= 860) return { lines, lh, base };
      }
      return null;
    });
    if (!lay) return;
    // place lines in two zones: the wall above his head, then his chest below it
    const [, hy0] = S.map(540, 690), [, hy1] = S.map(540, 990);
    let y = 360 + lay.base * 0.8;
    const tex = P.img(S, "newsprint.jpg");
    lay.lines.forEach((ln, li) => {
      if (y > hy0 - lay.base * 0.1 && y < hy1 + lay.base * 0.9) y = hy1 + lay.base * 0.95;
      const lx = 540 - ln.width / 2;
      ln.ws.forEach(o => {
        const w = o.w, n = o.letters.length, span = Math.min(0.3, Math.max(0.12, (w.t1 - w.t0) * 0.8));
        o.letters.forEach((L, k) => {
          const t0 = w.t0 - 0.05 + span * k / n;
          const p = U.inv(t0, t0 + 0.14, S.lt); if (p <= 0) return;
          const e = U.outBack(p, 2.6);
          const cx = lx + o.x + L.x + L.w / 2, cy = y - L.asc / 2 + L.desc / 2 + L.dy;
          const bw = L.w, bh = L.asc + L.desc + L.py * 2;
          c.save(); c.globalAlpha = out * U.clamp(p * 3);
          c.translate(cx, cy - (1 - e) * 30); c.rotate(L.rot + (1 - e) * 0.4); c.scale(1.5 - 0.5 * e, 1.5 - 0.5 * e);
          // scissor-cut chip
          c.beginPath();
          const q = [[-bw / 2, -bh / 2], [bw / 2, -bh / 2], [bw / 2, bh / 2], [-bw / 2, bh / 2]];
          q.forEach(([qx, qy], i) => { const jx = P.j(L.h + i * 11, 5), jy = P.j(L.h + i * 13, 5); i ? c.lineTo(qx + jx, qy + jy) : c.moveTo(qx + jx, qy + jy); });
          c.closePath();
          P.shadow(c, 7, 0.5, 4, 2);
          c.fillStyle = L.ch[0]; c.fill(); P.noShadow(c);
          c.save(); c.clip();
          if (L.photo) {
            const sx = 120 + U.hash(L.h + 9) * 760, sy = 250 + U.hash(L.h + 10) * 1100;
            c.drawImage(S.footage, sx, sy, 140, 140 * bh / bw, -bw / 2, -bh / 2, bw, bh);
            c.fillStyle = "rgba(0,0,0,0.25)"; c.fillRect(-bw / 2, -bh / 2, bw, bh);
          } else if (tex) {
            c.globalCompositeOperation = "multiply"; c.globalAlpha = 0.55;
            c.fillStyle = P.pat(c, tex, 1, U.hash(L.h) * -500, U.hash(L.h + 1) * -500); c.fillRect(-bw / 2, -bh / 2, bw, bh);
            c.globalCompositeOperation = "source-over"; c.globalAlpha = 1;
          }
          // faint printed line remnants from the magazine page
          if (!L.photo && U.hash(L.h + 12) < 0.35) { c.fillStyle = U.rgba(L.ch[1] === C.ink ? "#1b1612" : "#ffffff", 0.18); for (let r = -bh / 2 + 4; r < bh / 2; r += 7) c.fillRect(-bw / 2, r, bw * 0.3, 2); }
          c.restore();
          c.font = L.font; c.textBaseline = "alphabetic"; c.fillStyle = L.photo ? "#fbf4e6" : L.ch[1];
          c.fillText(L.t, -L.tw / 2, L.asc / 2 - L.desc / 2);
          c.restore();
        });
      });
      y += lay.lh;
    });
    P.grain(c, S, 0.08);
  },
});
