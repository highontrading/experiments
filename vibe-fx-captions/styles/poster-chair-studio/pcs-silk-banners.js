// Silk Banners: long satin banners unfurl from the ceiling behind the sitter like a fashion-house runway set,
// each printed with one phrase in tall condensed capitals; folds catch the soft studio light and sway.
VFX.style({
  id: "pcs-silk-banners", name: "Silk Banners", bg: "chair-studio", family: "material", collection: "poster",
  fonts: ["Six Caps", "Instrument Serif", "Inter"],
  desc: "Satin banners unroll from the ceiling behind the sitter, one per phrase, printed with tall condensed capitals; their folds catch the light and sway gently.",
  use: "Fashion, luxury and launch announcements; a runway or showroom feel.",
  needs: ["cut"], assets: [PCS.TEX("silk.jpg"), PCS.TEX("grain.png")],
  render(c, S) {
    const C = PCS.C, ex = PCS.exit(S), hd = S.head;
    const pages = U.pages(S.words, { max: 3, chars: 15 });
    const n = pages.length;
    const silk = S.img(PCS.TEX("silk.jpg"));
    // banner slots across the frame; widths shrink a little with more banners
    const bw = Math.min(200, (940 - (n - 1) * 26) / n), x0 = (S.W - (n * bw + (n - 1) * 26)) / 2;
    const cols = [C.white, C.slateDp, C.cream, C.walnutDk, C.white];
    pages.forEach((pg, k) => {
      const hero = pg.words.some(w => w.emph);
      const bx = x0 + k * (bw + 26);
      const free = PCS.freeBelow(S, bx, bx + bw, 330);
      const len = free > PCS.y(S, 1300) ? PCS.y(S, 1380) : Math.max(free + 60, 700);       // long beside him, short above his head
      const e = U.outCubic(U.inv(pg.t0 - 0.08, pg.t0 + 0.55, S.lt)); if (e <= 0) return;
      const L = len * e;
      const sway = Math.sin(S.t * 0.9 + k * 1.3) * 0.006;
      const bg = hero ? C.tomato : cols[k % cols.length], ink = (bg === C.slateDp || bg === C.walnutDk || bg === C.tomato) ? C.white : C.ink;
      c.save(); c.globalAlpha = ex;
      c.translate(bx + bw / 2, 0); c.rotate(sway); c.translate(-bw / 2, 0);
      // wall shadow
      c.save(); c.filter = "blur(14px)"; c.fillStyle = "rgba(25,40,55,0.28)"; c.fillRect(18, 20, bw, L + 10); c.restore();
      // banner body clipped with a swallow-tail hem
      const tail = bw * 0.28;
      c.beginPath(); c.moveTo(0, -10); c.lineTo(bw, -10); c.lineTo(bw, L); c.lineTo(bw / 2, L - tail); c.lineTo(0, L); c.closePath(); c.save(); c.clip();
      c.fillStyle = bg; c.fillRect(0, -10, bw, L + 20);
      // text: rotated, reading downward, filling the banner width
      const txt = pg.words.map(w => PCS.clean(w.w).toUpperCase()).join(" ");
      c.save(); c.translate(bw / 2, 330); c.rotate(Math.PI / 2);
      const maxLen = Math.min(len - tail - 360, free > PCS.y(S, 1300) ? 2000 : free - 330);
      const fs = Math.min(bw * 1.25, PCS.fitW(c, txt, maxLen, bw * 1.25, s => U.font(s, "Six Caps", 400), 2));
      c.font = U.font(fs, "Six Caps", 400); c.letterSpacing = "2px"; c.fillStyle = ink; c.textBaseline = "middle";
      // words print in sync
      let xx = 0; const sp = c.measureText(" ").width;
      pg.words.forEach(w => { const t = PCS.clean(w.w).toUpperCase(); const ww = c.measureText(t).width; if (PCS.on(w, S)) c.fillText(t, xx, 4); xx += ww + sp; });
      c.restore();
      // tiny label at the top of each banner
      c.save(); c.globalAlpha = 0.7; c.fillStyle = ink; c.font = U.font(13, "Inter", 600); c.textAlign = "center"; c.letterSpacing = "3px";
      c.fillText("N° " + String(k + 1).padStart(2, "0"), bw / 2, 300); c.restore();
      // satin folds: silk height map as light and shade
      if (silk) {
        c.globalCompositeOperation = "overlay"; c.globalAlpha = 1;
        c.drawImage(silk, (k * 97) % 300, 0, 160, 512, -6, -10, bw + 12, L + 20);
        c.globalCompositeOperation = "multiply"; c.globalAlpha = 0.35;
        c.drawImage(silk, (k * 97 + 40) % 300, 0, 160, 512, -6, -10, bw + 12, L + 20);
      }
      // sheen + edge darkening
      c.globalCompositeOperation = "source-over"; c.globalAlpha = 1;
      const g = c.createLinearGradient(0, 0, bw, 0);
      g.addColorStop(0, "rgba(0,0,0,0.22)"); g.addColorStop(0.12, "rgba(0,0,0,0)"); g.addColorStop(0.35, "rgba(255,255,255,0.16)"); g.addColorStop(0.5, "rgba(255,255,255,0)"); g.addColorStop(0.9, "rgba(0,0,0,0.05)"); g.addColorStop(1, "rgba(0,0,0,0.25)");
      c.fillStyle = g; c.fillRect(0, -10, bw, L + 20);
      c.restore();
      // brass rod at the top
      const rg = c.createLinearGradient(0, 0, 0, 16); rg.addColorStop(0, "#f1d9a0"); rg.addColorStop(0.5, "#b08a46"); rg.addColorStop(1, "#6d5124");
      c.fillStyle = rg; c.fillRect(-10, 0, bw + 20, 14);
      c.restore();
    });
    S.person(c);
    PCS.grain(c, S, 0.1);
  },
});
