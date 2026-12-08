// Text Bubbles: the line arrives as an iMessage-style thread. Pearl incoming and raspberry
// outgoing bubbles alternate, grow word by word, and stack upward; typing dots fill the gaps.
VFX.style({
  id: "bp-text-bubbles", name: "Text Bubbles", bg: "blush-pink", family: "format",
  fonts: ["Inter"],
  desc: "Each phrase lands as a chat bubble that grows word by word, alternating pearl and raspberry sides, with typing dots and a heart tapback on the key word.",
  use: "Storytimes, he-said-she-said moments and anything conversational.",
  needs: [],
  render(c, S) {
    const C = BP.C, lt = S.lt, out = BP.out(S);
    const fs = 56, lh = 70, padX = 36, padY = 26, maxW = 640;
    const font = U.font(fs, "Inter", 500);
    const pages = U.pages(S.words, { max: 4, chars: 22 });
    let cur = 0; pages.forEach((p, i) => { if (lt >= p.t0 - 0.06) cur = i; });
    c.font = font; c.textBaseline = "alphabetic";
    // measure each page (visible words only)
    const boxes = [];
    for (let i = 0; i <= cur; i++) {
      const vis = pages[i].words.filter(w => lt >= w.t0 - 0.03);
      const lines = vis.length ? U.lines(c, vis, maxW) : [];
      const w = lines.length ? Math.max(...lines.map(l => l.width)) + padX * 2 : 150;
      const h = lines.length ? lines.length * lh + padY * 2 - 6 : 96;
      boxes.push({ i, lines, w, h, vis, out: i % 2 === 1, pg: pages[i] });
    }
    // stack from bottom
    const bottom = 1330, gap = 20;
    let y = bottom;
    const age = lt - pages[cur].t0;
    const push = U.outCubic(U.inv(-0.06, 0.28, age));
    for (let k = boxes.length - 1; k >= 0 && k >= boxes.length - 4; k--) {
      const b = boxes[k];
      const hh = b.h;
      let by = y - hh;
      if (k < boxes.length - 1) by += (1 - push) * (boxes[boxes.length - 1].h + gap);
      const fade = k < boxes.length - 3 ? 1 - push : 1;
      const isNew = k === boxes.length - 1;
      const sc = isNew ? Math.min(1.04, BP.pop(age + 0.06, 20, 0.5)) : 1;
      const bx = b.out ? 990 - b.w : 90;
      c.save(); c.globalAlpha = out * fade * U.clamp(sc * 2);
      const ox = b.out ? bx + b.w : bx, oy = by + hh;
      c.translate(ox, oy); c.scale(sc, sc); c.translate(-ox, -oy);
      // bubble with tail
      c.save(); c.shadowColor = "rgba(74,16,38,0.18)"; c.shadowBlur = 24; c.shadowOffsetY = 8;
      c.beginPath(); U.rr(c, bx, by, b.w, hh, Math.min(40, hh / 2));
      if (b.out) { c.moveTo(bx + b.w - 30, by + hh - 4); c.quadraticCurveTo(bx + b.w + 4, by + hh + 2, bx + b.w + 16, by + hh + 4); c.quadraticCurveTo(bx + b.w + 2, by + hh - 12, bx + b.w - 2, by + hh - 34); }
      else { c.moveTo(bx + 30, by + hh - 4); c.quadraticCurveTo(bx - 4, by + hh + 2, bx - 16, by + hh + 4); c.quadraticCurveTo(bx - 2, by + hh - 12, bx + 2, by + hh - 34); }
      if (b.out) { const g = c.createLinearGradient(0, by, 0, by + hh); g.addColorStop(0, "#e2457f"); g.addColorStop(1, C.rasp); c.fillStyle = g; }
      else c.fillStyle = "#fffaf7";
      c.fill(); c.restore();
      if (!b.vis.length) {         // typing dots
        for (let d = 0; d < 3; d++) {
          const a = 0.35 + 0.65 * Math.max(0, Math.sin(lt * 9 - d * 0.9));
          c.fillStyle = b.out ? `rgba(255,255,255,${a})` : U.rgba(C.berry, a * 0.7);
          c.beginPath(); c.arc(bx + 45 + d * 30, by + hh / 2, 10, 0, Math.PI * 2); c.fill();
        }
      } else {
        b.lines.forEach((ln, li) => ln.words.forEach(w => {
          const a = U.outCubic(U.inv(w.t0 - 0.03, w.t0 + 0.12, lt));
          c.globalAlpha = out * fade * a;
          c.fillStyle = b.out ? "#fff" : (w.emph ? C.rasp : "#2a0a17");
          c.font = w.emph ? U.font(fs, "Inter", 700) : font;
          c.fillText(w.w, bx + padX + w.x, by + padY + 50 + li * lh);
        }));
        c.font = font;
        // heart tapback on the key word
        const e = b.vis.find(w => w.emph);
        if (e) {
          const k2 = BP.pop(lt - e.t0 - 0.1, 18, 0.45);
          if (k2 > 0) {
            const hx = b.out ? bx + 10 : bx + b.w - 10, hy = by - 6;
            c.globalAlpha = out * fade;
            c.save(); c.translate(hx, hy); c.scale(k2, k2);
            c.shadowColor = "rgba(74,16,38,0.25)"; c.shadowBlur = 10;
            c.fillStyle = "#fff"; c.beginPath(); c.arc(0, 0, 34, 0, Math.PI * 2); c.fill(); c.shadowColor = "transparent";
            c.fillStyle = b.out ? "#fff" : C.rasp; c.strokeStyle = C.rasp;
            BP.heart(c, 0, 2, 16, C.rasp, true);
            c.restore();
          }
        }
      }
      c.restore();
      y = by - gap;
      if (k < boxes.length - 1) y -= 0;
    }
  },
});
