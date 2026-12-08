// Lipstick Mirror: a frosted vanity mirror over the frame; words are scrawled on the glass in
// waxy cherry lipstick, stroke by stroke.
VFX.style({
  id: "bp-lipstick-mirror", name: "Lipstick Mirror", bg: "blush-pink", family: "material",
  fonts: ["Caveat"],
  desc: "A frosted vanity mirror slides over the frame and each word is scrawled across the glass in waxy cherry-red lipstick.",
  use: "Beauty routines, confessions and get-ready-with-me moments.",
  needs: [],
  render(c, S) {
    const C = BP.C, lt = S.lt;
    const inA = U.outCubic(U.inv(0, 0.45, lt)), out = BP.out(S);
    // mirror geometry: arch-topped pane
    const mx = 130, mw = 820, my = 560 + (1 - inA) * 60, mh = 760;
    const arch = () => {
      c.beginPath();
      c.moveTo(mx, my + mh); c.lineTo(mx, my + mw / 2);
      c.arc(mx + mw / 2, my + mw / 2, mw / 2, Math.PI, 0);
      c.lineTo(mx + mw, my + mh); c.closePath();
    };
    c.save(); c.globalAlpha = inA * out;
    // frame shadow
    c.save(); c.shadowColor = "rgba(74,16,38,0.3)"; c.shadowBlur = 40; c.shadowOffsetY = 18; arch(); c.fillStyle = "#e9d3c4"; c.fill(); c.restore();
    // frosted glass: blurred footage + pearly tint
    c.save(); arch(); c.clip();
    c.filter = "blur(14px) brightness(1.08) saturate(0.8)"; c.drawImage(S.footage, 0, 0); c.filter = "none";
    const g = c.createLinearGradient(mx, my, mx + mw, my + mh);
    g.addColorStop(0, "rgba(255,255,255,0.62)"); g.addColorStop(0.5, "rgba(255,246,248,0.45)"); g.addColorStop(1, "rgba(255,255,255,0.58)");
    c.fillStyle = g; c.fillRect(mx, my, mw, mh);
    // diagonal reflection streaks
    c.globalCompositeOperation = "lighter";
    for (const [o, wd, a] of [[120, 70, 0.12], [230, 26, 0.10], [560, 110, 0.07]]) {
      const sx = mx + o + Math.sin(S.t * 0.4) * 10;
      c.fillStyle = `rgba(255,255,255,${a})`;
      c.beginPath(); c.moveTo(sx, my); c.lineTo(sx + wd, my); c.lineTo(sx + wd - 360, my + mh); c.lineTo(sx - 360, my + mh); c.closePath(); c.fill();
    }
    c.restore();
    // gilded frame
    arch(); c.lineWidth = 16; const fg = c.createLinearGradient(mx, my, mx + mw, my + mh);
    fg.addColorStop(0, "#f3e2b6"); fg.addColorStop(0.45, "#c9a24f"); fg.addColorStop(0.7, "#f6e9c6"); fg.addColorStop(1, "#b58c3c");
    c.strokeStyle = fg; c.stroke();
    arch(); c.lineWidth = 2; c.strokeStyle = "rgba(255,255,255,0.8)"; c.stroke();
    c.restore();

    // lipstick text
    const F = s => U.font(s, "Caveat", 700);
    const size = BP.fitWords(c, S.words, 680, 150, F, 70);
    const L = BP.page(c, S, { max: 3, chars: 14, font: F(size), maxW: 700, lh: size * 0.95, cy: my + 420 });
    if (!L) return;
    const tex = BP.memo("lipTex", () => {
      const cv = document.createElement("canvas"); cv.width = 256; cv.height = 256; const x = cv.getContext("2d");
      x.fillStyle = "#c8102e"; x.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 220; i++) {
        const y = U.rnd(i * 3.1) * 256, xx = U.rnd(i * 7.7) * 256, l = 20 + U.rnd(i * 1.3) * 70;
        x.strokeStyle = U.rnd(i * 5.3) > 0.5 ? "rgba(255,120,140,0.35)" : "rgba(110,0,20,0.35)";
        x.lineWidth = 1 + U.rnd(i * 2.2) * 2; x.beginPath(); x.moveTo(xx, y); x.lineTo(xx + l, y - l * 0.25); x.stroke();
      }
      return cv;
    });
    const pat = c.createPattern(tex, "repeat");
    c.font = F(size); c.textBaseline = "alphabetic"; c.lineJoin = "round"; c.lineCap = "round";
    for (const w of L.items) {
      const dt = lt - (w.t0 - 0.05); if (dt <= 0) continue;
      const k = U.inOut(dt / Math.max(0.25, Math.min(0.45, w.w.length * 0.05)));
      c.save(); c.globalAlpha = out;
      // ragged wipe
      c.beginPath(); c.moveTo(w.x - 20, w.y - size);
      const ex = w.x - 20 + (w.width + 40) * k;
      for (let j = 0; j <= 8; j++) c.lineTo(ex + Math.sin(j * 2.3 + w.i) * 10, w.y - size + j * size * 0.19);
      c.lineTo(w.x - 20, w.y + size * 0.6); c.closePath(); c.clip();
      c.translate(w.x, w.y); c.rotate(-0.03 + U.rnd(w.i + 1, -0.02, 0.02));
      c.shadowColor = "rgba(90,0,20,0.35)"; c.shadowBlur = 4; c.shadowOffsetY = 2;
      c.strokeStyle = w.emph ? "#9e0c25" : "#b50e2a"; c.lineWidth = 5; c.strokeText(w.w, 0, 0);
      c.shadowColor = "transparent";
      c.fillStyle = pat; c.fillText(w.w, 0, 0);
      // waxy sheen
      c.globalCompositeOperation = "source-atop";
      c.restore();
    }
  },
});
