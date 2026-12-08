// Speech Bubble: a chic cartoon speech balloon pops out beside the speaker's head, its tail
// tracking his mouth; the words bounce in as he says them.
VFX.style({
  id: "bp-speech-bubble", name: "Speech Bubble", bg: "blush-pink", family: "person",
  fonts: ["Nunito"],
  desc: "A chic pearl speech balloon with a berry outline pops out beside the speaker's head, its tail tracking his mouth as the words bounce in.",
  use: "Talking-head quips, reactions and 'me explaining' moments.",
  needs: ["cut"],
  render(c, S) {
    const C = BP.C, lt = S.lt, out = BP.out(S);
    const H = S.head;
    const mx = H.cx + H.w * 0.12, my = H.y0 + H.h * 0.78;     // mouth-ish anchor
    const pages = U.pages(S.words, { max: 4, chars: 18 });
    const pg = U.pageAt(pages, lt);
    const F = s => U.font(s, "Nunito", 900);
    const right = H.cx < 600;                     // put the bubble on the roomier side
    const room = right ? 1000 - (H.x1 + 40) : (H.x0 - 40) - 80;
    const maxW = U.clamp(room + 140, 470, 600);
    const size = BP.fitWords(c, pg.words, maxW - 70, 70, F, 36);
    c.font = F(size);
    const lines = U.lines(c, pg.words, maxW - 70);
    const bw = Math.max(...lines.map(l => l.width)) + 70, bh = lines.length * size * 1.18 + 56;
    let bx = right ? H.x1 + 20 : H.x0 - 20 - bw;
    bx = U.clamp(bx, 80, 1000 - bw);
    let by = U.clamp(H.y0 - bh * 0.35, 340, 1400 - bh);
    const age = lt - pg.t0 + 0.06;
    const sc = BP.pop(age, 17, 0.45);
    if (sc <= 0) return;
    const ox = right ? bx : bx + bw, oy = by + bh;
    c.save(); c.globalAlpha = out * U.clamp(sc * 2);
    c.translate(ox, oy); c.scale(sc, sc); c.translate(-ox, -oy);
    // balloon + tail as one path
    const tx0 = right ? bx + 50 : bx + bw - 110, tx1 = tx0 + 60;
    c.beginPath(); U.rr(c, bx, by, bw, bh, 46);
    c.moveTo(tx0, by + bh - 2); c.quadraticCurveTo((tx0 + mx) / 2, (by + bh + my) / 2 + 10, mx + (right ? 14 : -14), my); c.quadraticCurveTo((tx1 + mx) / 2 + 6, (by + bh + my) / 2, tx1, by + bh - 2); c.closePath();
    c.save(); c.shadowColor = "rgba(74,16,38,0.25)"; c.shadowBlur = 24; c.shadowOffsetY = 10; c.fillStyle = "#fffaf7"; c.fill(); c.restore();
    c.lineWidth = 6; c.strokeStyle = C.berry; c.lineJoin = "round";
    c.beginPath(); U.rr(c, bx, by, bw, bh, 46); c.stroke();
    // cover the seam where the tail joins
    c.beginPath(); c.moveTo(tx0, by + bh - 2); c.quadraticCurveTo((tx0 + mx) / 2, (by + bh + my) / 2 + 10, mx + (right ? 14 : -14), my); c.quadraticCurveTo((tx1 + mx) / 2 + 6, (by + bh + my) / 2, tx1, by + bh - 2); c.stroke();
    c.fillStyle = "#fffaf7"; c.fillRect(tx0 + 4, by + bh - 9, tx1 - tx0 - 8, 12);
    // words
    c.font = F(size); c.textBaseline = "alphabetic";
    lines.forEach((ln, li) => ln.words.forEach(w => {
      const k = BP.pop(lt - w.t0 + 0.05, 20, 0.4); if (k <= 0) return;
      const x = bx + (bw - ln.width) / 2 + w.x, y = by + 28 + size * 0.95 + li * size * 1.18;
      c.save(); c.globalAlpha = out * U.clamp(k * 2); c.translate(x + w.width / 2, y); c.scale(k, k);
      c.fillStyle = w.emph ? C.rasp : C.berry; c.fillText(w.w, -w.width / 2, 0); c.restore();
    }));
    c.restore();
  },
});
