// Tie-Dye: his white tee soaks up a spiral tie-dye, and the line is printed huge behind him in the
// same dyed cotton (with soft bleed edges and a white crinkle), like merch for the poster.
VFX.style({
  id: "pvi-tie-dye", name: "Tie-Dye", bg: "violet", collection: "poster", family: "material",
  fonts: ["Fredoka", "Caveat"],
  desc: "His white tee soaks up a turning spiral tie-dye in acid, tangerine, pink, violet and mint, and the line is dyed huge into the wall behind him in the same cotton colours, with soft bleeding edges.",
  use: "Summer, festival and good-vibes content; merch and fashion lines.",
  needs: ["cut"], assets: PVI.A("tiedye.jpg", "grain.png"),
  render(c, S) {
    const C = PVI.C, out = PVI.out(S), td = S.img(PVI.T + "tiedye.jpg");
    const F = s => U.font(s, "Fredoka", 700);
    const G = PVI.stack(c, S.words, { id: "tdy", font: F, maxW: 1000, maxH: 1100, maxSize: 300, lh: 0.86, top: 300, gap: 0.16, ls: -0.02, upper: false, capH: 0.72 });
    const L = U.layer("pvi-tdy"), lc = L.c;
    lc.textBaseline = "alphabetic"; lc.lineJoin = "round";
    G.all.forEach(w => {
      const k = PVI.k(w, S.lt, 0.45, 0.05); if (k <= 0) return;
      lc.font = F(w.size); lc.letterSpacing = (-0.02 * w.size) + "px"; lc.globalAlpha = U.clamp(k * 1.5);
      lc.save(); if (k < 1) lc.filter = `blur(${(1 - k) * 16}px)`; lc.fillStyle = "#000"; lc.fillText(w.w, w.x, w.base); lc.restore();
    });
    if (td) {
      lc.globalCompositeOperation = "source-in";
      lc.save(); lc.translate(540, 820); lc.rotate(-S.t * 0.15); lc.drawImage(td, -1000, -1000, 2000, 2000); lc.restore();
    }
    lc.globalCompositeOperation = "source-over";
    // soft dye bleed halo + crisp print
    c.save(); c.globalAlpha = out * 0.55; c.filter = "blur(14px) saturate(1.2)"; c.drawImage(L.cv, 0, 0); c.restore();
    c.save(); c.globalAlpha = out; c.drawImage(L.cv, 0, 0); c.restore();
    // the tee: tie-dye multiplied onto the bright parts of his torso
    const P = U.layer("pvi-tdy-p"), pc = P.c;
    pc.drawImage(S.personCanvas, 0, 0);
    const hd = S.head, bd = S.body, k0 = U.outCubic(U.inv(0.1, 0.9, S.lt));
    if (td) {
      pc.globalCompositeOperation = "source-atop";
      // only the tee region: between the chin and the waist
      pc.save(); pc.beginPath(); pc.rect(0, hd.y1 + hd.h * 0.12, 1080, bd.h * 0.33); pc.clip();
      pc.globalCompositeOperation = "multiply"; pc.globalAlpha = 0.95 * k0;
      pc.translate(hd.cx, hd.y1 + bd.h * 0.18); pc.rotate(S.t * 0.2); pc.drawImage(td, -420, -420, 840, 840);
      pc.restore();
      pc.globalCompositeOperation = "destination-in"; pc.drawImage(S.personCanvas, 0, 0);
    }
    S.person(c);
    c.save(); c.globalAlpha = 1; c.drawImage(P.cv, 0, 0); c.restore();
    PVI.grain(c, S, 0.12);
  },
});
