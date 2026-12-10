// Cover Story: a magazine masthead built from the spoken phrase sits behind his head, with cover-line typography around him.
VFX.style({
  id: "lr-cover-story", name: "Cover Story", bg: "living-room", family: "person",
  fonts: ["Playfair Display", "DM Sans"],
  desc: "The spoken phrase becomes a heavy magazine masthead stretched across the wall with his head overlapping it, framed by cover-line details like a real print cover.",
  use: "Hooks, announcements and 'the big idea' moments: make yourself the cover.",
  needs: ["cut"],
  render(c, S) {
    const pages = LR.pages(S.words, { max: 2, chars: 13 });
    const pg = LR.pageAt(pages, S.lt); if (!pg) return;
    const out = LR.out(S);
    const H = S.head;
    const txt = pg.words.map(w => LR.bare(w.w).toUpperCase());
    // fit the whole page to the masthead width
    let s = 300; const F = s => U.font(s, "Playfair Display", 900);
    c.font = F(s); c.letterSpacing = "-4px";
    const full = () => c.measureText(txt.join(" ")).width;
    while (s > 70 && full() > 960) { s -= 4; c.font = F(s); }
    const base = Math.max(330 + s * 0.74, H.y0 + Math.min(s * 0.42, H.h * 0.5));
    const W = full(); let x = 540 - W / 2; const sp = c.measureText(" ").width;
    pg.words.forEach((w, j) => {
      const tw = c.measureText(txt[j]).width;
      const k = U.inv(w.t0 - 0.06, w.t0 + 0.24, S.lt);
      if (k > 0) {
        c.save(); c.globalAlpha = out * U.clamp(k * 2); c.font = F(s);
        c.beginPath(); c.rect(x - 10, base - s * 1.0, tw + 20, s * 1.25); c.clip();
        c.fillStyle = w.emph ? "#8a2c12" : "#1f140c";
        c.fillText(txt[j], x, base + (1 - U.outCubic(k)) * s * 0.8);
        c.restore();
      }
      x += tw + sp;
    });
    c.letterSpacing = "0px";
    S.person(c);
    // cover furniture
    const ak = U.outCubic(U.inv(0.05, 0.5, S.lt)) * out;
    c.globalAlpha = ak; c.fillStyle = "#1f140c"; c.font = U.font(22, "DM Sans", 700);
    U.spaced(c, "THE HOME ISSUE", 540, base - s * 0.74 - 22, 8, "center");
    // cover lines bottom left
    c.textAlign = "left"; c.globalAlpha = ak;
    LR.shadow(c, 14, 0.7, 2, "0,0,0");
    c.fillStyle = LR.C.amber; c.font = U.font(24, "DM Sans", 700); U.spaced(c, "INSIDE", 90, 1290, 6);
    c.fillStyle = LR.C.cream; c.font = U.font(46, "Playfair Display", 700, "italic");
    c.fillText("Slow evenings,", 90, 1346); c.fillText("warm light", 90, 1398);
    c.font = U.font(22, "DM Sans", 500); c.fillStyle = "rgba(255,244,227,0.8)"; c.fillText("and the art of staying in", 90, 1436);
    // barcode
    LR.noShadow(c);
    c.fillStyle = "#fbf6ee"; c.fillRect(856, 1330, 130, 110);
    c.fillStyle = "#111";
    for (let i = 0; i < 30; i++) { const bw = 1 + Math.floor(U.hash(i * 7.7) * 3); c.fillRect(866 + i * 3.6, 1342, bw, 70); }
    c.globalAlpha = 1;
  },
});
