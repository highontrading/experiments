// Contact Sheet: the frame becomes a photographer's contact sheet on a light table. Frames of the shoot print
// one per phrase with edge numbers, the phrase written under each in grease pencil, the key frame circled.
VFX.style({
  id: "pcs-contact-sheet", name: "Contact Sheet", bg: "chair-studio", family: "format", collection: "poster",
  fonts: ["Permanent Marker", "IBM Plex Mono", "Inter"],
  desc: "A photographer's contact sheet builds frame by frame on a light table, each phrase scrawled under its frame in grease pencil and the key frame circled in tomato.",
  use: "Behind-the-scenes, process, photo and 'how I shot this' content.",
  needs: [], assets: [PCS.TEX("paper.jpg"), PCS.TEX("grain.png")],
  render(c, S) {
    const C = PCS.C, ex = PCS.exit(S);
    const pages = U.pages(S.words, { max: 3, chars: 14 });
    const n = Math.min(6, pages.length);
    const cols = n <= 4 ? 2 : 3, rows = Math.ceil(n / cols);
    const gx = 26, fw = (920 - gx * (cols - 1)) / cols, fh = fw * 1.5, gy = 120;
    const H0 = rows * fh + (rows - 1) * gy, y0 = 330 + Math.max(0, (1110 - H0) / 2);
    const k = U.smooth(0, 0.35, S.lt);
    // paper sheet over the frame (the studio fades behind)
    c.save(); c.globalAlpha = ex * k; const pat = PCS.pattern(c, S, "paper.jpg"); c.fillStyle = pat || C.white; c.fillRect(0, 0, S.W, S.H);
    c.fillStyle = "rgba(255,255,255,0.25)"; c.fillRect(0, 0, S.W, S.H); c.restore();
    PCS.meta(c, "ROLL 07 · PORTRA 400 · STUDIO SLATE", 80, 318, { size: 14, a: 0.7 * ex * k, sp: 3, fam: "IBM Plex Mono", wt: 500 });
    // film strip background per row
    const crops = [[0.5, 0.36, 0.42], [0.5, 0.5, 1.0], [0.6, 0.32, 0.25], [0.35, 0.62, 0.6], [0.55, 0.45, 0.7], [0.4, 0.82, 0.5]];
    const hero = PCS.heroSet(S);
    for (let r = 0; r < rows; r++) {
      const yy = y0 + r * (fh + gy);
      const a = U.smooth(pages[r * cols].t0 - 0.3, pages[r * cols].t0, S.lt) * ex;
      c.save(); c.globalAlpha = a; c.fillStyle = "#1d1a17"; c.fillRect(54, yy - 34, 972, fh + 68);
      c.fillStyle = "rgba(240,200,140,0.75)"; c.font = U.font(12, "IBM Plex Mono", 500);
      for (let x = 70; x < 1010; x += 34) { c.fillRect(x, yy - 26, 14, 10); c.fillRect(x, yy + fh + 16, 14, 10); }
      c.restore();
    }
    pages.slice(0, n).forEach((pg, i) => {
      const r = Math.floor(i / cols), cc = i % cols;
      const x = 80 + cc * (fw + gx), y = y0 + r * (fh + gy);
      const a = U.outCubic(U.inv(pg.t0 - 0.12, pg.t0 + 0.25, S.lt)); if (a <= 0) return;
      const [fx, fy, z] = crops[i % crops.length];
      const sw = S.W * z, sh = sw * fh / fw;
      const sx = U.clamp(fx * S.W - sw / 2, 0, S.W - sw), sy = U.clamp(fy * S.H - sh / 2, 0, S.H - sh);
      c.save(); c.globalAlpha = ex * a; c.filter = "contrast(1.05) saturate(0.9)";
      c.drawImage(S.footage, sx, sy, sw, sh, x, y, fw, fh); c.filter = "none";
      c.fillStyle = "rgba(240,190,120,0.8)"; c.font = U.font(12, "IBM Plex Mono", 500); c.fillText((i * 2 + 12) + "A", x + 4, y - 10);
      c.restore();
      // grease pencil caption under the frame
      const txt = pg.words.map(w => PCS.clean(w.w)).join(" ");
      const fs = PCS.fitW(c, txt, fw + 10, 40, s => U.font(s, "Permanent Marker", 400));
      c.save(); c.globalAlpha = ex; c.font = U.font(fs, "Permanent Marker", 400); c.fillStyle = pg.words.some(w => hero.has(w.i)) ? C.tomato : C.ink;
      c.translate(x + 2, y + fh + 70); c.rotate(-0.025);
      let xx = 0; const sp = c.measureText(" ").width;
      pg.words.forEach(w => { const t = PCS.clean(w.w), ww = c.measureText(t).width; if (PCS.on(w, S)) c.fillText(t, xx, 0); xx += ww + sp; });
      c.restore();
      if (pg.words.some(w => hero.has(w.i))) {
        const t = S.lt - pg.t1;
        PCS.strokePts(c, PCS.loop(x + fw / 2, y + fh / 2, fw * 0.58, fh * 0.56, i + 2), U.inOut(U.inv(0, 0.6, t)), { w: 7, col: C.tomato, a: 0.9 * ex });
      }
    });
    PCS.grain(c, S, 0.12);
  },
});
