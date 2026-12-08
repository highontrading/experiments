// Ribbon Wrap: a lilac satin ribbon wraps around the speaker: it slips behind his far side and
// crosses in front of his chest, carrying the words on its rippling front section.
VFX.style({
  id: "bp-ribbon-wrap", name: "Ribbon Wrap", bg: "blush-pink", family: "person",
  fonts: ["Playfair Display"],
  desc: "A rippling lilac satin ribbon wraps around the speaker, tucking behind his side and crossing his chest with the words riding on it.",
  use: "Gifting, unboxing, 'wrapped up' summaries and celebratory reveals.",
  needs: ["cut"],
  render(c, S) {
    const C = BP.C, lt = S.lt, out = BP.out(S);
    const B = S.body, H = S.head;
    const yc = H.y1 + 0.27 * (B.y1 - H.y1);
    const tilt = -0.11, bh = 118;
    const un = U.outCubic(U.inv(0, 0.5, lt));
    const xL = -40, xR = U.lerp(-40, 1120, un);
    const yAt = x => yc + (x - 540) * tilt + Math.sin(x / 170 - S.t * 2.2) * 16;
    const band = (x0, x1) => {
      const N = 40; c.beginPath();
      for (let j = 0; j <= N; j++) { const x = x0 + (x1 - x0) * j / N; j ? c.lineTo(x, yAt(x) - bh / 2) : c.moveTo(x, yAt(x) - bh / 2); }
      for (let j = N; j >= 0; j--) { const x = x0 + (x1 - x0) * j / N; c.lineTo(x, yAt(x) + bh / 2); }
      c.closePath();
    };
    const paint = (dark) => {
      band(xL, xR);
      const g = c.createLinearGradient(0, yc - 120, 0, yc + 120);
      g.addColorStop(0, dark ? "#7f64ad" : "#a98bd6"); g.addColorStop(0.42, dark ? "#a58bd0" : "#d9c8f2");
      g.addColorStop(0.55, dark ? "#8a6fb8" : "#b49ae0"); g.addColorStop(1, dark ? "#5d4588" : "#8d70bf");
      c.fillStyle = g; c.fill();
      // sheen ripples
      c.save(); c.clip();
      for (let k = 0; k < 5; k++) {
        const sx = ((k * 260 + S.t * 140) % 1300) - 110;
        const sh = c.createLinearGradient(sx - 60, 0, sx + 60, 0);
        sh.addColorStop(0, "rgba(255,255,255,0)"); sh.addColorStop(0.5, `rgba(255,255,255,${dark ? 0.1 : 0.28})`); sh.addColorStop(1, "rgba(255,255,255,0)");
        c.fillStyle = sh; c.fillRect(sx - 60, 0, 120, 1920);
      }
      c.restore();
    };
    c.save(); c.globalAlpha = out;
    c.save(); c.shadowColor = "rgba(74,16,38,0.25)"; c.shadowBlur = 26; c.shadowOffsetY = 12; band(xL, xR); c.fillStyle = "#8d70bf"; c.fill(); c.restore();
    paint(true);
    c.restore();
    // the person occludes the band
    S.person(c);
    // front section: from the near third of the body to the right edge
    const fx = B.x0 + B.w * 0.3;
    c.save(); c.globalAlpha = out;
    c.beginPath(); c.moveTo(fx, 0); c.lineTo(1080, 0); c.lineTo(1080, 1920); c.lineTo(fx - 50, 1920); c.closePath(); c.clip();
    c.save(); c.shadowColor = "rgba(58,30,90,0.35)"; c.shadowBlur = 22; c.shadowOffsetY = 10; band(Math.max(xL, fx - 60), xR); c.fillStyle = "#a98bd6"; c.fill(); c.restore();
    paint(false);
    // soft turning shadow where it comes round the body
    band(Math.max(xL, fx - 60), xR); c.clip();
    const fg = c.createLinearGradient(fx - 50, 0, fx + 90, 0);
    fg.addColorStop(0, "rgba(60,30,95,0.5)"); fg.addColorStop(1, "rgba(60,30,95,0)");
    c.fillStyle = fg; c.fillRect(fx - 60, 0, 160, 1920);
    c.restore();
    if (un < 0.7) return;
    // words on the front section
    const pages = U.pages(S.words, { max: 2, chars: 13 });
    const pg = U.pageAt(pages, lt);
    const x0 = fx + 50, x1 = 1000, maxW = x1 - x0;
    const txt = pg.words.map(w => w.w).join(" ");
    const fnt = s => U.font(s, "Playfair Display", 700, "italic");
    const fs = U.fit(c, txt, maxW, 84, fnt, 40);
    c.font = fnt(fs); c.textBaseline = "middle";
    const total = c.measureText(txt).width;
    let x = x0 + (maxW - total) / 2;
    const sp = c.measureText(" ").width;
    for (const w of pg.words) {
      const a = U.outCubic(U.inv(w.t0 - 0.04, w.t0 + 0.18, lt));
      const ww = c.measureText(w.w).width;
      if (a > 0) {
        let xx = x;
        c.save(); c.globalAlpha = out * a;
        c.fillStyle = w.emph ? C.berry : "#fff";
        c.shadowColor = w.emph ? "rgba(255,255,255,0.5)" : "rgba(60,30,95,0.55)"; c.shadowBlur = 4; c.shadowOffsetY = 2;
        for (const ch of w.w) {
          const cw = c.measureText(ch).width, m = xx + cw / 2;
          const slope = tilt + Math.cos(m / 170 - S.t * 2.2) * 16 / 170;
          c.save(); c.translate(m, yAt(m) + 4 + (1 - a) * 12); c.rotate(Math.atan(slope)); c.fillText(ch, -cw / 2, 0); c.restore();
          xx += cw;
        }
        c.restore();
      }
      x += ww + sp;
    }
  },
});
