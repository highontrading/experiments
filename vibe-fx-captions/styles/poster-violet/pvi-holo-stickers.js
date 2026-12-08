// Holo Stickers: each word is a die-cut vinyl sticker slapped onto the frame: holographic foil
// that shimmers as it catches the light, thick white kiss-cut border, soft lift shadow.
VFX.style({
  id: "pvi-holo-stickers", name: "Holo Stickers", bg: "violet", collection: "poster", family: "material",
  fonts: ["Bagel Fat One", "Space Grotesk"],
  desc: "Every word is a die-cut holographic vinyl sticker with a fat white kiss-cut border, slapped on at a jaunty angle with a lift shadow, its rainbow foil shimmering, plus little star stickers in the gaps.",
  use: "Merch drops, fan-favourite lines and playful, collectible hooks.",
  needs: [], assets: PVI.A("holo.jpg", "grain.png"),
  render(c, S) {
    const C = PVI.C, out = PVI.out(S), holo = S.img(PVI.T + "holo.jpg");
    const F = s => U.font(s, "Bagel Fat One", 400);
    const G = PVI.stack(c, S.words, { id: "hst", font: F, maxW: 820, maxH: 900, maxSize: 200, lh: 1.12, cy: 930, gap: 0.42, capH: 0.72 });
    const solid = [C.acid, C.pink, C.mint];
    G.all.forEach((w, i) => {
      const lt = S.lt - (w.t0 - 0.05); if (lt <= 0) return;
      const rot = (U.hash(i * 3.3 + 1) - 0.5) * 0.32, dx = (U.hash(i * 5.1) - 0.5) * 60, dy = (U.hash(i * 2.7) - 0.5) * 30;
      const isSolid = !w.emph && i % 4 === 3;
      // sticker bitmap (cached): white border + foil or solid
      const pad = Math.round(w.size * 0.2);
      const cv = PVI.cache("pvi-hst|" + w.w + "|" + Math.round(w.size) + "|" + isSolid + w.emph, w.width + pad * 2, w.size * 1.1 + pad * 2, (cc, cvv) => {
        cc.font = F(w.size); cc.lineJoin = "round"; cc.textBaseline = "alphabetic";
        const bx = pad, by = pad + w.size * 0.86;
        cc.strokeStyle = "#fff"; cc.lineWidth = w.size * 0.3; cc.strokeText(w.w, bx, by); cc.fillStyle = "#fff"; cc.fillText(w.w, bx, by);
        // inner edge shading on the vinyl
        cc.strokeStyle = "rgba(170,160,200,0.5)"; cc.lineWidth = 2; cc.strokeText(w.w, bx, by);
        const L = document.createElement("canvas"); L.width = cvv.width; L.height = cvv.height; const lc = L.getContext("2d");
        lc.font = F(w.size); lc.fillText(w.w, bx, by); lc.globalCompositeOperation = "source-in";
        if (isSolid) { lc.fillStyle = solid[i % 3]; lc.fillRect(0, 0, L.width, L.height); }
        else if (holo) { lc.drawImage(holo, -U.hash(i) * 300, -U.hash(i + 9) * 300, 1200, 1200); }
        cc.drawImage(L, 0, 0);
        if (isSolid) { cc.strokeStyle = "#1b1150"; cc.lineWidth = 3; cc.strokeText(w.w, bx, by); }
      });
      const e = U.clamp(lt / 0.16), land = 1 + 0.35 * (1 - U.outCubic(e));
      c.save(); c.globalAlpha = out * U.clamp(lt * 10);
      c.translate(w.x + w.width / 2 + dx, w.base - w.size * 0.36 + dy); c.rotate(rot); c.scale(land, land);
      c.shadowColor = "rgba(10,4,30,0.5)"; c.shadowBlur = 8 + 30 * (1 - e); c.shadowOffsetY = 6 + 24 * (1 - e); c.shadowOffsetX = 3;
      c.drawImage(cv, -cv.width / 2, -cv.height / 2 - w.size * 0.06);
      c.shadowColor = "transparent";
      // light sweep shimmer on the foil
      if (!isSolid) {
        const sh = U.layer("pvi-hst-sh", cv.width, cv.height), sc = sh.c;
        sc.drawImage(cv, 0, 0); sc.globalCompositeOperation = "source-in";
        const sx = ((S.t * 0.55 + i * 0.37) % 1.8 - 0.4) * cv.width;
        const g = sc.createLinearGradient(sx - 140, 0, sx + 140, cv.height * 0.4);
        g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.5, "rgba(255,255,255,0.85)"); g.addColorStop(1, "rgba(255,255,255,0)");
        sc.fillStyle = g; sc.fillRect(0, 0, cv.width, cv.height);
        c.globalCompositeOperation = "screen"; c.globalAlpha = out * 0.55;
        c.drawImage(sh.cv, -cv.width / 2, -cv.height / 2 - w.size * 0.06);
      }
      c.restore();
      // star sticker after some words
      if (i % 3 === 1) {
        const sk = U.outBack(U.clamp((lt - 0.12) / 0.2)); if (sk <= 0) return;
        c.save(); c.translate(w.x + w.width + 30 + dx, w.base - w.size * 0.9 + dy); c.rotate(rot * 2); c.scale(sk, sk);
        c.shadowColor = "rgba(10,4,30,0.45)"; c.shadowBlur = 8; c.shadowOffsetY = 5;
        c.fillStyle = "#fff"; PVI.star(c, 0, 0, w.size * 0.34, 5, 0.5); c.fill(); c.shadowColor = "transparent";
        c.fillStyle = C.acid; PVI.star(c, 0, 0, w.size * 0.25, 5, 0.5); c.fill();
        c.restore();
      }
    });
    PVI.grain(c, S, 0.07);
  },
});
