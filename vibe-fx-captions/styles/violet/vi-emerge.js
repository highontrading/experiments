// Emerge: every word slides out from behind his body (occluded by him) and swings forward into the caption in front of him.
VFX.style({
  id: "vi-emerge", name: "From Behind", bg: "violet", family: "person",
  fonts: ["Unbounded"],
  desc: "Each word starts hidden behind his torso, slides out past his silhouette and then swings forward in front of him to land in the caption, a real depth hand-off.",
  use: "Playful reveals and storytelling: the words look like they come out of the speaker.",
  needs: ["cut"],
  render(c, S) {
    const { pg } = VI.page(S, { max: 3, chars: 16 });
    if (!pg) return;
    const out = 1 - S.outP, B = S.body, hd = S.head;
    const F = s => U.font(s, "Unbounded", 800);
    const b = VI.block(c, pg.words, { font: F, size: 112, maxW: 900, maxLines: 2, lh: 1.08, cy: VI.capY(S, 1250), upper: true });
    const sz = b.size, startY = hd.y1 + (B.y1 - hd.y1) * 0.18;
    const ws = VI.allWords(b);
    const st = w => {
      const k = U.inv(w.t0 - 0.12, w.t0 + 0.38, S.lt);
      const side = w.cx < B.cx ? -1 : 1;
      const p1 = U.inOut(U.inv(0, 0.55, k)), p2 = U.outBack(U.inv(0.5, 1, k), 1.6);
      // phase 1: behind, slide sideways out of the torso; phase 2: forward and down into place
      const sx = U.clamp(B.cx + side * (Math.min(B.w * 0.55, 300) + w.width * 0.5) * p1, 70 + w.width * 0.5, 1010 - w.width * 0.5);
      const x = U.lerp(sx, w.cx, p2), y = U.lerp(startY + (w.y - startY) * 0.25, w.y, p2);
      const sc = U.lerp(0.55, 1, p2);
      return { k, x, y, sc, front: k >= 0.5 };
    };
    const draw = (w, s, behind) => {
      c.save(); c.translate(s.x, s.y - sz * 0.35); c.scale(s.sc, s.sc);
      c.font = F(sz); c.textAlign = "center"; c.textBaseline = "alphabetic";
      if (behind) { c.fillStyle = "#9d86ff"; c.globalAlpha = out; }
      else { c.shadowColor = "rgba(8,4,30,0.7)"; c.shadowBlur = 26; c.shadowOffsetY = 10; c.fillStyle = w.emph ? "#ff6ad5" : "#ffffff"; c.globalAlpha = out; }
      c.fillText(w.w, 0, sz * 0.35); c.restore();
    };
    const vis = ws.filter(w => S.lt >= w.t0 - 0.12).map(w => [w, st(w)]);
    vis.filter(([, s]) => !s.front).forEach(([w, s]) => draw(w, s, true));
    S.person(c);
    vis.filter(([, s]) => s.front).forEach(([w, s]) => draw(w, s, false));
  },
});
