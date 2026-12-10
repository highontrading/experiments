// Sticker Me: the person is turned into a die-cut sticker (thick white outline, lifted
// shadow) and each phrase is a rounded label sticker slapped on his chest.
VFX.style({
  id: "bp-sticker-me", name: "Sticker Cut-Out", bg: "blush-pink", family: "person",
  fonts: ["Fredoka"],
  desc: "The speaker gets a thick white die-cut sticker outline with a lifted shadow, and each phrase slaps onto his chest as a glossy rounded label sticker.",
  use: "Personal-brand intros and fun, self-aware moments where the creator is the sticker.",
  needs: ["cut"],
  render(c, S) {
    const C = BP.C, lt = S.lt, out = BP.out(S);
    const k0 = U.outBack(U.inv(0, 0.4, lt), 1.4);
    // sticker outline of the person
    if (S.matte) {
      // lifted shadow: blur the quarter-res outline in a small layer, then upscale
      const ol = BP.outlineLayer(S, 22, "#4a1026", "bp_outline_sh");
      const Sh = U.layer("bp_stk_shadow", 270, 480);
      Sh.c.filter = "blur(4px)"; Sh.c.drawImage(ol, 0, 0); Sh.c.filter = "none";
      c.save(); c.globalAlpha = out * 0.35 * U.clamp(k0); c.drawImage(Sh.cv, 14, 22, 1080, 1920); c.restore();
      BP.personOutline(c, S, 20 * U.clamp(k0, 0, 1.2), "#fff", out);
      S.person(c);
    }
    // label stickers
    const pages = U.pages(S.words, { max: 3, chars: 16 });
    let cur = 0; pages.forEach((p, i) => { if (lt >= p.t0 - 0.06) cur = i; });
    const fs = 76, F = U.font(fs, "Fredoka", 700);
    c.font = F; c.textBaseline = "alphabetic";
    const hb = S.head;
    for (let i = Math.max(0, cur - 1); i <= cur; i++) {
      const pg = pages[i];
      const old = i < cur;
      const age = lt - pg.t0 + 0.06;
      const vis = pg.words;
      const pfs = U.fit(c, vis.map(w => w.w).join(" "), 780, fs, s => U.font(s, "Fredoka", 700), 40);
      c.font = U.font(pfs, "Fredoka", 700);
      const fullW = c.measureText(vis.map(w => w.w).join(" ")).width;
      const w = fullW + 70, h = pfs * 1.5;
      const cx = U.clamp(hb.cx + (i % 2 ? 40 : -40), 90 + w / 2, 990 - w / 2);
      const cy = U.clamp(hb.y1 + 230 + (i % 2) * 20, 480, 1300);
      const rot = (i % 2 ? 1 : -1) * 0.07;
      let sc = BP.pop(age, 18, 0.45), a = 1;
      if (old) { const ka = U.inCubic(U.inv(0, 0.22, lt - pages[cur].t0 + 0.06)); a = 1 - ka; sc = 1 + ka * 0.15; }
      if (sc <= 0 || a <= 0) continue;
      c.save(); c.globalAlpha = out * a; c.translate(cx, cy); c.rotate(rot); c.scale(sc, sc);
      c.shadowColor = "rgba(74,16,38,0.3)"; c.shadowBlur = 20; c.shadowOffsetY = 10;
      U.rr(c, -w / 2 - 12, -h / 2 - 12, w + 24, h + 24, h / 2 + 12); c.fillStyle = "#fff"; c.fill();
      c.shadowColor = "transparent";
      const g = c.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, "#e2457f"); g.addColorStop(1, C.rasp);
      U.rr(c, -w / 2, -h / 2, w, h, h / 2); c.fillStyle = g; c.fill();
      c.save(); U.rr(c, -w / 2, -h / 2, w, h, h / 2); c.clip();
      c.fillStyle = "rgba(255,255,255,0.18)"; c.fillRect(-w / 2, -h / 2, w, h * 0.42); c.restore();
      // words appear as spoken
      let x = -fullW / 2;
      const sp = c.measureText(" ").width;
      for (const wd of vis) {
        const ww = c.measureText(wd.w).width;
        const wa = U.outCubic(U.inv(wd.t0 - 0.04, wd.t0 + 0.1, lt));
        c.globalAlpha = out * a * wa;
        c.fillStyle = wd.emph ? "#fff1c9" : "#fff";
        c.fillText(wd.w, x, pfs * 0.34 + (1 - wa) * 10);
        x += ww + sp;
      }
      c.restore();
    }
  },
});
