// Washi Tape: each phrase is handwritten on a torn paper strip that gets taped onto the
// frame with translucent patterned washi tape, building a little scrapbook collage.
VFX.style({
  id: "bp-washi-tape", name: "Washi Tape", bg: "blush-pink", family: "layout",
  fonts: ["Kalam"],
  desc: "Each phrase arrives on a torn paper strip, handwritten in berry ink and stuck down with translucent patterned washi tape, stacking into a scrapbook collage.",
  use: "Journaling, lists, recaps and cosy diary-style storytelling.",
  needs: [],
  render(c, S) {
    const C = BP.C, lt = S.lt, out = BP.out(S);
    const pages = U.pages(S.words, { max: 4, chars: 20 });
    let cur = 0; pages.forEach((p, i) => { if (lt >= p.t0 - 0.06) cur = i; });
    const F = s => U.font(s, "Kalam", 700);
    const tapes = [
      { base: "rgba(244,143,177,0.62)", dot: "rgba(255,255,255,0.75)", kind: "dots" },
      { base: "rgba(201,180,230,0.62)", dot: "rgba(255,255,255,0.6)", kind: "stripes" },
      { base: "rgba(234,215,160,0.65)", dot: "rgba(194,24,91,0.45)", kind: "hearts" },
    ];
    const first = Math.max(0, cur - 2);
    for (let i = first; i <= cur; i++) {
      const pg = pages[i];
      const depth = cur - i;
      const age = lt - pg.t0 + 0.06;
      const txt = pg.words.map(w => w.w).join(" ");
      const fs = U.fit(c, txt, 760, 78, F, 40);
      c.font = F(fs);
      const tw = c.measureText(txt).width;
      const sw = tw + 110, sh = fs * 1.7;
      const slot = (i % 3);
      const cx = 540 + [-30, 34, -10][slot], cy = 1300 - depth * (sh + 18) - (depth ? 0 : 0);
      const rot = [-0.04, 0.035, -0.02][slot];
      const k = U.outBack(U.inv(0, 0.28, age), 1.3);
      const shiftUp = depth === 0 ? 0 : 0;
      c.save(); c.globalAlpha = out * U.clamp(k * 2) * (depth === 2 ? 0.75 : 1);
      c.translate(cx, cy - shiftUp); c.rotate(rot + (1 - k) * 0.12); c.scale(0.9 + 0.1 * k, 0.9 + 0.1 * k);
      // torn paper strip
      c.save(); c.shadowColor = "rgba(74,16,38,0.22)"; c.shadowBlur = 14; c.shadowOffsetY = 6;
      c.beginPath();
      const x0 = -sw / 2, y0 = -sh / 2;
      c.moveTo(x0, y0);
      for (let j = 0; j <= 20; j++) c.lineTo(x0 + sw * j / 20, y0 + U.rnd(i * 50 + j, -4, 4));
      for (let j = 0; j <= 8; j++) c.lineTo(x0 + sw + U.rnd(i * 70 + j, -7, 7), y0 + sh * j / 8);
      for (let j = 20; j >= 0; j--) c.lineTo(x0 + sw * j / 20, y0 + sh + U.rnd(i * 90 + j, -4, 4));
      for (let j = 8; j >= 0; j--) c.lineTo(x0 + U.rnd(i * 110 + j, -7, 7), y0 + sh * j / 8);
      c.closePath(); c.fillStyle = i % 2 ? "#fffaf2" : "#fdf3f0"; c.fill(); c.restore();
      // faint ruled line
      c.strokeStyle = "rgba(194,24,91,0.15)"; c.lineWidth = 2; c.beginPath(); c.moveTo(x0 + 30, fs * 0.5); c.lineTo(x0 + sw - 30, fs * 0.5); c.stroke();
      // text, word by word
      c.font = F(fs); c.textBaseline = "alphabetic";
      let x = -tw / 2; const sp = c.measureText(" ").width;
      for (const w of pg.words) {
        const ww = c.measureText(w.w).width;
        const a = U.outCubic(U.inv(w.t0 - 0.04, w.t0 + 0.12, lt));
        c.globalAlpha = out * a * (depth === 2 ? 0.75 : 1);
        c.fillStyle = w.emph ? C.rasp : C.berry; c.fillText(w.w, x, fs * 0.36);
        x += ww + sp;
      }
      c.globalAlpha = out * U.clamp(k * 2);
      // washi tape across the left end
      const T = tapes[i % 3], tl = 170, tth = 58;
      c.save(); c.translate(x0 + 10, y0 + 6); c.rotate(-0.55);
      c.beginPath(); c.moveTo(-tl / 2, -tth / 2);
      for (let j = 0; j <= 6; j++) c.lineTo(-tl / 2 + (j % 2 ? 5 : 0), -tth / 2 + tth * j / 6);
      for (let j = 6; j >= 0; j--) c.lineTo(tl / 2 - (j % 2 ? 5 : 0), -tth / 2 + tth * j / 6);
      c.closePath(); c.fillStyle = T.base; c.fill(); c.clip();
      c.fillStyle = T.dot;
      if (T.kind === "dots") { for (let a = -tl / 2; a < tl / 2; a += 22) for (let b = -tth / 2; b < tth / 2; b += 22) { c.beginPath(); c.arc(a + 8, b + 8, 4, 0, Math.PI * 2); c.fill(); } }
      else if (T.kind === "stripes") { for (let a = -tl; a < tl; a += 20) c.fillRect(a, -tth, 8, tth * 2); }
      else { for (let a = -tl / 2; a < tl / 2; a += 30) BP.heart(c, a + 12, 0, 7, T.dot, false); }
      c.restore();
      c.restore();
    }
  },
});
