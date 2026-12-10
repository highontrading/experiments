// Cinema Subs: anamorphic letterbox bars slide in, the picture gets a filmic grade, and classic white subtitles sit in the lower bar.
VFX.style({
  id: "lr-cinema-subs", name: "Cinema Subs", bg: "living-room", family: "format",
  fonts: ["DM Sans"],
  desc: "Black letterbox bars close in, the room takes a filmic grade and clean white cinema subtitles cut in phrase by phrase in the lower bar.",
  use: "Turning a talking-head into a 'scene': stories, monologues, foreign-film vibes.",
  needs: [],
  render(c, S) {
    const out = LR.out(S);
    const bk = U.inOut(U.inv(0, 0.45, S.lt)) * (1 - U.inOut(S.outP));
    const topH = 300 * bk, botY = 1920 - (1920 - 1350) * bk;
    // filmic grade inside the picture
    c.save(); c.globalCompositeOperation = "soft-light"; c.fillStyle = `rgba(20,40,50,${0.35 * bk})`; c.fillRect(0, 0, 1080, 1920); c.restore();
    c.save(); c.globalCompositeOperation = "soft-light"; c.fillStyle = `rgba(255,170,90,${0.25 * bk})`; c.fillRect(0, 0, 1080, 1920); c.restore();
    c.fillStyle = "#050403"; c.fillRect(0, 0, 1080, topH); c.fillRect(0, botY, 1080, 1920 - botY);
    // subtitles
    const pages = LR.pages(S.words, { max: 4, chars: 22 });
    const pg = LR.pageAt(pages, S.lt, 0.02); if (!pg) return;
    // only show once its first word starts; hide after the page's last word + gap if the next page hasn't started
    if (S.lt < pg.t0 - 0.02) return;
    const F = s => U.font(s, "DM Sans", 500);
    const L = LR.layout(c, pg.words, 900, 52, F, 2, 36);
    const lh = L.size * 1.3, y0 = 1425 - (L.lines.length - 1) * lh / 2;
    const a = U.inv(pg.t0 - 0.02, pg.t0 + 0.06, S.lt) * out;
    c.globalAlpha = a; c.textAlign = "center"; c.textBaseline = "middle"; c.font = F(L.size);
    LR.shadow(c, 6, 0.9, 2, "0,0,0");
    L.lines.forEach((ln, li) => {
      const txt = ln.words.map(w => w.w).join(" ");
      c.fillStyle = "#f7f4ee"; c.fillText(txt, 540, y0 + li * lh);
    });
  },
});
