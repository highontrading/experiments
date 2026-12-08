// Editorial Stack: a magazine headline lock-up; every line is justified to the same width in a different face and size.
VFX.style({
  id: "lr-editorial-stack", name: "Editorial Stack", bg: "living-room", family: "layout",
  fonts: ["Playfair Display", "Instrument Serif", "DM Sans"],
  desc: "The phrase builds as a justified magazine-cover lock-up: each line fills the same width in a different face, from heavy roman caps to airy italic to tracked sans.",
  use: "Big hooks and title moments where one line should feel like a printed cover.",
  needs: [],
  render(c, S) {
    const pages = LR.pages(S.words, { max: 6, chars: 28 });
    const pg = LR.pageAt(pages, S.lt); if (!pg) return;
    const out = LR.out(S);
    // chunk the page into 2-4 lines of ~1-3 words, alternating faces
    const ws = pg.words; const chunks = [];
    let cur = [], len = 0;
    const tgt = Math.max(6, Math.ceil(ws.reduce((n, w) => n + w.w.length + 1, 0) / Math.min(4, Math.max(2, Math.ceil(ws.length / 2)))));
    ws.forEach(w => { if (cur.length && (len + w.w.length > tgt || cur.length >= 3)) { chunks.push(cur); cur = []; len = 0; } cur.push(w); len += w.w.length + 1; });
    if (cur.length) chunks.push(cur);
    const faces = [
      { f: s => U.font(s, "Playfair Display", 800), up: true, sp: 0.02, col: LR.C.cream },
      { f: s => U.font(s, "Instrument Serif", 400, "italic"), up: false, sp: 0, col: "#ffc77d" },
      { f: s => U.font(s, "DM Sans", 700), up: true, sp: 0.22, col: LR.C.cream },
    ];
    const Wd = 840;
    const rows = chunks.map((ch, ri) => {
      const fc = faces[(ri + (pg.i % 2)) % 3];
      const txt = ch.map(w => fc.up ? w.w.toUpperCase() : w.w);
      // fit size to width
      let s = 300;
      for (; s > 30; s -= 3) { c.font = fc.f(s); c.letterSpacing = (s * fc.sp) + "px"; const tw = c.measureText(txt.join(" ")).width - s * fc.sp; if (tw <= Wd) break; }
      s = Math.min(s, fc.up && fc.sp > 0.1 ? 78 : 190);
      c.font = fc.f(s); c.letterSpacing = (s * fc.sp) + "px";
      const parts = txt.map(t => c.measureText(t).width);
      const sp = c.measureText(" ").width;
      const tot = parts.reduce((a, b) => a + b, 0) + sp * (txt.length - 1) - s * fc.sp;
      return { ch, txt, fc, s, parts, sp, tot };
    });
    let H = rows.reduce((n, r) => n + r.s * 0.86, 0) + (rows.length - 1) * 22;
    const scl = Math.min(1, 560 / H);
    const yb = 1440; let y = yb - H * scl;
    c.save(); c.globalAlpha = out * U.smooth(0, 0.35, S.lt);
    LR.glow(c, 540, yb - H * scl / 2, 720, "14,9,5", 0.6, "source-over"); c.restore();
    c.save(); c.translate(540, 0); c.scale(scl, scl); c.translate(-540, 0); y = y / scl + (yb - yb / scl) * 0; 
    c.restore();
    // draw rows
    let yy = yb - H * scl;
    rows.forEach((r, ri) => {
      const rh = r.s * 0.86 * scl;
      const base = yy + rh;
      const x0 = 540 - r.tot * scl / 2;
      let x = x0;
      r.ch.forEach((w, j) => {
        const k = U.inv(w.t0 - 0.06, w.t0 + 0.24, S.lt);
        if (k > 0) {
          const e = U.outCubic(k);
          c.save(); c.beginPath(); c.rect(x - 10, base - rh * 1.25, r.parts[j] * scl + 30, rh * 1.5); c.clip();
          c.translate(x, base + (1 - e) * rh * 0.9); c.scale(scl, scl);
          c.font = r.fc.f(r.s); c.letterSpacing = (r.s * r.fc.sp) + "px"; c.globalAlpha = out;
          LR.shadow(c, 18, 0.5, 2);
          c.fillStyle = w.emph ? LR.C.amber : r.fc.col; c.fillText(r.txt[j], 0, 0);
          c.restore();
        }
        x += (r.parts[j] + r.sp) * scl;
      });
      yy += rh + 22 * scl;
      // hairline between rows
      if (ri < rows.length - 1) { const hk = U.outCubic(U.inv(r.ch[r.ch.length - 1].t0, r.ch[r.ch.length - 1].t0 + 0.3, S.lt)); c.globalAlpha = out * 0.55 * hk; c.fillStyle = LR.C.cream; c.fillRect(540 - 420 * hk, yy - 11 * scl, 840 * hk, 1.2); c.globalAlpha = 1; }
    });
    c.letterSpacing = "0px";
  },
});
