// Sticker Slap: the line sets in a clean heavy grotesk on the wall and every key word is slapped over it as a
// glossy die-cut acid-lime vinyl sticker with a white border, a peeled corner and a soft shadow.
VFX.style({
  id: "pcs-sticker-slap", name: "Sticker Slap", bg: "chair-studio", family: "emphasis", collection: "poster",
  fonts: ["Hanken Grotesk", "Archivo Black", "Inter"],
  desc: "The line sets in clean heavy grotesk and each key word is slapped on top as a glossy die-cut acid-lime vinyl sticker with a white border, peeled corner and soft shadow.",
  use: "Product names, offers, hot takes and anything that needs a loud highlight.",
  needs: ["cut"], assets: [PCS.TEX("grain.png")],
  render(c, S) {
    const C = PCS.C, ex = PCS.exit(S), hd = S.head, hero = PCS.heroSet(S);
    const fontAt = (w, s) => U.font(s, "Hanken Grotesk", 800);
    const zones = PCS.zonesAround(S, { top: 330, bandEnd: hd.y0 + hd.h * 0.05, colEnd: 1030, x0: 70, x1: 1010, gap: 30, bandAlign: "center" });
    const B = PCS.memo("stick|" + S.text + "|" + PCS.zkey(zones), () => PCS.zoneFlow(c, S.words, zones, fontAt, { lhK: 1.1, gapK: 0.26, max: 110, capK: 0.8, sp: -2 }));
    const st = [];
    B.lines.forEach(ln => ln.words.forEach(w => {
      const a = U.outCubic(PCS.inn(w, S, 0.25)); if (a <= 0) return;
      c.save(); c.globalAlpha = ex * a; c.font = fontAt(w, ln.size); c.letterSpacing = "-2px"; c.fillStyle = C.ink; c.fillText(w.w, w.x, ln.y); c.restore();
      if (hero.has(w.i)) st.push({ w, x: w.x + w.width / 2, y: ln.y - ln.size * 0.36, size: ln.size });
    }));
    S.person(c);
    st.forEach(({ w, x, y, size }) => {
      const t = S.lt - w.t0 - 0.05; if (t < 0) return;
      const word = PCS.clean(PCS.strip(w.w));
      const fs = Math.max(86, size * 1.25);
      const art = PCS.memo("sticker|" + word + "|" + fs, () => {
        const m = PCS.canvas(4, 4).getContext("2d"); m.font = U.font(fs, "Archivo Black", 400); const tw = m.measureText(word).width;
        const pad = 40, W = tw + pad * 2 + 40, H = fs * 1.2 + pad * 2, cv = PCS.canvas(W, H), x2 = cv.getContext("2d");
        x2.font = U.font(fs, "Archivo Black", 400); x2.textAlign = "center"; x2.textBaseline = "middle"; x2.lineJoin = "round";
        const cx = W / 2, cy = H / 2 + fs * 0.05;
        // die-cut: white border, then lime body, then text
        x2.strokeStyle = "#ffffff"; x2.lineWidth = 64; x2.strokeText(word, cx, cy);
        x2.strokeStyle = C.lime; x2.lineWidth = 40; x2.strokeText(word, cx, cy); x2.fillStyle = C.lime; x2.fillText(word, cx, cy);
        x2.fillStyle = C.ink; x2.fillText(word, cx, cy);
        // gloss: top half sheen
        x2.globalCompositeOperation = "source-atop";
        const g = x2.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "rgba(255,255,255,0.35)"); g.addColorStop(0.45, "rgba(255,255,255,0.05)"); g.addColorStop(0.5, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,0.08)");
        x2.fillStyle = g; x2.fillRect(0, 0, W, H);
        return cv;
      });
      const sc = 1 + 0.35 * (1 - U.outBack(U.clamp(t / 0.22), 2.5));
      const rot = U.rnd(w.i * 7.1 + 2, -0.12, 0.1);
      c.save(); c.globalAlpha = ex * U.clamp(t / 0.05);
      c.translate(U.clamp(x, art.width * 0.42, S.W - art.width * 0.42), y); c.rotate(rot); c.scale(sc * 0.84, sc * 0.84);
      // shadow (bigger while still in the air)
      c.save(); c.filter = `blur(${4 + 14 * (sc - 1) * 3}px)`; c.globalAlpha *= 0.35;
      c.drawImage(PCS.tint("stsh|" + word + fs, art, "#1c2a36"), -art.width / 2 + 6 + 30 * (sc - 1), -art.height / 2 + 9 + 40 * (sc - 1)); c.restore();
      c.drawImage(art, -art.width / 2, -art.height / 2);
      // peeled corner at the right end
      const px = art.width / 2 - 56, py = -art.height / 2 + 40;
      c.fillStyle = "rgba(255,255,255,0.95)"; c.beginPath(); c.moveTo(px, py); c.lineTo(px + 34, py); c.lineTo(px, py + 34); c.closePath(); c.fill();
      c.restore();
    });
    PCS.grain(c, S, 0.1);
  },
});
