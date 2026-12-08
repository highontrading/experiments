// Mixtape: the shot becomes the photo on a cassette J-card in a scuffed plastic case, the line hand-written as the tape's title.
VFX.style({
  id: "plr-mixtape", name: "Mixtape Cover", bg: "living-room", collection: "poster", family: "format",
  fonts: ["Permanent Marker", "Archivo", "Caveat"],
  desc: "A cassette case drops in with a home-made J-card: a sun-faded photo of him under retro rainbow stripes, and the spoken line hand-written across the card in fat marker as the mixtape's title.",
  use: "Music, nostalgia, playlists, 'side A of my life' and anything with a retro, personal feel.",
  needs: [],
  assets: PLR.A("paper.jpg", "grain.jpg"),
  render(c, S) {
    const P = PLR, out = P.out(S);
    const ms = U.layer("plr-measure", 8, 8).c;
    const CW = 860, CH = 1240, JX = 26, JW = CW - 52;
    const TH = 470;
    const L = P.memo("mt" + P.segKey(S), () => P.flow(ms, S.words, {
      maxW: JW - 90, maxH: TH - 110, size: 112, min: 40, lh: 1.08, gap: 0.26,
      txt: w => w.w, font: (s, w) => U.font(s, "Permanent Marker", 400),
    }));
    const a = U.outCubic(U.inv(0, 0.4, S.lt));
    c.save(); c.globalAlpha = out; c.translate(540, 905 + (1 - a) * 900); c.rotate(0.03 - (1 - a) * 0.2);
    const x0 = -CW / 2, y0 = -CH / 2;
    // case shadow + body
    P.shadow(c, 50, 0.6, 26, 6); c.fillStyle = "rgba(240,236,228,0.2)"; U.rr(c, x0, y0, CW, CH, 18); c.fill(); P.noShadow(c);
    // J-card
    const jy = y0 + 26, jh = CH - 52;
    c.fillStyle = "#efe6d2"; c.fillRect(x0 + JX, jy, JW, jh);
    const pt = P.img(S, "paper.jpg"); if (pt) { c.save(); c.globalCompositeOperation = "multiply"; c.fillStyle = P.pat(c, pt, 0.8); c.fillRect(x0 + JX, jy, JW, jh); c.restore(); }
    // photo
    const px = x0 + JX + 34, py = jy + 110, pw = JW - 68, ph = jh - 110 - TH - 30;
    const hb = S.head, side = hb.w * 4.2;
    c.save(); c.beginPath(); c.rect(px, py, pw, ph); c.clip();
    c.filter = "saturate(0.75) contrast(1.08) sepia(0.25)";
    c.drawImage(S.footage, hb.cx - side / 2, hb.cy - side * 0.3, side, side * ph / pw, px, py, pw, ph);
    c.filter = "none";
    c.globalCompositeOperation = "screen"; c.fillStyle = "rgba(60,40,90,0.18)"; c.fillRect(px, py, pw, ph);
    c.globalCompositeOperation = "soft-light"; c.fillStyle = "rgba(255,150,80,0.5)"; c.fillRect(px, py, pw, ph);
    c.restore();
    // retro stripes band
    const SC = ["#e5482d", "#f08a3a", "#f2c14a", "#7cb56f", "#3d8fd6"];
    SC.forEach((col, i) => { c.fillStyle = col; c.fillRect(x0 + JX, jy + 30 + i * 13, JW, 9); });
    c.fillStyle = "#1c1a1a"; c.font = U.font(26, "Archivo", 800); c.letterSpacing = "8px"; c.fillText("C-60  ·  SIDE A", px, jy + 22 + 5 * 13 + 30); c.letterSpacing = "0px";
    c.textAlign = "right"; c.font = U.font(26, "Archivo", 500); c.fillText("HIGH BIAS", px + pw, jy + 22 + 5 * 13 + 30); c.textAlign = "left";
    // title area: hand-written line
    const ty = py + ph + 30;
    c.strokeStyle = "rgba(60,90,160,0.25)"; c.lineWidth = 2;
    for (let r = 0; r < 4; r++) { c.beginPath(); c.moveTo(px, ty + 90 + r * (TH - 70) / 4); c.lineTo(px + pw, ty + 90 + r * (TH - 70) / 4); c.stroke(); }
    const top = ty + 40 + (TH - 110 - L.height) / 2;
    let k = 0;
    L.lines.forEach((ln, li) => {
      const lx = px + 10 + (pw - 20 - ln.width) / 2;
      ln.items.forEach(it => {
        const w = it.w; k++;
        const d = Math.max(0.2, Math.min(0.4, w.t1 - w.t0));
        const p = U.inv(w.t0 - 0.05, w.t0 + d, S.lt); if (p <= 0) return;
        const x = lx + it.x, y = top + ln.y + L.s * 0.8;
        c.save(); c.beginPath(); c.rect(x - 8, y - L.s * 1.2, (it.width + 16) * U.outCubic(p), L.s * 1.7); c.clip();
        c.font = it.f; c.fillStyle = w.emph ? "#d23a24" : "#1a1820"; c.fillText(it.t, x, y); c.restore();
        if (w.emph) P.strokes(c, [P.shStar(x + it.width + 26, y - L.s * 0.75, 18, k)], U.inv(w.t0 + d, w.t0 + d + 0.4, S.lt), { col: "#d23a24", w: 4 });
      });
    });
    // plastic case: hinge, reflections, scuffs
    c.strokeStyle = "rgba(255,255,255,0.35)"; c.lineWidth = 3; U.rr(c, x0 + 4, y0 + 4, CW - 8, CH - 8, 16); c.stroke();
    c.fillStyle = "rgba(255,255,255,0.12)"; c.fillRect(x0 + 6, y0 + 6, 18, CH - 12);
    c.save(); U.rr(c, x0, y0, CW, CH, 18); c.clip();
    const rg = c.createLinearGradient(x0, y0, x0 + CW, y0 + CH);
    rg.addColorStop(0, "rgba(255,255,255,0.0)"); rg.addColorStop(0.32, "rgba(255,255,255,0.0)"); rg.addColorStop(0.36, "rgba(255,255,255,0.16)"); rg.addColorStop(0.46, "rgba(255,255,255,0.05)"); rg.addColorStop(0.5, "rgba(255,255,255,0)");
    c.fillStyle = rg; c.fillRect(x0, y0, CW, CH);
    c.strokeStyle = "rgba(255,255,255,0.08)"; c.lineWidth = 1;
    for (let i = 0; i < 40; i++) { const sx = x0 + U.hash(i) * CW, sy = y0 + U.hash(i + 50) * CH, l = 20 + U.hash(i + 9) * 80, an = U.hash(i + 3) * 3; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + Math.cos(an) * l, sy + Math.sin(an) * l); c.stroke(); }
    c.restore();
    c.restore();
    P.grain(c, S, 0.08);
  },
});
