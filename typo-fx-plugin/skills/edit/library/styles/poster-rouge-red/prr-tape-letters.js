// Tape Letters: every letter built strip by strip out of cloth gaffer tape on the wall behind him.
VFX.style({
  id: "prr-tape-letters", name: "Tape Letters", bg: "rouge-red", family: "material", collection: "poster",
  fonts: ["Inter"],
  desc: "The line is spelled out in blocky letters made of torn strips of cream cloth gaffer tape stuck to the wall behind him, strip by strip as each word is spoken, the key word in acid-yellow floor tape.",
  use: "DIY, behind-the-scenes, studio and maker content: type that looks built by hand on set.",
  needs: ["cut"], assets: PRR.ALL,
  render(c, S) {
    const K = PRR.C, lt = S.lt, out = PRR.out(S);
    const words = PRR.up(S.words);
    const sp = 0.95, wsp = 2.0;
    const ww = w => [...w.w].reduce((a, ch) => a + PRR.tapeW(ch) + sp, -sp);
    // u = grid unit; "size" for the flow = 4u (cap height)
    const fl = PRR.flowHead(c, S, words, null, { top: 300, maxSize: 200, minSize: 40, lead: 1.32, gapK: 0.5, bottomRaw: 680, ascK: 1, measure: (w, s) => ww(w) * s / 4 });
    const u = fl.size / 4, tw = u * 0.78;
    const L = U.layer("prr-tape"), g = L.c;
    const cloth = PRR.img(S, "cloth.jpg");
    fl.rows.forEach(row => {
      const y0 = row.y - fl.asc;
      row.items.forEach(it => {
        const w = it.w;
        if (!PRR.on(w, lt)) return;
        let cx = it.x, n = 0;
        const strips = [];
        [...w.w].forEach((ch, ci) => { (PRR.TAPE[ch] || []).forEach((st, si) => strips.push({ st, cx, ci, si })); cx += (PRR.tapeW(ch) + sp) * u; });
        const per = Math.min(0.035, 0.32 / Math.max(1, strips.length));
        strips.forEach((s, k) => {
          const t = w.t0 - 0.04 + k * per; if (lt < t) return;
          const a = U.outCubic(U.inv(t, t + 0.08, lt));
          const [x1, y1, x2, y2] = s.st, h = U.hash(w.i * 17 + s.ci * 5 + s.si);
          const ax = s.cx + x1 * u, ay = y0 + y1 * u, bx = s.cx + x2 * u, by = y0 + y2 * u;
          const ang = Math.atan2(by - ay, bx - ax) + (h - 0.5) * 0.06, len = Math.hypot(bx - ax, by - ay) + tw * (0.9 + h * 0.4);
          g.save(); g.translate((ax + bx) / 2, (ay + by) / 2); g.rotate(ang); g.scale(1, a);
          // strip with torn ends
          g.beginPath(); g.moveTo(-len / 2, -tw / 2);
          g.lineTo(len / 2 - 2, -tw / 2);
          for (let i = 0; i <= 6; i++) g.lineTo(len / 2 + (i % 2 ? 4 : -2) * (0.5 + U.hash(h * 9 + i)), -tw / 2 + tw * i / 6);
          g.lineTo(-len / 2, tw / 2);
          for (let i = 6; i >= 0; i--) g.lineTo(-len / 2 + (i % 2 ? -4 : 2) * (0.5 + U.hash(h * 7 + i)), -tw / 2 + tw * i / 6);
          g.closePath();
          g.shadowColor = "rgba(0,0,0,0.45)"; g.shadowBlur = 5; g.shadowOffsetY = 3;
          g.fillStyle = w.emph ? "#e3ea2a" : "#e9e1cf"; g.fill(); g.shadowColor = "transparent";
          g.save(); g.clip();
          if (cloth) { g.globalCompositeOperation = "overlay"; g.globalAlpha = 0.55; g.fillStyle = PRR.pat(g, cloth, h * 300, 0, 0.5); g.fillRect(-len, -tw, len * 2, tw * 2); }
          g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
          const sh = g.createLinearGradient(0, -tw / 2, 0, tw / 2); sh.addColorStop(0, "rgba(255,255,255,0.22)"); sh.addColorStop(0.35, "rgba(255,255,255,0.04)"); sh.addColorStop(1, "rgba(0,0,0,0.2)");
          g.fillStyle = sh; g.fillRect(-len, -tw, len * 2, tw * 2);
          g.restore(); g.restore();
        });
      });
    });
    PRR.light(g, S, 0.3);
    PRR.personShadow(g, S, 26, 14, 20, 0.45);
    c.save(); c.globalAlpha = out; c.drawImage(L.cv, 0, 0); c.restore();
    S.person(c);
    PRR.grain(c, S, 0.2);
  },
});
