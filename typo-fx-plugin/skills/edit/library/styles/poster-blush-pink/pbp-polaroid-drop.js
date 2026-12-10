// Polaroid Drop: each phrase lands as a taped instant photo of the speaker himself, a live cut-out
// on a pastel backdrop, with the words handwritten in the white strip below.
VFX.style({
  id: "pbp-polaroid-drop", name: "Polaroid Drop", bg: "blush-pink", family: "person", collection: "poster",
  fonts: ["Caveat", "Inter"],
  desc: "Each phrase drops in as a taped instant photo of the speaker, a live cut-out of him on a butter, mint or lilac backdrop, with the words handwritten in marker on the white strip below, piling into a scrapbook spread.",
  use: "Storytimes, memories, recaps and 'photo dump' style content.",
  needs: ["cut"],
  assets: ["assets/tex/poster-blush-pink/paper.jpg"],
  render(c, S) {
    const P = PBP, C = P.C, lt = S.lt, out = P.out(S);
    const pages = U.pages(S.words, { max: 4, chars: 20 });
    const n = pages.length;
    const BG = ["#ffe07a", "#a9e6cc", "#cdb8f4", "#ffb8cc"];
    const pw = n <= 2 ? 440 : 380, ph = pw * 1.2, img = pw * 0.86;
    const slots = n <= 2 ? [[300, 980, -0.08], [780, 1120, 0.07]] : [[260, 820, -0.1], [820, 900, 0.08], [300, 1250, 0.06], [800, 1290, -0.07], [540, 1060, 0.02]];
    const tex = S.img(P.A("paper.jpg"));
    const H = S.head;
    pages.forEach((pg, i) => {
      const t = lt - pg.t0 + 0.08; if (t <= 0) return;
      const sl = slots[i % slots.length];
      const f = U.outCubic(U.clamp(t / 0.35)), land = U.clamp(t / 0.35);
      const x = sl[0], y = sl[1] - (1 - f) * 120, rot = sl[2] + (1 - f) * 0.3 * (i % 2 ? 1 : -1), sc = 1.15 - 0.15 * f;
      c.save(); c.globalAlpha = out * U.clamp(t * 5); c.translate(x, y); c.rotate(rot); c.scale(sc, sc);
      c.shadowColor = "rgba(70,20,30,0.35)"; c.shadowBlur = 24 * f + 6; c.shadowOffsetY = 10 * f + 4;
      c.fillStyle = "#fbf8f2"; c.fillRect(-pw / 2, -ph / 2, pw, ph); c.shadowColor = "transparent";
      if (tex) { c.globalAlpha *= 0.35; c.globalCompositeOperation = "multiply"; c.fillStyle = c.createPattern(tex, "repeat"); c.fillRect(-pw / 2, -ph / 2, pw, ph); c.globalCompositeOperation = "source-over"; c.globalAlpha = out * U.clamp(t * 5); }
      // the photo: live cut-out of him on a pastel seamless
      const ix = -img / 2, iy = -ph / 2 + (pw - img) / 2;
      c.fillStyle = BG[i % BG.length]; c.fillRect(ix, iy, img, img);
      c.save(); c.beginPath(); c.rect(ix, iy, img, img); c.clip();
      const zoom = [2.2, 1.3, 2.8, 1.0][i % 4];
      const cw = H.h * zoom * 1.25, cx = H.cx - cw / 2, cy = H.y0 - H.h * 0.35 * zoom * 0.5;
      c.drawImage(S.personCanvas, cx, cy, cw, cw, ix, iy, img, img);
      // light leak + develop
      const dev = U.clamp(t / 0.6);
      c.fillStyle = `rgba(255,250,240,${(1 - dev) * 0.85})`; c.fillRect(ix, iy, img, img);
      const g = c.createLinearGradient(ix, iy, ix + img, iy + img); g.addColorStop(0, "rgba(255,180,120,0.25)"); g.addColorStop(0.4, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(ix, iy, img, img);
      c.restore();
      // handwritten caption
      const txt = pg.words.map(w => w.w).join(" ");
      const fs = U.fit(c, txt, pw * 0.88, 58, s => U.font(s, "Caveat", 700), 26);
      c.font = U.font(fs, "Caveat", 700); c.textBaseline = "alphabetic";
      let tx = -c.measureText(txt).width / 2; const ty = ph / 2 - (ph - pw) / 2 + 6;
      pg.words.forEach(w => {
        const s = w.w + " ", ww = c.measureText(s).width, k = U.clamp((lt - w.t0 + 0.05) / 0.2);
        if (k > 0) { c.save(); c.beginPath(); c.rect(tx, ty - fs, ww * k, fs * 1.5); c.clip(); c.fillStyle = w.emph ? C.cherry : "#2a1a22"; c.fillText(s, tx, ty); c.restore(); }
        tx += ww;
      });
      // tape
      c.fillStyle = "rgba(255,255,255,0.55)"; c.save(); c.translate(0, -ph / 2); c.rotate(-0.06 + i * 0.05); c.fillRect(-60, -18, 120, 36); c.restore();
      c.restore();
    });
    P.grain(c, S, 0.06);
  },
});
