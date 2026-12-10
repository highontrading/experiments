// Film Strip: a 35mm strip runs across the frame; every word is printed in its own frame and the strip glides to the spoken one.
VFX.style({
  id: "lr-film-strip", name: "Film Strip", bg: "living-room", family: "format",
  fonts: ["Playfair Display", "Courier Prime"],
  desc: "A warm 35mm film strip with sprocket holes slides across the frame; each word is printed on its own frame of the room and the strip glides to the word being spoken.",
  use: "Filmmaking, photography and nostalgic storytelling, or sequences of steps.",
  needs: [],
  render(c, S) {
    const out = LR.out(S);
    const fw = 340, fh = 236, gap = 18, sh = fh + 134;
    const yC = 1260;
    const act = Math.max(0, U.activeIdx(S.words, S.lt));
    // eased scroll position (float index)
    let pos = 0;
    S.words.forEach((w, i) => { if (i > 0) pos += U.inOut(U.inv(w.t0 - 0.18, w.t0 + 0.06, S.lt)); });
    const ap = U.outCubic(U.inv(0, 0.4, S.lt));
    const x0 = 540 - pos * (fw + gap) + (1 - ap) * 1100;
    c.save(); c.globalAlpha = out; c.translate(0, yC); c.rotate(-0.035); c.translate(0, -yC);
    // strip base
    LR.shadow(c, 30, 0.6, 12);
    c.fillStyle = "#1a0f08"; c.fillRect(-100, yC - sh / 2, 1280, sh); LR.noShadow(c);
    const tint = c.createLinearGradient(0, yC - sh / 2, 0, yC + sh / 2);
    tint.addColorStop(0, "rgba(120,60,20,0.35)"); tint.addColorStop(0.5, "rgba(60,30,10,0.1)"); tint.addColorStop(1, "rgba(120,60,20,0.35)");
    c.fillStyle = tint; c.fillRect(-100, yC - sh / 2, 1280, sh);
    // sprockets scroll with the strip
    const sp = 42, off = ((x0 % sp) + sp) % sp;
    c.fillStyle = "#e9d6b5";
    for (let x = -100 + off; x < 1200; x += sp) { U.rr(c, x, yC - sh / 2 + 16, 22, 28, 4); c.fill(); U.rr(c, x, yC + sh / 2 - 44, 22, 28, 4); c.fill(); }
    // edge print
    c.fillStyle = "rgba(255,170,80,0.7)"; c.font = U.font(16, "Courier Prime", 700);
    for (let x = -100 + ((x0 * 1) % 520 + 520) % 520 - 520; x < 1200; x += 520) c.fillText("SAFETY FILM  ▸  LR", x, yC + sh / 2 - 50);
    // frames
    S.words.forEach((w, i) => {
      const fx = x0 + i * (fw + gap) - fw / 2;
      if (fx > 1150 || fx + fw < -80) return;
      const shown = S.lt >= w.t0 - 0.2;
      c.save(); c.beginPath(); c.rect(fx, yC - fh / 2, fw, fh); c.clip();
      // frame image: the room, sepia
      c.drawImage(S.footage, 100 + (i * 97) % 300, 260 + (i * 53) % 300, 700, 515, fx, yC - fh / 2, fw, fh);
      c.fillStyle = "rgba(40,20,8,0.55)"; c.fillRect(fx, yC - fh / 2, fw, fh);
      c.globalCompositeOperation = "soft-light"; c.fillStyle = "rgba(255,150,60,0.8)"; c.fillRect(fx, yC - fh / 2, fw, fh);
      c.globalCompositeOperation = "source-over";
      if (shown) {
        const k = U.inv(w.t0 - 0.2, w.t0 + 0.05, S.lt);
        let s = 78; const lab = w.w; c.font = U.font(s, "Playfair Display", 700, "italic");
        while (s > 26 && c.measureText(lab).width > fw - 40) { s -= 2; c.font = U.font(s, "Playfair Display", 700, "italic"); }
        c.textAlign = "center"; c.textBaseline = "middle"; c.globalAlpha = out * k;
        LR.shadow(c, 16, 0.7, 2);
        c.fillStyle = w.emph ? "#ffc06a" : "#fff4e3"; c.fillText(lab, fx + fw / 2, yC + 4);
      }
      c.restore();
      // the active frame gets a warm projector glow
      if (i === act) { c.save(); c.strokeStyle = U.rgba(LR.C.amber, 0.85 * out); c.lineWidth = 3; c.strokeRect(fx - 4, yC - fh / 2 - 4, fw + 8, fh + 8); c.restore(); }
      else { c.fillStyle = `rgba(10,5,2,${0.35 * out})`; c.fillRect(fx, yC - fh / 2, fw, fh); }
    });
    c.restore();
    LR.grain(c, S, 0.12, 0, yC - sh / 2 - 40, 1080, sh + 80);
  },
});
