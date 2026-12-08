// Floating Cubes: surreal floating objects. Each phrase is printed on a solid cube that pops into the air around
// the sitter, some drifting behind him and some in front, bobbing gently with soft shadows on the wall.
VFX.style({
  id: "pcs-floating-cubes", name: "Floating Cubes", bg: "chair-studio", family: "kinetic", collection: "poster",
  fonts: ["Hanken Grotesk", "Inter"],
  desc: "Each phrase is printed on a warm-white cube that pops into the air around the sitter, some behind him and some in front, bobbing gently and casting soft shadows on the wall.",
  use: "Lists, tips and step-by-step lines; playful product or idea explainers.",
  needs: ["cut"], assets: [PCS.TEX("plaster.jpg"), PCS.TEX("grain.png")],
  render(c, S) {
    const C = PCS.C, ex = PCS.exit(S), hd = S.head;
    const pages = U.pages(S.words, { max: 2, chars: 13 });
    // slots: [x, y (screen centre), behind?]; spread through the empty space first
    const slots = [[250, 410, 1], [760, 380, 1], [230, 700, 1], [880, 760, 0], [330, 1110, 0], [880, 1240, 0], [180, 1390, 0], [600, 1420, 0]];
    const fam = "Hanken Grotesk";
    const cubes = pages.map((pg, k) => {
      const txt = pg.words.map(w => PCS.clean(w.w)).join(" ");
      const hero = pg.words.some(w => w.emph);
      const fs = PCS.memo("cubefs|" + txt, () => PCS.fitW(c, txt, 330, 64, s => U.font(s, fam, 800), -1));
      c.font = U.font(fs, fam, 800); c.letterSpacing = "-1px"; const tw = c.measureText(txt).width; c.letterSpacing = "0px";
      const fw = Math.max(tw + 56, 150), fh = Math.max(fs * 1.25 + 40, 130);
      const [sx, sy, behind] = slots[k % slots.length];
      return { pg, txt, hero, fs, fw, fh, x: U.clamp(sx, 60 + fw / 2, 1020 - fw / 2), y: sy, behind, k };
    });
    const drawCube = (cb) => {
      const { pg, fw, fh, k } = cb;
      const p = U.inv(pg.t0 - 0.08, pg.t0 + 0.4, S.lt); if (p <= 0) return;
      const sc = U.outBack(p, 2.4);
      const bob = Math.sin(S.t * 1.1 + k * 2.1) * 8, rot = Math.sin(S.t * 0.7 + k) * 0.03 + (k % 2 ? 0.05 : -0.06);
      const d = fh * 0.32;                                      // depth: top + right faces visible
      const face = cb.hero ? C.tomato : C.white, ink = cb.hero ? C.white : C.ink;
      const top = cb.hero ? "#f27a63" : "#ffffff", side = cb.hero ? "#b8321d" : "#c9c2b6";
      c.save(); c.globalAlpha = ex; c.translate(cb.x, cb.y + bob); c.rotate(rot); c.scale(sc, sc);
      // shadow on the wall behind
      c.save(); c.filter = "blur(16px)"; c.fillStyle = "rgba(25,38,52,0.3)"; c.fillRect(-fw / 2 + 36, -fh / 2 + 44, fw + d * 0.6, fh); c.restore();
      // top and right faces
      c.fillStyle = top; c.beginPath(); c.moveTo(-fw / 2, -fh / 2); c.lineTo(-fw / 2 + d, -fh / 2 - d * 0.7); c.lineTo(fw / 2 + d, -fh / 2 - d * 0.7); c.lineTo(fw / 2, -fh / 2); c.closePath(); c.fill();
      c.fillStyle = side; c.beginPath(); c.moveTo(fw / 2, -fh / 2); c.lineTo(fw / 2 + d, -fh / 2 - d * 0.7); c.lineTo(fw / 2 + d, fh / 2 - d * 0.7); c.lineTo(fw / 2, fh / 2); c.closePath(); c.fill();
      // front face with a soft light falloff
      c.fillStyle = face; c.fillRect(-fw / 2, -fh / 2, fw, fh);
      const g = c.createLinearGradient(-fw / 2, -fh / 2, fw / 2, fh / 2); g.addColorStop(0, "rgba(255,255,255,0.12)"); g.addColorStop(1, "rgba(30,40,50,0.14)");
      c.fillStyle = g; c.fillRect(-fw / 2, -fh / 2, fw, fh);
      const pl = PCS.pattern(c, S, "plaster.jpg"); if (pl) { c.save(); c.globalCompositeOperation = "multiply"; c.globalAlpha = 0.35; c.fillStyle = pl; c.fillRect(-fw / 2, -fh / 2 - d, fw + d, fh + d); c.restore(); }
      // edge highlights
      c.strokeStyle = "rgba(255,255,255,0.7)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-fw / 2, fh / 2); c.lineTo(-fw / 2, -fh / 2); c.lineTo(fw / 2, -fh / 2); c.stroke();
      // printed words
      c.font = U.font(cb.fs, fam, 800); c.letterSpacing = "-1px"; c.textBaseline = "middle"; c.fillStyle = ink;
      let x = -c.measureText(cb.txt).width / 2; const sp = c.measureText(" ").width;
      pg.words.forEach(w => { const t = PCS.clean(w.w); const ww = c.measureText(t).width; if (PCS.on(w, S)) c.fillText(t, x, 2); x += ww + sp; });
      c.letterSpacing = "0px";
      c.font = U.font(13, "Inter", 700); c.globalAlpha = ex * 0.55; c.fillText(String(k + 1).padStart(2, "0"), -fw / 2 + 12, -fh / 2 + 18);
      c.restore();
    };
    cubes.filter(q => q.behind).forEach(drawCube);
    S.person(c);
    cubes.filter(q => !q.behind).forEach(drawCube);
    PCS.grain(c, S, 0.1);
  },
});
