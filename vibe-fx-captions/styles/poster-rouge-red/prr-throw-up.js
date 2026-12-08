// Throw-Up: fat bubble graffiti behind him; where he blocks it the black outline carries on over his body.
VFX.style({
  id: "prr-throw-up", name: "Throw-Up", bg: "rouge-red", family: "material", collection: "poster",
  fonts: ["Bagel Fat One"],
  desc: "Every word is a fat bubble-letter throw-up painted on the wall behind him: acid fill, thick black outline, cobalt 3D drop and white shine; where his body covers it the black outline keeps going over him.",
  use: "Loud, playful street-energy lines; drops, collabs and anything that should feel like a wall piece.",
  needs: ["cut"], assets: PRR.ALL,
  render(c, S) {
    const K = PRR.C, lt = S.lt;
    const fontFn = s => U.font(s, "Bagel Fat One", 400);
    const fb = PRR.fitBox(c, PRR.up(S.words), 960, 1050, fontFn, 250, 1.0, 50, 0.12);
    c.font = fontFn(fb.size);
    const top = 300 + fb.asc, out = PRR.out(S), sz = fb.size;
    const place = [];
    fb.lines.forEach((ln, li) => {
      const x0 = S.W / 2 - ln.width / 2 + (li % 2 ? 22 : -22);
      ln.words.forEach(w => place.push({ w, x: x0 + w.x, y: top + li * fb.lh, r: (U.hash(w.i * 1.7 + S.seed) - 0.5) * 0.1 }));
    });
    const L = U.layer("prr-tu"), g = L.c;
    const draw = (gg, ghost) => place.forEach(p => {
      if (!PRR.on(p.w, lt)) return;
      const k = U.outBack(PRR.k(p.w, lt, 0.24), 2.2);
      gg.save(); gg.translate(p.x + p.w.width / 2, p.y - fb.asc / 2); gg.rotate(p.r); gg.scale(k, k); gg.translate(-p.w.width / 2, fb.asc / 2);
      gg.font = fontFn(sz); gg.lineJoin = "round"; gg.letterSpacing = (-sz * 0.03) + "px";
      if (ghost) { gg.lineWidth = sz * 0.07; gg.strokeStyle = K.black; gg.strokeText(p.w.w, 0, 0); gg.lineWidth = sz * 0.022; gg.strokeStyle = p.w.emph ? K.bone : K.acid; gg.strokeText(p.w.w, 0, 0); gg.restore(); return; }
      // outer cobalt halo + 3D drop
      gg.lineWidth = sz * 0.2; gg.strokeStyle = K.cobalt; gg.strokeText(p.w.w, 10, 12);
      for (let d = 12; d > 0; d -= 3) { gg.lineWidth = sz * 0.1; gg.strokeStyle = K.black; gg.strokeText(p.w.w, d, d); gg.fillStyle = K.black; gg.fillText(p.w.w, d, d); }
      gg.lineWidth = sz * 0.1; gg.strokeStyle = K.black; gg.strokeText(p.w.w, 0, 0);
      const gr = gg.createLinearGradient(0, -fb.asc, 0, 0);
      const f = p.w.emph ? [K.bone, "#d9c9ad"] : [K.acid, "#9fc61c"];
      gr.addColorStop(0, f[0]); gr.addColorStop(1, f[1]); gg.fillStyle = gr; gg.fillText(p.w.w, 0, 0);
      // shine
      gg.save(); gg.globalCompositeOperation = "source-atop"; gg.globalAlpha = 0.85; gg.lineWidth = sz * 0.035; gg.strokeStyle = "#ffffff"; gg.lineCap = "round";
      gg.beginPath(); gg.rect(0, -fb.asc * 1.1, p.w.width, fb.asc * 0.42); gg.clip(); gg.fillStyle = "rgba(255,255,255,0.35)"; gg.fillText(p.w.w, -sz * 0.03, -sz * 0.03); gg.restore();
      gg.restore();
    });
    draw(g, false);
    PRR.spray(g, S, S.W / 2, 700, 700, K.cobalt, 0.12 * S.inP);
    PRR.erode(g, S, 9, 1, 0.5, 0.25);
    PRR.light(g, S, 0.35);
    PRR.personShadow(g, S, 30, 16, 26, 0.5);
    c.save(); c.globalAlpha = out; c.drawImage(L.cv, 0, 0); c.restore();
    S.person(c);
    PRR.ghost(c, S, gg => draw(gg, true), 0.9 * out, true);
    PRR.grain(c, S, 0.24);
  },
});
