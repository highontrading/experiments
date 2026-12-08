// Starburst: a bold sale-sticker lockup: key words sit inside spiky acid and pink starbursts that
// spin in and pulse, the other words in heavy cream caps, with hand-drawn sparkle marks.
VFX.style({
  id: "pvi-starburst", name: "Starburst", bg: "violet", collection: "poster", family: "emphasis",
  fonts: ["Passion One", "Caveat"],
  desc: "A loud flyer lockup over his legs: key words explode inside spiky acid and hot-pink starburst stickers that spin in and keep pulsing, the rest stack in heavy cream capitals with little sparkle marks.",
  use: "Offers, numbers, 'new' and 'free' lines; anything that needs a shout.",
  needs: [], assets: PVI.A("grain.png"),
  render(c, S) {
    const C = PVI.C, out = PVI.out(S);
    let hasE = S.words.some(w => w.emph);
    const isE = w => (hasE ? w.emph : w.i === S.words.reduce((b, x) => (x.w.length > S.words[b].w.length ? x.i : b), 0));
    const F = s => U.font(s, "Passion One", 700);
    const G = PVI.stack(c, S.words, { id: "stb", font: F, maxW: 900, maxH: 600, maxSize: 210, lh: 0.95, cy: 1150, gap: 0.24, upper: true, capH: 0.72 });
    c.save(); c.textBaseline = "alphabetic";
    // bursts first
    G.all.forEach((w, i) => {
      if (!isE(w)) return; const lt = S.lt - (w.t0 - 0.06); if (lt <= 0) return;
      const sp = U.spring(lt, 13, 0.4), R = Math.max(w.width, w.size) * 0.62 + 40;
      const cx = w.x + w.width / 2, cy = w.base - w.size * 0.36;
      c.save(); c.globalAlpha = out; c.translate(cx, cy); c.rotate((1 - U.clamp(sp)) * -2 + S.t * 0.25 + i); c.scale(sp * (1 + 0.04 * Math.sin(S.t * 6)), sp * 0.72 * (1 + 0.04 * Math.sin(S.t * 6)));
      c.shadowColor = "rgba(8,2,30,0.5)"; c.shadowBlur = 20; c.shadowOffsetY = 10;
      c.fillStyle = i % 2 ? C.pink : C.acid; PVI.star(c, 0, 0, R, 18, 0.78); c.fill(); c.shadowColor = "transparent";
      c.strokeStyle = "#1b1150"; c.lineWidth = 5; c.stroke();
      c.restore();
    });
    G.all.forEach((w, i) => {
      const k = PVI.k(w, S.lt, 0.16, 0.03); if (k <= 0) return;
      const e = isE(w) ? U.outBack(k, 3) : U.outCubic(k);
      c.save(); c.globalAlpha = out * U.clamp(k * 2); c.translate(w.x + w.width / 2, w.base); c.rotate(isE(w) ? -0.06 : 0); c.scale(e, e); c.translate(-w.width / 2, 0);
      c.font = F(w.size);
      if (isE(w)) { c.fillStyle = "#1b1150"; c.fillText(w.t, 0, 0); }
      else { c.fillStyle = "#1b1150"; c.fillText(w.t, 5, 6); c.fillStyle = C.cream; c.fillText(w.t, 0, 0); }
      c.restore();
    });
    // sparkle marks
    c.fillStyle = C.acid; c.globalAlpha = out;
    [[110, G.top - 40, 26], [980, G.top + 30, 20], [130, G.bottom + 10, 18], [960, G.bottom - 20, 30]].forEach(([x, y, r], i) => { const k = U.outBack(U.inv(0.3 + i * 0.5, 0.6 + i * 0.5, S.lt)); if (k > 0) PVI.sparkleStart(c, x, y, r * k * (1 + 0.15 * Math.sin(S.t * 5 + i))); });
    c.restore();
    PVI.grain(c, S, 0.1);
  },
});
