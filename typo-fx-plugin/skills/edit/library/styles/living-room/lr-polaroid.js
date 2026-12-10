// Polaroid Note: an instant photo of the shot drops in, develops from milky white, and the words are written on its strip in marker.
VFX.style({
  id: "lr-polaroid", name: "Polaroid Note", bg: "living-room", family: "format",
  fonts: ["Nothing You Could Do"],
  desc: "An instant photo of the moment drops onto the frame, develops out of milky white, and the spoken words are scribbled on its white strip in marker.",
  use: "Memories, behind-the-scenes, 'this was the moment' and personal milestones.",
  needs: [],
  render(c, S) {
    const pages = LR.pages(S.words, { max: 5, chars: 20 });
    const pg = LR.pageAt(pages, S.lt); if (!pg) return;
    const out = LR.out(S);
    const PW = 470, img = 410, PH = img + 30 + 160;
    const drop = U.outBack(U.inv(0, 0.5, S.lt), 1.1);
    const cx = 320, cy = 1190;
    c.save(); c.globalAlpha = out;
    c.translate(cx, cy - (1 - drop) * 900); c.rotate(-0.075 + (1 - drop) * 0.3);
    LR.shadow(c, 40, 0.55, 22);
    c.fillStyle = "#f7f3ea"; c.fillRect(-PW / 2, -PH / 2, PW, PH); LR.noShadow(c);
    LR.paper(c, -PW / 2, -PH / 2, PW, PH, "#f8f4ec", 0.1);
    // photo: live crop around his head
    const ix = -img / 2, iy = -PH / 2 + 30;
    const hb = S.head; const side = Math.max(hb.w, hb.h) * 3.0;
    c.save(); c.beginPath(); c.rect(ix, iy, img, img); c.clip();
    c.drawImage(S.footage, hb.cx - side / 2, hb.cy - side * 0.42, side, side, ix, iy, img, img);
    // instant-film colour: faded, warm, lifted
    c.globalCompositeOperation = "soft-light"; c.fillStyle = "rgba(255,170,90,0.55)"; c.fillRect(ix, iy, img, img);
    c.globalCompositeOperation = "source-over";
    const dev = U.inv(0.15, 1.4, S.lt);
    c.fillStyle = `rgba(236,232,222,${0.92 * (1 - U.smooth(0, 1, dev))})`; c.fillRect(ix, iy, img, img);
    const vg = c.createRadialGradient(0, iy + img / 2, img * 0.3, 0, iy + img / 2, img * 0.75);
    vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(30,15,5,0.35)");
    c.fillStyle = vg; c.fillRect(ix, iy, img, img);
    c.restore();
    c.strokeStyle = "rgba(0,0,0,0.12)"; c.strokeRect(ix, iy, img, img);
    // marker caption on the strip
    const F = s => U.font(s, "Nothing You Could Do", 400);
    const L = LR.layout(c, pg.words, PW - 60, 54, F, 2, 28);
    const lh = L.size * 1.2, sy = iy + img + 14 + (160 - 14 - (L.lines.length - 1) * lh) / 2 + L.size * 0.3;
    c.textBaseline = "alphabetic";
    L.lines.forEach((ln, li) => {
      const x0 = -ln.width / 2;
      ln.words.forEach(w => {
        const dur = Math.max(0.15, Math.min(0.35, w.t1 - w.t0));
        const k = U.inv(w.t0 - 0.04, w.t0 + dur, S.lt); if (k <= 0) return;
        c.save(); c.beginPath(); c.rect(x0 + w.x - 10, sy + li * lh - L.size * 1.2, (w.width + 20) * k, L.size * 1.8); c.clip();
        c.font = F(L.size); c.fillStyle = w.emph ? "#b0301e" : "#1d1b2a";
        c.fillText(w.w, x0 + w.x, sy + li * lh); c.restore();
      });
    });
    // tape
    c.save(); c.translate(0, -PH / 2 + 4); c.rotate(0.04);
    c.fillStyle = "rgba(240,225,190,0.7)"; c.fillRect(-80, -22, 160, 44); c.restore();
    c.restore();
  },
});
