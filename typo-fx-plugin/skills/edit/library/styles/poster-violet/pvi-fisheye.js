// Fisheye Bulge: the whole poster (footage and a huge type stack) is seen through a breathing
// fisheye lens: the centre swells toward camera, edges squeeze, inside a dark circular lens edge.
VFX.style({
  id: "pvi-fisheye", name: "Fisheye Bulge", bg: "violet", collection: "poster", family: "kinetic",
  fonts: ["Bowlby One", "Space Mono"],
  desc: "The frame and a huge stacked headline behind him are seen through a breathing fisheye lens: the centre swells toward camera, words bend around the bulge and pump on every beat, framed by a dark circular lens edge.",
  use: "Skate, streetwear and hype edits; loud, in-your-face statements.",
  needs: ["cut"], assets: PVI.A("grain.png"),
  render(c, S) {
    const C = PVI.C, out = PVI.out(S);
    // 1) compose flat poster on a layer: footage + type
    const A = U.layer("pvi-fe-a"), ac = A.c;
    ac.drawImage(c.canvas, 0, 0);
    const F = s => U.font(s, "Bowlby One", 400);
    const G = PVI.stack(c, S.words, { id: "fe", font: F, maxW: 840, maxH: 1160, maxSize: 300, lh: 0.86, cy: 960, gap: 0.16, ls: -0.02, upper: true, capH: 0.72 });
    ac.textBaseline = "alphabetic"; ac.lineJoin = "round";
    const cols = [C.acid, "#ffffff", C.pink, C.mint];
    G.all.forEach((w, i) => {
      const k = PVI.k(w, S.lt, 0.16, 0.03); if (k <= 0) return;
      ac.font = F(w.size); ac.letterSpacing = (-0.02 * w.size) + "px"; ac.globalAlpha = out;
      const e = U.outBack(k, 3);
      ac.save(); ac.translate(w.x + w.width / 2, w.base - w.size * 0.36); ac.scale(e, e); ac.translate(-w.width / 2, w.size * 0.36);
      ac.strokeStyle = "#170a42"; ac.lineWidth = w.size * 0.12; ac.strokeText(w.t, 0, 0);
      ac.fillStyle = w.emph ? C.acid : (w.line % 2 ? "#ffd2ec" : "#ffffff"); ac.fillText(w.t, 0, 0);
      ac.restore();
    });
    ac.globalAlpha = 1; ac.letterSpacing = "0px";
    ac.drawImage(S.personCanvas, 0, 0);   // he stands in front of the type, inside the lens
    // 2) separable pillow bulge: rows then columns
    const act = U.activeIdx(S.words, S.lt), aw = S.words[Math.max(0, act)];
    const beat = aw ? U.pulse(S.lt, aw.t0 - 0.02, 0.3) : 0;
    const B = 0.2 + 0.04 * Math.sin(S.t * 1.6) + 0.1 * beat;
    const cx = 540, cy = 980, R = 1050;
    const H1 = U.layer("pvi-fe-b"), hc = H1.c, st = 6;
    for (let y = 0; y < 1920; y += st) {
      const v = (y + st / 2 - cy) / R, f = 1 + B * Math.max(0, 1 - v * v);
      const sw = 1080 / f; hc.drawImage(A.cv, cx - sw / 2, y, sw, st, 0, y, 1080, st);
    }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    for (let x = 0; x < 1080; x += st) {
      const u = (x + st / 2 - cx) / (R * 0.62), f = 1 + B * Math.max(0, 1 - u * u);
      const sh = 1920 / f; c.drawImage(H1.cv, x, cy - sh * (cy / 1920), st, sh, x, 0, st, 1920);
    }
    c.restore();
    // 3) lens edge
    c.save(); const g = c.createRadialGradient(540, 930, 560, 540, 930, 1060); g.addColorStop(0, "rgba(6,2,20,0)"); g.addColorStop(0.7, "rgba(6,2,20,0.55)"); g.addColorStop(1, "rgba(6,2,20,0.95)"); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
    c.globalCompositeOperation = "screen"; c.globalAlpha = 0.25; const hl = c.createRadialGradient(330, 520, 10, 330, 520, 380); hl.addColorStop(0, "#fff"); hl.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = hl; c.fillRect(0, 0, 1080, 1920);
    c.restore();
    PVI.grain(c, S, 0.12);
  },
});
