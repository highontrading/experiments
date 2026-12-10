// Frosted slab: a pane of frosted glass slides in front of the sitter, blurring what is behind it; graphite type on top.
VFX.style({
  id: "cs-frosted-slab", name: "Frosted Slab", bg: "chair-studio", family: "material",
  fonts: ["Inter", "IBM Plex Mono"],
  desc: "A thick frosted-glass pane glides across the lower frame, softly blurring the sitter's hands and knee behind it, with crisp graphite words set on the glass.",
  use: "Captions that must stay readable over busy parts of the shot, with a premium product-UI feel.",
  needs: [],
  render(c, S) {
    const pages = CS.pages(S, 4, 22), pg = U.pageAt(pages, S.lt); if (!pg) return;
    const ex = CS.exit(S);
    const w = 700, h = 290, y = 1010;
    const sl = U.outQuint(U.inv(0, 0.55, S.lt)), so = U.inCubic(S.outP);
    const x = 70 - (1 - sl) * 760 - so * 760;
    c.save();
    // drop shadow
    c.shadowColor = "rgba(20,30,40,0.22)"; c.shadowBlur = 40; c.shadowOffsetY = 18;
    U.rr(c, x, y, w, h, 26); c.fillStyle = "rgba(240,244,247,0.01)"; c.fill();
    c.shadowColor = "transparent";
    // frosted footage
    c.save(); U.rr(c, x, y, w, h, 26); c.clip();
    c.filter = "blur(22px)"; c.drawImage(S.footage, 0, 0); c.filter = "none";
    c.fillStyle = "rgba(244,247,250,0.52)"; c.fillRect(x, y, w, h);
    const g = c.createLinearGradient(x, y, x + w * 0.6, y + h); g.addColorStop(0, "rgba(255,255,255,0.35)"); g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g; c.fillRect(x, y, w, h);
    c.restore();
    // edges
    U.rr(c, x + 0.5, y + 0.5, w - 1, h - 1, 26); c.strokeStyle = "rgba(255,255,255,0.85)"; c.lineWidth = 1.5; c.stroke();
    // text
    CS.meta(c, "NOTE  " + String(pg.i + 1).padStart(2, "0"), x + 44, y + 58, { size: 15, a: 0.6, sp: 3 });
    const size = 64, font = q => U.font(size, "Inter", q.emph ? 700 : 500);
    c.font = font({}); const lines = U.lines(c, pg.words, w - 88, size * 0.26, font);
    c.beginPath(); c.rect(x, y + 70, w, h - 80); c.clip();
    lines.slice(0, 2).forEach((ln, li) => ln.words.forEach(q => {
      const e = U.outQuint(U.inv(q.t0 - 0.08, q.t0 + 0.32, S.lt)); if (e <= 0) return;
      c.globalAlpha = U.clamp(e * 1.4); c.font = font(q); c.fillStyle = q.emph ? CS.walnut : CS.ink;
      c.fillText(q.w, x + 44 + q.x, y + 150 + li * size * 1.12 + (1 - e) * 26);
    }));
    c.restore();
  },
});
