// Varsity Arch: collegiate chenille lettering arched over his head, a giant jersey number behind him.
VFX.style({
  id: "prr-varsity-arch", name: "Varsity Arch", bg: "rouge-red", family: "layout", collection: "poster",
  fonts: ["Alfa Slab One", "Archivo", "Inter"],
  desc: "The opening words arch over his head in triple-outlined varsity chenille letters, a giant stitched jersey number sits behind him, and the rest of the line lands in straight block letters across his legs.",
  use: "Team, community, challenge and achievement content with a sports-merch feel.",
  needs: ["cut"], assets: PRR.ALL,
  render(c, S) {
    const K = PRR.C, lt = S.lt, out = PRR.out(S);
    const words = PRR.up(S.words);
    const nA = Math.max(1, Math.min(words.length - 1, Math.round(words.length * 0.4)));
    const arch = words.slice(0, nA), rest = words.slice(nA);
    const fontFn = s => U.font(s, "Alfa Slab One", 400);
    const che = PRR.img(S, "chenille.jpg");
    const varsity = (g, txt, x, y, s, emph, rot = 0) => {
      g.save(); g.translate(x, y); g.rotate(rot); g.font = fontFn(s); g.textAlign = "center"; g.lineJoin = "round";
      g.lineWidth = s * 0.34; g.strokeStyle = K.black; g.strokeText(txt, 3, 5);
      g.lineWidth = s * 0.24; g.strokeStyle = K.bone; g.strokeText(txt, 0, 0);
      g.lineWidth = s * 0.12; g.strokeStyle = K.cobalt; g.strokeText(txt, 0, 0);
      g.fillStyle = emph ? K.acid : K.bone; g.fillText(txt, 0, 0);
      g.restore();
    };
    // behind: giant number + arch
    const B = U.layer("prr-va-b"), b = B.c;
    const nk = U.outCubic(U.inv(0.05, 0.5, lt));
    b.save(); b.globalAlpha = 0.95 * nk; b.font = U.font(820, "Archivo", 900); b.textAlign = "center"; b.lineJoin = "round";
    b.lineWidth = 20; b.strokeStyle = K.bone; b.setLineDash([2, 14]); b.lineCap = "round"; b.strokeText("07", S.W / 2, 1290); b.setLineDash([]);
    b.lineWidth = 8; b.strokeStyle = K.bone; b.strokeText("07", S.W / 2, 1290);
    b.fillStyle = "rgba(80,4,14,0.55)"; b.fillText("07", S.W / 2, 1290); b.restore();
    // arch geometry
    const cx = S.head.cx, cy = S.head.cy + 190, rx = 440, ry = 300;
    const pts = []; let len = 0;
    for (let i = 0; i <= 200; i++) { const a = -Math.PI + 0.32 + (Math.PI - 0.64) * i / 200; const p = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; if (i) len += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); p.push(len); pts.push(p); }
    const at = d => { let i = 1; while (i < pts.length - 1 && pts[i][2] < d) i++; const p0 = pts[i - 1], p1 = pts[i], t = U.clamp((d - p0[2]) / Math.max(1e-3, p1[2] - p0[2])); return [p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t, Math.atan2(p1[1] - p0[1], p1[0] - p0[0])]; };
    const archTxt = arch.map(w => w.w).join(" ");
    let s = 130; b.font = fontFn(s); b.letterSpacing = "0px";
    const tl = () => [...archTxt].reduce((a, ch) => a + b.measureText(ch).width + s * 0.1, 0);
    while (tl() > len * 0.92 && s > 50) { s -= 4; b.font = fontFn(s); }
    let d = (len - tl()) / 2, ci = 0;
    arch.forEach((w, wi) => {
      const chars = [...w.w + (wi < arch.length - 1 ? " " : "")];
      chars.forEach((ch, j) => {
        const cw = b.measureText(ch).width + s * 0.1;
        const k = U.inv(w.t0 - 0.03 + j * 0.025, w.t0 + 0.1 + j * 0.025, lt);
        if (PRR.on(w, lt) && ch !== " " && k > 0) { const [x, y, r] = at(d + cw / 2); b.save(); b.globalAlpha = U.clamp(k * 1.5); varsity(b, ch, x, y - 6 * (1 - k), s, w.emph, r); b.restore(); }
        d += cw; ci++;
      });
    });
    if (che) PRR.texOn(b, S, "chenille.jpg", "overlay", 0.55, 0.7);
    PRR.light(b, S, 0.3);
    PRR.personShadow(b, S, 28, 16, 22, 0.5);
    c.save(); c.globalAlpha = out; c.drawImage(B.cv, 0, 0); c.restore();
    S.person(c);
    // front: rest in straight block across the legs
    if (rest.length) {
      const yTop = Math.max(S.map(0, 1190)[1], S.head.y1 + 560), yBot = 1460;
      const fb = PRR.fitBox(c, rest, 880, yBot - yTop, fontFn, 150, 1.25, 40, 0.28);
      const F = U.layer("prr-va-f"), f = F.c;
      fb.lines.forEach((ln, li) => ln.words.forEach(w => {
        if (!PRR.on(w, lt)) return;
        const k = U.outBack(PRR.k(w, lt, 0.2), 2);
        const x = S.W / 2 - ln.width / 2 + w.x + w.width / 2, y = yTop + fb.asc + li * fb.lh + 10;
        f.save(); f.translate(x, y - fb.asc / 2); f.scale(k, k); varsity(f, w.w, 0, fb.asc / 2, fb.size, w.emph); f.restore();
      }));
      if (che) PRR.texOn(f, S, "chenille.jpg", "overlay", 0.5, 0.7);
      c.save(); c.globalAlpha = out; c.shadowColor = "rgba(0,0,0,0.5)"; c.shadowBlur = 20; c.shadowOffsetY = 12; c.drawImage(F.cv, 0, 0); c.restore();
    }
    PRR.grain(c, S, 0.22);
  },
});
